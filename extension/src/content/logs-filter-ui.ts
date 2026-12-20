const FALLBACK_ID = 'vs-logs-filter-fallback'
const STYLE_ID = 'vs-logs-filter-fallback-style'

const CSS = `
#${FALLBACK_ID} .vs-lf-groups {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

#${FALLBACK_ID} .vs-lf-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
}

#${FALLBACK_ID} .vs-lf-label {
  font-size: 13.5px;
  font-weight: 400;
  opacity: 0.9;
  min-width: 112px;
}

#${FALLBACK_ID} .vs-lf-option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  user-select: none;
  font-size: 13.5px;
}

#${FALLBACK_ID} .vs-lf-option input[type="radio"] {
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid currentColor;
  opacity: 0.72;
  background: transparent;
  cursor: pointer;
  margin: 0;
  position: relative;
  flex-shrink: 0;
}

#${FALLBACK_ID} .vs-lf-option input[type="radio"]:checked {
  opacity: 1;
}

#${FALLBACK_ID} .vs-lf-option input[type="radio"]:checked::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  transform: translate(-50%, -50%);
}

#${FALLBACK_ID} .vs-lf-expand-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-left: 6px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  opacity: 0.85;
  transition: background-color 0.15s ease, opacity 0.15s ease;
}

#${FALLBACK_ID} .vs-lf-expand-btn:hover {
  background: rgba(128, 128, 128, 0.16);
  opacity: 1;
}
`

export interface LogsFilterController {
  destroy(): void
}

