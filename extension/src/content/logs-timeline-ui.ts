import type { PageBridge } from './page-bridge'

const TIMELINE_BTN_ID = 'vs-logs-timeline-btn'
const TIMELINE_PANEL_ID = 'vs-logs-timeline-panel'
const TIMELINE_STYLE_ID = 'vs-logs-timeline-style'

interface RawTimelineStep {
  id: string
  stepName: string
  type: string
  invocationTimeStamp: number | null
  timeTakenMs: number | null
  caller?: string
  success: boolean | null
  status: unknown
}

interface ComputedTimelineRow {
  step: RawTimelineStep
  startOffsetMs: number
  durationMs: number
  endOffsetMs: number
  waitStartMs: number
  callerSlug: string | null
  overlapsWith: string[]
}

const TIMELINE_CSS = `
#${TIMELINE_BTN_ID} {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 6px;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid rgba(0, 0, 0, 0.16);
  background: #ffffff;
  color: #1f2328;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  white-space: nowrap;
  margin-right: 8px;
}
#${TIMELINE_BTN_ID}:hover {
  background: #f3f4f6;
  border-color: rgba(0, 0, 0, 0.28);
}
#${TIMELINE_BTN_ID}.active {
  background: #2563eb;
  border-color: #2563eb;
  color: #ffffff;
}
.vs-theme-dark #${TIMELINE_BTN_ID},
html.dark #${TIMELINE_BTN_ID},
body.dark #${TIMELINE_BTN_ID},
[data-theme="dark"] #${TIMELINE_BTN_ID} {
  background: #161b22;
  color: #e6edf3;
  border-color: rgba(255, 255, 255, 0.18);
}
.vs-theme-dark #${TIMELINE_BTN_ID}:hover,
html.dark #${TIMELINE_BTN_ID}:hover,
body.dark #${TIMELINE_BTN_ID}:hover,
[data-theme="dark"] #${TIMELINE_BTN_ID}:hover {
  background: #21262d;
  border-color: rgba(255, 255, 255, 0.3);
}
.vs-theme-dark #${TIMELINE_BTN_ID}.active,
html.dark #${TIMELINE_BTN_ID}.active,
body.dark #${TIMELINE_BTN_ID}.active,
[data-theme="dark"] #${TIMELINE_BTN_ID}.active {
  background: #2563eb;
  border-color: #3b82f6;
  color: #ffffff;
}

#${TIMELINE_PANEL_ID} {
  --vs-tl-bg: #ffffff;
  --vs-tl-surface: #f8fafc;
  --vs-tl-border: #e2e8f0;
  --vs-tl-text: #0f172a;
  --vs-tl-muted: #64748b;
  --vs-tl-hover: #f1f5f9;
  --vs-tl-grid: rgba(148, 163, 184, 0.25);
  --vs-tl-wait: rgba(148, 163, 184, 0.28);
  border: 1px solid var(--vs-tl-border);
  border-radius: 8px;
  background: var(--vs-tl-bg);
  color: var(--vs-tl-text);
  font-family: Inter, system-ui, -apple-system, sans-serif;
  margin-bottom: 16px;
  overflow: hidden;
}
.vs-theme-dark #${TIMELINE_PANEL_ID},
html.dark #${TIMELINE_PANEL_ID},
body.dark #${TIMELINE_PANEL_ID},
[data-theme="dark"] #${TIMELINE_PANEL_ID} {
  --vs-tl-bg: #0d1117;
  --vs-tl-surface: #161b22;
  --vs-tl-border: #30363d;
  --vs-tl-text: #e6edf3;
  --vs-tl-muted: #8b949e;
  --vs-tl-hover: rgba(56, 139, 253, 0.08);
  --vs-tl-grid: rgba(139, 148, 158, 0.16);
  --vs-tl-wait: rgba(139, 148, 158, 0.24);
}

.vs-tl-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  background: var(--vs-tl-surface);
  border-bottom: 1px solid var(--vs-tl-border);
  font-size: 12px;
}
.vs-tl-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
.vs-tl-stat strong {
  font-weight: 600;
  color: var(--vs-tl-text);
}
.vs-tl-stat span {
  color: var(--vs-tl-muted);
}
.vs-tl-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: var(--vs-tl-muted);
}
.vs-tl-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.vs-tl-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  display: inline-block;
}

.vs-tl-header-row {
  display: grid;
  grid-template-columns: 290px 1fr 78px;
  align-items: center;
  border-bottom: 1px solid var(--vs-tl-border);
  background: var(--vs-tl-surface);
  font-size: 11px;
  font-weight: 600;
  color: var(--vs-tl-muted);
  height: 30px;
}
.vs-tl-col-name {
  padding: 0 12px;
  border-right: 1px solid var(--vs-tl-border);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vs-tl-col-dur {
  padding: 0 10px;
  text-align: right;
  border-left: 1px solid var(--vs-tl-border);
  font-variant-numeric: tabular-nums;
}
.vs-tl-ruler {
  position: relative;
  height: 100%;
  width: 100%;
}
.vs-tl-tick {
  position: absolute;
  top: 0;
  bottom: 0;
  border-left: 1px dashed var(--vs-tl-grid);
  padding-left: 4px;
  display: flex;
  align-items: center;
  font-size: 10px;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}

.vs-tl-body {
  position: relative;
}
.vs-tl-row {
  display: grid;
  grid-template-columns: 290px 1fr 78px;
  align-items: center;
  min-height: 36px;
  border-bottom: 1px solid var(--vs-tl-border);
  font-size: 12px;
  transition: background-color 0.1s ease;
}
.vs-tl-row:last-child {
  border-bottom: none;
}
.vs-tl-row:hover {
  background: var(--vs-tl-hover);
}
.vs-tl-row.vs-tl-row-caller {
  background: rgba(16, 185, 129, 0.1);
}
.vs-tl-row.vs-tl-row-overlap {
  background: rgba(245, 158, 11, 0.08);
}

.vs-tl-name-cell {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-right: 1px solid var(--vs-tl-border);
  min-width: 0;
}
.vs-tl-type-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 5px;
  border-radius: 4px;
  text-transform: uppercase;
  flex-shrink: 0;
  letter-spacing: 0.02em;
}
.vs-tl-step-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
}
.vs-tl-overlap-tag {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.16);
  color: #d97706;
  font-weight: 600;
  flex-shrink: 0;
}
.vs-theme-dark .vs-tl-overlap-tag,
html.dark .vs-tl-overlap-tag,
body.dark .vs-tl-overlap-tag,
[data-theme="dark"] .vs-tl-overlap-tag {
  color: #fbbf24;
}

.vs-tl-track-cell {
  position: relative;
  height: 36px;
  overflow: hidden;
}
.vs-tl-grid-line {
  position: absolute;
  top: 0;
  bottom: 0;
  border-left: 1px dashed var(--vs-tl-grid);
  pointer-events: none;
}
.vs-tl-wait-bar {
  position: absolute;
  top: 14px;
  height: 8px;
  border-radius: 2px 0 0 2px;
  background: var(--vs-tl-wait);
  pointer-events: none;
}
.vs-tl-exec-bar {
  position: absolute;
  top: 10px;
  height: 16px;
  border-radius: 3px;
  min-width: 3px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.14);
}
.vs-tl-bar-label {
  position: absolute;
  top: 10px;
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: var(--vs-tl-muted);
  white-space: nowrap;
  pointer-events: none;
}

.vs-tl-detail-bar {
  padding: 8px 14px;
  border-top: 1px solid var(--vs-tl-border);
  background: var(--vs-tl-surface);
  font-size: 11.5px;
  color: var(--vs-tl-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  min-height: 34px;
  align-items: center;
}
.vs-tl-detail-bar strong {
  color: var(--vs-tl-text);
}
`

