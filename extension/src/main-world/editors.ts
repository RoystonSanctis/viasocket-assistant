// The page's Monaco code editors, for the content script's Beautify button.
//
// viaSocket bundles Monaco as ES modules and exposes neither it nor its editors on window, so an editor instance is
// found through React: @monaco-editor/react keeps it in a ref of its <Editor> component, a few fibers above the
// element Monaco was created in. A candidate only counts when its own DOM node is that `.monaco-editor` element, so
// a different editor can never be edited by mistake.
//
// Formatting goes through the editor's own edit API, between undo stops, which the app sees exactly like typing: its
// onChange runs (that is what marks a step unsaved), and the editor is focused first so the app's on-blur commit of the
// code into the step's draft also runs once the user moves on. A single Cmd/Ctrl+Z undoes the whole format.

import { isObj } from '../shared/classify'
import { EDITOR_ID_ATTR, type EditorAction, type EditorActionResult } from '../shared/messages'
import { codeLanguage, formatCode } from './format-code'

interface Position {
  lineNumber: number
  column: number
}

interface TextModel {
  getValue(): string
  getLanguageId(): string
  getPositionAt(offset: number): Position
}

interface EditRange {
  startLineNumber: number
  startColumn: number
  endLineNumber: number
  endColumn: number
}

interface CodeEditor {
  getDomNode(): HTMLElement | null
  getModel(): TextModel | null
  getRawOptions(): { readOnly?: unknown; domReadOnly?: unknown }
  focus(): void
  pushUndoStop(): boolean
  executeEdits(source: string, edits: Array<{ range: EditRange; text: string }>): boolean
}

const EDIT_SOURCE = 'vs-assistant-beautify'
/** Ids the content script generates (hex); anything else could not be used in a selector safely */
const EDITOR_ID_RE = /^[a-f0-9]{16,32}$/
/** React fiber tags of components that keep hooks: function, forwardRef, memo, simple memo */
const HOOK_FIBER_TAGS = new Set([0, 11, 14, 15])
/** @monaco-editor/react's Editor sits 2-3 fibers above Monaco's container element */
const MAX_FIBER_HOPS = 10
const MAX_HOOKS = 64

const editors = new WeakMap<Element, CodeEditor>()

/** Reads a plain data property only, so a getter on some component's state is never run */
function own(obj: Record<string, unknown>, key: string): unknown {
  const d = Object.getOwnPropertyDescriptor(obj, key)
  return d && 'value' in d ? d.value : undefined
}

function isEditorOf(v: unknown, el: Element): v is CodeEditor {
  if (!isObj(v)) return false
  const cand = v as unknown as CodeEditor
  if (typeof cand.getModel !== 'function' || typeof cand.getDomNode !== 'function') return false
  try {
    const dom = cand.getDomNode()
    return dom === el || (isObj(dom) && (dom.contains(el) || el.contains(dom as unknown as Node)))
  } catch {
    return false
  }
}

function findEditor(el: Element): CodeEditor | null {
  const known = editors.get(el)
  if (known) return known
  let cur: Element | null = el
  while (cur && cur !== document.body) {
    const key = Object.keys(cur).find((k) => k.startsWith('__reactFiber$'))
    let fiber: unknown = key ? own(cur as unknown as Record<string, unknown>, key) : undefined
    for (let hops = 0; isObj(fiber) && hops < 50; hops++) {
      if (HOOK_FIBER_TAGS.has(own(fiber, 'tag') as number) || own(fiber, 'memoizedState') !== undefined) {
        // A function component's hooks are a linked list; a useRef hook's state is { current }.
        let hook = own(fiber, 'memoizedState')
        for (let n = 0; isObj(hook) && n < MAX_HOOKS; n++) {
          const state = own(hook, 'memoizedState')
          const current = isObj(state) ? own(state, 'current') : undefined
          if (isEditorOf(current, el)) {
            editors.set(el, current)
            return current
          }
          hook = own(hook, 'next')
        }
      }
      fiber = own(fiber, 'return')
    }
    cur = cur.parentElement
  }
  return null
}