export function initLogsFilterUI(): LogsFilterController {
  let destroyed = false
  let statusFilter: 'all' | 'success' | 'failed' = 'all'
  let typeFilter: 'all' | 'api' | 'plugin' | 'variable' | 'function' | 'response' = 'all'
  let timer: number | null = null

  function ensureStyles(): void {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = CSS
    document.head.appendChild(style)
  }

  function classifyRow(el: HTMLElement): { status: 'success' | 'failed' | 'unknown'; type: string } {
    const summaryEl = el.querySelector<HTMLElement>('.MuiAccordionSummary-root')
    const headerText = (summaryEl ? summaryEl.textContent : el.textContent) || ''
    const isPayload = /^\s*Payload/i.test(headerText)
    const isResponse =
      /^\s*Response/i.test(headerText) || Boolean(el.querySelector('[data-testid*="response"]'))

    let type = 'other'
    if (isPayload) type = 'payload'
    else if (isResponse) type = 'response'
    else if (/\bJS\b/.test(headerText) || el.querySelector('svg[data-testid*="Code"], img[alt*="js" i]'))
      type = 'function'
    else if (/\bVariable\b/i.test(headerText)) type = 'variable'
    else if (/\bAPI\b/i.test(headerText)) type = 'api'
    else if (el.classList.contains('MuiAccordion-root')) type = 'plugin'

    let status: 'success' | 'failed' | 'unknown' = 'unknown'
    if (
      /(?:^|[^a-zA-Z])FALSE(?=$|[^a-z])/.test(headerText) ||
      /(?:^|[^a-zA-Z])(?:Failed|Error)(?=$|[^a-zA-Z])/i.test(headerText) ||
      el.querySelector('[color="error"], .MuiChip-colorError')
    ) {
      status = 'failed'
    } else if (
      /(?:^|[^a-zA-Z])TRUE(?=$|[^a-z])/.test(headerText) ||
      /(?:^|[^a-zA-Z])Success(?=$|[^a-zA-Z])/i.test(headerText) ||
      el.classList.contains('MuiAccordion-root')
    ) {
      status = 'success'
    }

    return { status, type }
  }

  function applyFilters(container: HTMLElement): void {
    const children = Array.from(container.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement &&
        el.id !== FALLBACK_ID &&
        !el.classList.contains('logFilter') &&
        el.id !== 'vs-logs-timeline-panel'
    )

    for (const child of children) {
      if (statusFilter === 'all' && typeFilter === 'all') {
        if (child.getAttribute('data-vs-lf-hidden') === '1') {
          child.style.display = ''
          child.removeAttribute('data-vs-lf-hidden')
        }
        continue
      }

      const info = classifyRow(child)
      let match = true
      if (statusFilter !== 'all' && info.type !== 'payload' && info.type !== 'response') {
        if (info.status !== statusFilter) match = false
      }
      if (typeFilter !== 'all') {
        if (info.type !== typeFilter) match = false
      }

      if (match) {
        if (child.getAttribute('data-vs-lf-hidden') === '1') {
          child.style.display = ''
          child.removeAttribute('data-vs-lf-hidden')
        }
      } else {
        child.style.display = 'none'
        child.setAttribute('data-vs-lf-hidden', '1')
      }
    }
  }

  function sync(): void {
    if (destroyed) return
    const isLogsRoute = window.location.pathname.includes('/logs')
    const existingFallback = document.getElementById(FALLBACK_ID)

    if (!isLogsRoute) {
      existingFallback?.remove()
      return
    }

    const nativeFilter = Array.from(document.querySelectorAll<HTMLElement>('.logFilter')).find(
      (el) => el.id !== FALLBACK_ID
    )
    if (nativeFilter) {
      existingFallback?.remove()
      return
    }

    const firstAccordion = document.querySelector<HTMLElement>('.MuiAccordion-root')
    const container =
      firstAccordion?.parentElement ||
      document.querySelector<HTMLElement>('.flex.flex-col.gap-2.pb-8')
    if (!container) return

    if (existingFallback && container.contains(existingFallback)) {
      applyFilters(container)
      return
    }
    existingFallback?.remove()

    ensureStyles()

    const box = document.createElement('div')
    box.id = FALLBACK_ID
    box.className = 'logFilter top-0 step-box my-4 p-2 flex justify-between items-center MuiBox-root'
    box.setAttribute('data-vs-fallback', '1')

    const groups = document.createElement('div')
    groups.className = 'flex flex-col vs-lf-groups MuiBox-root'

    const statusRow = document.createElement('div')
    statusRow.className = 'vs-lf-row'
    const statusLabel = document.createElement('span')
    statusLabel.className = 'vs-lf-label'
    statusLabel.textContent = 'Show Step Status:'
    statusRow.appendChild(statusLabel)

    const statusOpts: Array<{ value: typeof statusFilter; label: string }> = [
      { value: 'all', label: 'All' },
      { value: 'success', label: 'Success' },
      { value: 'failed', label: 'Failed' },
    ]
    for (const opt of statusOpts) {
      const lbl = document.createElement('label')
      lbl.className = 'vs-lf-option'
      const input = document.createElement('input')
      input.type = 'radio'
      input.name = 'vs-lf-status'
      input.value = opt.value
      input.checked = statusFilter === opt.value
      input.addEventListener('change', () => {
        statusFilter = opt.value
        applyFilters(container)
      })
      lbl.appendChild(input)
      lbl.appendChild(document.createTextNode(opt.label))
      statusRow.appendChild(lbl)
    }

    const typeRow = document.createElement('div')
    typeRow.className = 'vs-lf-row'
    const typeLabel = document.createElement('span')
    typeLabel.className = 'vs-lf-label'
    typeLabel.textContent = 'Show Step Type:'
    typeRow.appendChild(typeLabel)

    const typeOpts: Array<{ value: typeof typeFilter; label: string }> = [
      { value: 'all', label: 'All' },
      { value: 'api', label: 'API' },
      { value: 'plugin', label: 'Plugin' },
      { value: 'variable', label: 'Variable' },
      { value: 'function', label: 'Function' },
      { value: 'response', label: 'Response' },
    ]
    for (const opt of typeOpts) {
      const lbl = document.createElement('label')
      lbl.className = 'vs-lf-option'
      const input = document.createElement('input')
      input.type = 'radio'
      input.name = 'vs-lf-type'
      input.value = opt.value
      input.checked = typeFilter === opt.value
      input.addEventListener('change', () => {
        typeFilter = opt.value
        applyFilters(container)
      })
      lbl.appendChild(input)
      lbl.appendChild(document.createTextNode(opt.label))
      typeRow.appendChild(lbl)
    }

    groups.appendChild(statusRow)
    groups.appendChild(typeRow)

    const rightSlot = document.createElement('div')
    rightSlot.className = 'flex justify-end items-center ml-auto MuiBox-root'

    const EXPAND_ALL_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h14v2H5V3zm0 16h14v2H5v-2zm7-12l-4 4h3v2H8l4 4 4-4h-3v-2h3l-4-4z"/></svg>`
    const COLLAPSE_ALL_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3h14v2H5V3zm0 16h14v2H5v-2zm7 3l4-4h-3v-2h-2v2H8l4 4zm0-12L8 14h3v2h2v-2h3l-4-4z" opacity="0"/><path d="M5 3h14v2H5V3zm0 16h14v2H5v-2zm7 6.5l3.5-3.5H13v-2h-2v2H8.5L12 18.5zM12 5.5L8.5 9H11v2h2V9h2.5L12 5.5z" transform="translate(0,-1.5) scale(1,0.85)"/></svg>`
    let allExpanded = false

    const expandBtn = document.createElement('button')
    expandBtn.type = 'button'
    expandBtn.className = 'vs-lf-expand-btn'
    expandBtn.title = 'Expand / Collapse all steps'
    expandBtn.innerHTML = EXPAND_ALL_SVG
    expandBtn.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      const summaries = Array.from(
        container.querySelectorAll<HTMLElement>('.MuiAccordionSummary-root[aria-expanded]')
      )
      if (summaries.length === 0) return
      const anyCollapsed = summaries.some((s) => s.getAttribute('aria-expanded') !== 'true')
      const targetExpand = anyCollapsed
      for (const s of summaries) {
        const expanded = s.getAttribute('aria-expanded') === 'true'
        if (expanded !== targetExpand) {
          s.click()
        }
      }
      allExpanded = targetExpand
      expandBtn.innerHTML = allExpanded ? COLLAPSE_ALL_SVG : EXPAND_ALL_SVG
      expandBtn.title = allExpanded ? 'Collapse all steps' : 'Expand all steps'
    })
    rightSlot.appendChild(expandBtn)

    box.appendChild(groups)
    box.appendChild(rightSlot)

    container.insertBefore(box, container.firstChild)
    applyFilters(container)
  }

  const scheduleSync = () => {
    if (destroyed || timer !== null) return
    timer = window.setTimeout(() => {
      timer = null
      sync()
    }, 100)
  }

  const observer = new MutationObserver((mutations) => {
    if (destroyed) return
    for (const m of mutations) {
      const t = m.target as HTMLElement | null
      if (t?.closest(`#${FALLBACK_ID}`)) continue
      scheduleSync()
      break
    }
  })

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true })
  }
  window.addEventListener('popstate', scheduleSync)
  sync()

  return {
    destroy() {
      destroyed = true
      if (timer !== null) window.clearTimeout(timer)
      observer.disconnect()
      window.removeEventListener('popstate', scheduleSync)
      document.getElementById(FALLBACK_ID)?.remove()
      document.getElementById(STYLE_ID)?.remove()
    },
  }
}