function ensureTimelineStyles(): void {
  if (document.getElementById(TIMELINE_STYLE_ID)) return
  const style = document.createElement('style')
  style.id = TIMELINE_STYLE_ID
  style.textContent = TIMELINE_CSS
  document.head.appendChild(style)
}

function getTypeColor(type: string, success: boolean | null): { bg: string; badgeBg: string; badgeFg: string; label: string } {
  if (success === false) {
    return { bg: '#ef4444', badgeBg: 'rgba(239, 68, 68, 0.16)', badgeFg: '#ef4444', label: type || 'ERR' }
  }
  const t = type.toLowerCase()
  if (t === 'function' || t === 'js') {
    return { bg: '#f59e0b', badgeBg: 'rgba(245, 158, 11, 0.16)', badgeFg: '#d97706', label: 'JS' }
  }
  if (t === 'plugin' || t === 'plug') {
    return { bg: '#3b82f6', badgeBg: 'rgba(59, 130, 246, 0.16)', badgeFg: '#2563eb', label: 'Plugin' }
  }
  if (t === 'api') {
    return { bg: '#8b5cf6', badgeBg: 'rgba(139, 92, 246, 0.16)', badgeFg: '#7c3aed', label: 'API' }
  }
  if (t === 'ifblock' || t === 'if') {
    return { bg: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.16)', badgeFg: '#059669', label: 'IF' }
  }
  if (t === 'variable') {
    return { bg: '#06b6d4', badgeBg: 'rgba(6, 182, 212, 0.16)', badgeFg: '#0891b2', label: 'Var' }
  }
  if (t === 'delay') {
    return { bg: '#6366f1', badgeBg: 'rgba(99, 102, 241, 0.16)', badgeFg: '#4f46e5', label: 'Delay' }
  }
  return { bg: '#64748b', badgeBg: 'rgba(100, 116, 139, 0.16)', badgeFg: '#64748b', label: type || 'Step' }
}