/** Never throws: runs inside the page's message event. */
export function editorAction(editorId: string, action: EditorAction): EditorActionResult {
  try {
    if (!EDITOR_ID_RE.test(editorId)) return 'missing'
    const el = document.querySelector(`.monaco-editor[${EDITOR_ID_ATTR}="${editorId}"]`)
    const editor = el ? findEditor(el) : null
    if (!editor?.getModel()) return 'missing'
    const options = editor.getRawOptions()
    if (options.readOnly === true || options.domReadOnly === true) return 'read-only'
    const language = codeLanguage(editor.getModel()?.getLanguageId() ?? '')
    if (!language) return 'unsupported'
    if (action === 'check') return 'ready'

    // Focus first, as a click into the editor would: the app's focus handlers run before the text is read, and its
    // on-blur commit then saves the formatted code like typed code.
    editor.focus()
    const model = editor.getModel()
    if (!model) return 'missing'
    const result = formatCode(model.getValue(), language)
    if (result.kind !== 'edits') return result.kind
    if (!result.edits.length) return 'unchanged'
    const edits = result.edits.map((e) => {
      const start = model.getPositionAt(e.start)
      const end = model.getPositionAt(e.end)
      return {
        range: { startLineNumber: start.lineNumber, startColumn: start.column, endLineNumber: end.lineNumber, endColumn: end.column },
        text: e.text,
      }
    })
    editor.pushUndoStop()
    const applied = editor.executeEdits(EDIT_SOURCE, edits)
    editor.pushUndoStop()
    return applied ? 'formatted' : 'read-only'
  } catch {
    return 'failed'
  }
}

/** Inserts variable expression at cursor or replaces selection in the targeted Monaco editor */
export function insertIntoEditor(
  editorId: string,
  text: string,
  getStore?: () => { dispatch: (action: unknown) => unknown; getState: () => Record<string, unknown> } | null
): boolean {
  try {
    const el =
      (EDITOR_ID_RE.test(editorId) ? document.querySelector(`.monaco-editor[${EDITOR_ID_ATTR}="${editorId}"]`) : null) ||
      document.querySelector('.monaco-editor')
    const editor = el ? findEditor(el) : null
    if (!editor?.getModel()) return false

    const options = editor.getRawOptions()
    if (options.readOnly === true || options.domReadOnly === true) return false

    editor.focus()
    const anyEditor = editor as unknown as {
      getPosition?: () => Position | null
      getSelection?: () => { startLineNumber: number; startColumn: number; endLineNumber: number; endColumn: number; isEmpty?: () => boolean } | null
      setPosition?: (pos: Position) => void
    }

    const pos = anyEditor.getPosition?.() || { lineNumber: 1, column: 1 }
    const sel = anyEditor.getSelection?.()
    const range: EditRange =
      sel && typeof sel.isEmpty === 'function' && !sel.isEmpty()
        ? sel
        : {
            startLineNumber: pos.lineNumber,
            startColumn: pos.column,
            endLineNumber: pos.lineNumber,
            endColumn: pos.column,
          }

    editor.pushUndoStop()
    const applied = editor.executeEdits('vs-assistant-variable-insert', [{ range, text }])
    editor.pushUndoStop()

    if (anyEditor.setPosition) {
      anyEditor.setPosition({
        lineNumber: pos.lineNumber,
        column: pos.column + text.length,
      })
    }

    // Inform Redux step draft if store is available
    const model = editor.getModel()
    if (model) {
      const code = model.getValue()
      try {
        const store = getStore ? getStore() : (window as unknown as { store?: { dispatch?: (action: unknown) => void; getState?: () => Record<string, unknown> } }).store
        if (store?.dispatch) {
          const state = typeof store.getState === 'function' ? store.getState() : {}
          const m = /\/workflow\/([A-Za-z0-9]+)/.exec(location.pathname)
          const scriptId = m?.[1] || (isObj(state.appInfo) && typeof state.appInfo.currentScriptId === 'string' ? state.appInfo.currentScriptId : '')
          const urlParams = new URLSearchParams(location.search)
          const stepId =
            urlParams.get('stepId') ||
            (isObj(state.appInfo) && typeof state.appInfo.currentStepId === 'string' && state.appInfo.currentStepId ? state.appInfo.currentStepId : 'CRON_PRE_PROCESS')
          const tabName = urlParams.get('tabName') || 'draft'
          const slugName =
            urlParams.get('slugName') ||
            (isObj(state.appInfo) && typeof state.appInfo.currentSlugName === 'string' && state.appInfo.currentSlugName ? state.appInfo.currentSlugName : 'CRON_PRE_PROCESS')
          store.dispatch({
            type: 'stepsDataV3/setKeyValueInstance',
            urlData: { scriptId, stepId, tabName, slugName },
            payload: { code, refreshDynamicVariables: true },
          })
        }
      } catch {
        // ignore
      }
    }

    return Boolean(applied)
  } catch {
    return false
  }
}

/** Reads the full text of a Monaco editor or response viewer */
export function getEditorValue(editorId: string): string | null {
  try {
    if (!EDITOR_ID_RE.test(editorId)) return null
    const el = document.querySelector(`.monaco-editor[${EDITOR_ID_ATTR}="${editorId}"]`)
    if (!el) return null
    const editor = findEditor(el)
    const val = editor?.getModel()?.getValue()
    if (typeof val === 'string' && val.length > 0) return val

    // React fiber fallback for read-only viewers (ReadOnlyMonacoViewer, JsonViewer)
    let cur: Element | null = el
    while (cur && cur !== document.body) {
      const fiberKey = Object.keys(cur).find((k) => k.startsWith('__reactFiber$'))
      if (fiberKey) {
        let fiber = (cur as unknown as Record<string, unknown>)[fiberKey]
        for (let hops = 0; isObj(fiber) && hops < 50; hops++) {
          const props = own(fiber as Record<string, unknown>, 'memoizedProps') as Record<string, unknown> | undefined
          if (props) {
            if (typeof props.value === 'string' && props.value.trim().length > 0) {
              return props.value
            }
            if ('data' in props && props.data !== undefined) {
              try {
                return typeof props.data === 'string' ? props.data : JSON.stringify(props.data, null, 2)
              } catch {
                return String(props.data)
              }
            }
          }
          fiber = own(fiber as Record<string, unknown>, 'return')
        }
      }
      cur = cur.parentElement
    }
    return null
  } catch {
    return null
  }
}

interface MountedViewer {
  editor: any
  container: HTMLElement
  resizeObserver?: ResizeObserver
}

const mountedViewers = new Map<string, MountedViewer>()

export function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false
  if (
    document.documentElement.classList.contains('vs-theme-dark') ||
    document.body.classList.contains('vs-theme-dark') ||
    document.documentElement.classList.contains('dark') ||
    document.body.classList.contains('dark')
  ) {
    return true
  }
  if (
    document.documentElement.getAttribute('data-theme') === 'dark' ||
    document.body.getAttribute('data-theme') === 'dark'
  ) {
    return true
  }
  const body = document.body
  if (body) {
    const bg = window.getComputedStyle(body).backgroundColor || ''
    const bgMatch = bg.match(/\d+/g)
    if (bgMatch && bgMatch.length >= 3) {
      const bgLum = 0.299 * Number(bgMatch[0]) + 0.587 * Number(bgMatch[1]) + 0.114 * Number(bgMatch[2])
      if (bgLum < 100) return true
      if (bgLum > 170) return false
    }
    const color = window.getComputedStyle(body).color || ''
    const match = color.match(/\d+/g)
    if (match && match.length >= 3) {
      const lum = 0.299 * Number(match[0]) + 0.587 * Number(match[1]) + 0.114 * Number(match[2])
      if (lum > 150) return true
      if (lum < 100) return false
    }
  }
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches
}

export function getResolvedMonacoTheme(): string {
  return isDarkModeActive() ? 'vs-dark-transparent' : 'vs-transparent'
}

export function syncAllMonacoThemes(): void {
  const theme = getResolvedMonacoTheme()
  for (const v of mountedViewers.values()) {
    if (v.container.isConnected && typeof v.editor?.updateOptions === 'function') {
      try {
        v.editor.updateOptions({ theme })
      } catch {
        // ignore
      }
    }
  }
  const allMonaco = document.querySelectorAll('.monaco-editor')
  for (const el of allMonaco) {
    try {
      const ed = findEditor(el)
      if (ed && typeof (ed as any).updateOptions === 'function') {
        const curTheme = (ed as any)._themeService?._theme?.themeName || (ed as any).getRawOptions?.()?.theme
        if (curTheme !== theme) {
          (ed as any).updateOptions({ theme })
        }
      }
    } catch {
      // ignore
    }
  }
}

let themeObserverInitialized = false
export function ensureThemeObserver(): void {
  if (themeObserverInitialized || typeof MutationObserver === 'undefined') return
  themeObserverInitialized = true
  const observer = new MutationObserver(() => {
    syncAllMonacoThemes()
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] })
  if (document.body) {
    observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] })
  }
  if (typeof window !== 'undefined' && window.matchMedia) {
    try {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        syncAllMonacoThemes()
      })
    } catch {
      // ignore
    }
  }
}