function parseCallerSlug(caller?: string): string | null {
  if (!caller || caller === 'NO CALLER') return null
  const m = caller.match(/context\.res\.([A-Za-z0-9_$-]+)/)
  return m ? m[1]! : null
}

function formatMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`
  return `${Math.round(ms)} ms`
}

function readActiveFilters(): { status: string; type: string } {
  const filterBox = document.querySelector<HTMLElement>('.logFilter')
  let status = 'all'
  let type = 'all'
  if (!filterBox) return { status, type }
  const groups = Array.from(filterBox.querySelectorAll<HTMLElement>('.MuiFormControl-root'))
  for (const g of groups) {
    const heading = g.textContent?.split(':')[0]?.trim().toLowerCase() || ''
    const checked = g.querySelector<HTMLInputElement>('input[type="radio"]:checked')
    const val = (checked?.getAttribute('value') || 'all').toLowerCase()
    if (heading.includes('status')) status = val
    else if (heading.includes('type')) type = val
  }
  return { status, type }
}

export function initLogsTimelineUI(bridge: PageBridge): { destroy(): void } {
  let destroyed = false
  let isTimelineActive = false
  let lastHitId = ''
  let debounceTimer: number | null = null
  const hiddenSiblings: HTMLElement[] = []

  const restoreNativeSteps = () => {
    for (const el of hiddenSiblings) {
      if (el.isConnected) el.style.removeProperty('display')
    }
    hiddenSiblings.length = 0
    document.getElementById(TIMELINE_PANEL_ID)?.remove()
  }

  const renderTimeline = async () => {
    if (destroyed || !isTimelineActive) return
    const filterBox = document.querySelector<HTMLElement>('.logFilter')
    const parent = filterBox?.parentElement
    if (!filterBox || !parent) return

    const data = await bridge.getLogExport()
    if (destroyed || !isTimelineActive) return

    // Hide native step accordions / output blocks after .logFilter
    restoreNativeSteps()
    let sib = filterBox.nextElementSibling as HTMLElement | null
    while (sib) {
      if (sib.id !== TIMELINE_PANEL_ID) {
        sib.style.display = 'none'
        hiddenSiblings.push(sib)
      }
      sib = sib.nextElementSibling as HTMLElement | null
    }

    const panel = document.createElement('div')
    panel.id = TIMELINE_PANEL_ID

    const rawSteps = (Array.isArray(data?.steps) ? data.steps : []) as RawTimelineStep[]
    const { status: statusFilter, type: typeFilter } = readActiveFilters()

    const visibleSteps = rawSteps.filter((s) => {
      if (statusFilter === 'true' && s.success !== true) return false
      if (statusFilter === 'false' && s.success !== false) return false
      if (typeFilter !== 'all') {
        const t = (s.type || '').toLowerCase()
        if (typeFilter === 'plugin') {
          if (t !== 'plugin' && t !== 'plug') return false
        } else if (t !== typeFilter) {
          return false
        }
      }
      return true
    })

    const reqMs = typeof data?.timestamp === 'string' ? Date.parse(data.timestamp) : NaN
    const stepStarts = visibleSteps
      .map((s) => s.invocationTimeStamp)
      .filter((t): t is number => typeof t === 'number' && !Number.isNaN(t))
    const originMs = !Number.isNaN(reqMs) ? reqMs : (stepStarts.length ? Math.min(...stepStarts) : 0)

    const endBySlug = new Map<string, number>()
    const rows: ComputedTimelineRow[] = visibleSteps.map((step) => {
      const startMs = typeof step.invocationTimeStamp === 'number' ? step.invocationTimeStamp : originMs
      const startOffsetMs = Math.max(0, startMs - originMs)
      const durationMs = Math.max(0, typeof step.timeTakenMs === 'number' ? step.timeTakenMs : 0)
      const endOffsetMs = startOffsetMs + durationMs
      const callerSlug = parseCallerSlug(step.caller)
      const callerEnd = callerSlug ? (endBySlug.get(callerSlug) ?? 0) : 0
      const waitStartMs = Math.min(startOffsetMs, callerEnd)
      endBySlug.set(step.id, endOffsetMs)
      return {
        step,
        startOffsetMs,
        durationMs,
        endOffsetMs,
        waitStartMs,
        callerSlug,
        overlapsWith: [],
      }
    })

    // Detect overlapping execution windows
    let overlapRowCount = 0
    for (let i = 0; i < rows.length; i++) {
      for (let j = 0; j < rows.length; j++) {
        if (i === j) continue
        const a = rows[i]!
        const b = rows[j]!
        const aEndEff = Math.max(a.endOffsetMs, a.startOffsetMs + 1)
        const bEndEff = Math.max(b.endOffsetMs, b.startOffsetMs + 1)
        if (Math.max(a.startOffsetMs, b.startOffsetMs) < Math.min(aEndEff, bEndEff)) {
          a.overlapsWith.push(b.step.stepName || b.step.id)
        }
      }
      if (rows[i]!.overlapsWith.length > 0) overlapRowCount++
    }

    const maxStepEnd = rows.reduce((acc, r) => Math.max(acc, r.endOffsetMs), 0)
    const flowDur = typeof data?.flowDurationMs === 'number' ? data.flowDurationMs : 0
    const totalMs = Math.max(10, maxStepEnd, flowDur)

    // Summary bar
    const summary = document.createElement('div')
    summary.className = 'vs-tl-summary'
    summary.innerHTML = `
      <div class="vs-tl-stats">
        <div class="vs-tl-stat"><span>Steps:</span> <strong>${rows.length}</strong></div>
        <div class="vs-tl-stat"><span>Total Latency:</span> <strong>${formatMs(totalMs)}</strong></div>
        <div class="vs-tl-stat"><span>Overlapping:</span> <strong>${overlapRowCount}</strong></div>
      </div>
      <div class="vs-tl-legend">
        <span class="vs-tl-legend-item"><span class="vs-tl-dot" style="background:rgba(148,163,184,0.45)"></span>Wait/Queue</span>
        <span class="vs-tl-legend-item"><span class="vs-tl-dot" style="background:#f59e0b"></span>JS</span>
        <span class="vs-tl-legend-item"><span class="vs-tl-dot" style="background:#3b82f6"></span>Plugin</span>
        <span class="vs-tl-legend-item"><span class="vs-tl-dot" style="background:#8b5cf6"></span>API</span>
        <span class="vs-tl-legend-item"><span class="vs-tl-dot" style="background:#10b981"></span>IF</span>
        <span class="vs-tl-legend-item"><span class="vs-tl-dot" style="background:#ef4444"></span>Failed</span>
      </div>
    `
    panel.appendChild(summary)

    // Ruler header
    const tickCount = 5
    const headerRow = document.createElement('div')
    headerRow.className = 'vs-tl-header-row'
    const rulerTicksHtml = Array.from({ length: tickCount }, (_, i) => {
      const pct = (i / tickCount) * 100
      const ms = (i / tickCount) * totalMs
      return `<div class="vs-tl-tick" style="left:${pct}%">${formatMs(ms)}</div>`
    }).join('')
    headerRow.innerHTML = `
      <div class="vs-tl-col-name">Step / Waterfall</div>
      <div class="vs-tl-ruler">${rulerTicksHtml}</div>
      <div class="vs-tl-col-dur">Time</div>
    `
    panel.appendChild(headerRow)

    // Detail bar on hover
    const detailBar = document.createElement('div')
    detailBar.className = 'vs-tl-detail-bar'
    detailBar.textContent = 'Hover any step row to inspect wait latency, execution duration, caller dependency, and overlapping steps.'

    const body = document.createElement('div')
    body.className = 'vs-tl-body'

    const gridLinesHtml = Array.from({ length: tickCount }, (_, i) => {
      const pct = (i / tickCount) * 100
      return `<div class="vs-tl-grid-line" style="left:${pct}%"></div>`
    }).join('')

    const rowElsBySlug = new Map<string, HTMLElement>()

    if (rows.length === 0) {
      const empty = document.createElement('div')
      empty.style.padding = '24px'
      empty.style.textAlign = 'center'
      empty.style.color = 'var(--vs-tl-muted)'
      empty.style.fontSize = '12.5px'
      empty.textContent = 'No executed steps match the current filter for this log run.'
      body.appendChild(empty)
    } else {
      for (const r of rows) {
        const rowEl = document.createElement('div')
        rowEl.className = 'vs-tl-row'
        const colors = getTypeColor(r.step.type, r.step.success)
        const waitLeftPct = (r.waitStartMs / totalMs) * 100
        const waitWidthPct = Math.max(0, ((r.startOffsetMs - r.waitStartMs) / totalMs) * 100)
        const execLeftPct = (r.startOffsetMs / totalMs) * 100
        const execWidthPct = Math.max(0.4, (r.durationMs / totalMs) * 100)
        const labelLeftPct = Math.min(88, execLeftPct + execWidthPct + 0.8)

        const nameCell = document.createElement('div')
        nameCell.className = 'vs-tl-name-cell'
        const badge = document.createElement('span')
        badge.className = 'vs-tl-type-badge'
        badge.style.background = colors.badgeBg
        badge.style.color = colors.badgeFg
        badge.textContent = colors.label

        const title = document.createElement('span')
        title.className = 'vs-tl-step-title'
        title.textContent = r.step.stepName || r.step.id
        title.title = r.step.stepName || r.step.id

        nameCell.appendChild(badge)
        nameCell.appendChild(title)

        if (r.overlapsWith.length > 0) {
          const ov = document.createElement('span')
          ov.className = 'vs-tl-overlap-tag'
          ov.textContent = 'Overlap'
          ov.title = `Overlaps with: ${r.overlapsWith.join(', ')}`
          nameCell.appendChild(ov)
        }

        const trackCell = document.createElement('div')
        trackCell.className = 'vs-tl-track-cell'
        const showInlineLabel = execLeftPct + execWidthPct <= 84
        trackCell.innerHTML = `
          ${gridLinesHtml}
          ${waitWidthPct > 0.2 ? `<div class="vs-tl-wait-bar" style="left:${waitLeftPct}%;width:${waitWidthPct}%"></div>` : ''}
          <div class="vs-tl-exec-bar" style="left:${execLeftPct}%;width:${execWidthPct}%;background:${colors.bg}"></div>
          ${showInlineLabel ? `<div class="vs-tl-bar-label" style="left:${labelLeftPct}%">${r.durationMs > 0 ? formatMs(r.durationMs) : '+0 ms'}</div>` : ''}
        `

        const durCell = document.createElement('div')
        durCell.className = 'vs-tl-col-dur'
        durCell.textContent = formatMs(r.durationMs)

        rowEl.appendChild(nameCell)
        rowEl.appendChild(trackCell)
        rowEl.appendChild(durCell)
        rowElsBySlug.set(r.step.id, rowEl)

        rowEl.addEventListener('mouseenter', () => {
          rowElsBySlug.forEach((el) => {
            el.classList.remove('vs-tl-row-caller', 'vs-tl-row-overlap')
          })
          if (r.callerSlug && rowElsBySlug.has(r.callerSlug)) {
            rowElsBySlug.get(r.callerSlug)!.classList.add('vs-tl-row-caller')
          }
          const waitMs = r.startOffsetMs - r.waitStartMs
          const parts = [
            `<span>Step: <strong>${r.step.stepName || r.step.id}</strong></span>`,
            `<span>Start: <strong>+${formatMs(r.startOffsetMs)}</strong></span>`,
            `<span>Wait: <strong>${formatMs(waitMs)}</strong></span>`,
            `<span>Duration: <strong>${formatMs(r.durationMs)}</strong></span>`,
            `<span>End: <strong>+${formatMs(r.endOffsetMs)}</strong></span>`,
          ]
          if (r.callerSlug) parts.push(`<span>After: <strong>${r.callerSlug}</strong></span>`)
          if (r.overlapsWith.length > 0) {
            parts.push(`<span>Overlaps: <strong>${r.overlapsWith.slice(0, 3).join(', ')}${r.overlapsWith.length > 3 ? ` +${r.overlapsWith.length - 3}` : ''}</strong></span>`)
          }
          detailBar.innerHTML = parts.join('')
        })

        body.appendChild(rowEl)
      }
    }

    panel.appendChild(body)
    panel.appendChild(detailBar)
    filterBox.insertAdjacentElement('afterend', panel)
  }

  const injectTimelineButtonIfNeeded = () => {
    if (destroyed) return
    if (!window.location.pathname.includes('/logs')) {
      document.getElementById(TIMELINE_BTN_ID)?.remove()
      if (isTimelineActive) {
        isTimelineActive = false
        restoreNativeSteps()
      }
      lastHitId = ''
      return
    }

    const currentHitId = new URLSearchParams(window.location.search).get('flowhitid') || ''
    if (currentHitId !== lastHitId) {
      lastHitId = currentHitId
      if (isTimelineActive) {
        void renderTimeline()
      }
    }

    const filterBox = document.querySelector<HTMLElement>('.logFilter')
    if (!filterBox) return
    const rightSlot =
      filterBox.querySelector<HTMLElement>('.flex.justify-end') ||
      (filterBox.lastElementChild as HTMLElement | null)
    if (!rightSlot) return
    if (rightSlot.querySelector(`#${TIMELINE_BTN_ID}`)) return

    ensureTimelineStyles()
    const btn = document.createElement('button')
    btn.id = TIMELINE_BTN_ID
    btn.type = 'button'
    btn.title = 'Toggle Waterfall Timeline View (like Chrome DevTools Network)'
    btn.classList.toggle('active', isTimelineActive)
    btn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <line x1="3" y1="6" x2="13" y2="6"></line>
        <line x1="8" y1="12" x2="21" y2="12"></line>
        <line x1="5" y1="18" x2="16" y2="18"></line>
      </svg>
      <span>Timeline</span>
    `

    btn.addEventListener('click', () => {
      isTimelineActive = !isTimelineActive
      btn.classList.toggle('active', isTimelineActive)
      if (isTimelineActive) {
        void renderTimeline()
      } else {
        restoreNativeSteps()
      }
    })

    rightSlot.insertBefore(btn, rightSlot.firstChild)
  }

  const handleFilterChange = (e: Event) => {
    if (!isTimelineActive || destroyed) return
    const target = e.target as HTMLElement | null
    if (target?.closest('.logFilter')) {
      window.setTimeout(() => {
        if (isTimelineActive && !destroyed) void renderTimeline()
      }, 80)
    }
  }

  const scheduleInject = () => {
    if (destroyed || debounceTimer !== null) return
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null
      injectTimelineButtonIfNeeded()
    }, 100)
  }

  const observer = new MutationObserver(scheduleInject)
  observer.observe(document.body, { childList: true, subtree: true })
  document.addEventListener('change', handleFilterChange, true)
  injectTimelineButtonIfNeeded()

  return {
    destroy() {
      destroyed = true
      if (debounceTimer !== null) window.clearTimeout(debounceTimer)
      observer.disconnect()
      document.removeEventListener('change', handleFilterChange, true)
      restoreNativeSteps()
      document.getElementById(TIMELINE_BTN_ID)?.remove()
      document.getElementById(TIMELINE_STYLE_ID)?.remove()
    },
  }
}