export function mountMonacoViewer(containerId: string, value: string, language = 'json'): boolean {
  try {
    ensureThemeObserver()
    const container = document.getElementById(containerId)
    if (!container) return false

    // If already mounted and connected, simply update its value
    const existing = mountedViewers.get(containerId)
    if (existing && existing.container.isConnected) {
      const model = existing.editor.getModel()
      if (model && typeof model.setValue === 'function') {
        model.setValue(value)
        syncAllMonacoThemes()
        return true
      }
    }

    // Find prototype Monaco editor on the page to borrow instantiationService and constructor
    const allMonaco = document.querySelectorAll('.monaco-editor')
    let prototypeEditor: any = null
    for (const el of allMonaco) {
      const ed = findEditor(el)
      if (ed && (ed as any)._instantiationService) {
        prototypeEditor = ed
        break
      }
    }

    if (!prototypeEditor || !prototypeEditor._instantiationService) {
      return false
    }

    container.innerHTML = ''

    const theme = getResolvedMonacoTheme()
    const editor = prototypeEditor._instantiationService.createInstance(
      prototypeEditor.constructor,
      container,
      {
        readOnly: true,
        value,
        language: language || 'json',
        theme,
        fontSize: 14,
        lineNumbers: 'on',
        folding: true,
        lineNumbersMinChars: 3,
        minimap: { enabled: false },
        scrollBeyondLastLine: false,
        automaticLayout: false,
        wordWrap: 'on',
        scrollbar: {
          alwaysConsumeMouseWheel: false,
          verticalScrollbarSize: 8,
        },
        fixedOverflowWidgets: true,
        stickyScroll: { enabled: false },
        renderLineHighlight: 'none',
      }
    )

    let lastAppliedH = 0
    let layoutRaf: number | null = null
    const scheduleLayout = () => {
      if (layoutRaf !== null) return
      layoutRaf = requestAnimationFrame(() => {
        layoutRaf = null
        if (
          container.isConnected &&
          container.offsetWidth > 0 &&
          container.offsetHeight > 0 &&
          typeof editor.layout === 'function'
        ) {
          editor.layout()
        }
      })
    }
    const updateHeight = () => {
      const lineCount = value.split('\n').length
      const dynamicH = Math.min(Math.max(lineCount * 20, 25), 360)
      const realH = typeof editor.getContentHeight === 'function' ? editor.getContentHeight() : dynamicH
      const clamped = Math.min(Math.max(Math.ceil(realH), 25), 360)
      if (Math.abs(clamped - lastAppliedH) > 1) {
        lastAppliedH = clamped
        container.style.height = `${clamped}px`
        scheduleLayout()
      }
    }
    updateHeight()
    if (typeof editor.onDidContentSizeChange === 'function') {
      editor.onDidContentSizeChange(updateHeight)
    }

    let lastObservedW = container.offsetWidth
    let lastObservedH = container.offsetHeight
    let resizeObserver: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect
        if (!rect) return
        const w = Math.round(rect.width)
        const h = Math.round(rect.height)
        if (w > 0 && h > 0 && (Math.abs(w - lastObservedW) > 1 || Math.abs(h - lastObservedH) > 1)) {
          lastObservedW = w
          lastObservedH = h
          scheduleLayout()
        } else if (w === 0 || h === 0) {
          lastObservedW = w
          lastObservedH = h
        }
      })
      resizeObserver.observe(container)
    }

    const domNode = typeof editor.getDomNode === 'function' ? editor.getDomNode() : container.querySelector('.monaco-editor')
    if (domNode) {
      editors.set(domNode, editor)
    }

    mountedViewers.set(containerId, { editor, container, resizeObserver })
    syncAllMonacoThemes()
    return true
  } catch {
    return false
  }
}

export function updateMonacoViewer(containerId: string, value: string): boolean {
  try {
    const existing = mountedViewers.get(containerId)
    if (!existing || !existing.container.isConnected) return false
    const model = existing.editor.getModel()
    if (model && typeof model.setValue === 'function') {
      model.setValue(value)
      syncAllMonacoThemes()
      return true
    }
    return false
  } catch {
    return false
  }
}

export function disposeMonacoViewer(containerId: string): void {
  try {
    const existing = mountedViewers.get(containerId)
    if (existing) {
      existing.resizeObserver?.disconnect()
      if (typeof existing.editor?.dispose === 'function') {
        existing.editor.dispose()
      }
      mountedViewers.delete(containerId)
    }
  } catch {
    // ignore
  }
}
