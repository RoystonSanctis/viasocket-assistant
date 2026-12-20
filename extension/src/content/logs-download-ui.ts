import type { PageBridge } from './page-bridge'
import { showToast } from './toast'

const BTN_ID = 'vs-download-log-btn'
const FILTER_BTN_ID = 'vs-filter-download-log-btn'
const STYLE_ID = 'vs-download-log-style'

function ensureStyles(): void {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
    #${BTN_ID},
    #${FILTER_BTN_ID} {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 36px;
      padding: 0 14px;
      border-radius: 6px;
      font-family: Inter, system-ui, -apple-system, sans-serif;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid rgba(0, 0, 0, 0.18);
      background: #ffffff;
      color: #1f2328;
      transition: background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease;
      white-space: nowrap;
      margin-right: 8px;
      flex-shrink: 0;
    }
    #${BTN_ID} {
      height: 32px;
      padding: 0 12px;
      font-size: 12px;
    }
    #${FILTER_BTN_ID} {
      margin-left: auto;
    }
    #${BTN_ID}:hover:not(:disabled),
    #${FILTER_BTN_ID}:hover:not(:disabled) {
      background: #f3f4f6;
      border-color: rgba(0, 0, 0, 0.3);
    }
    #${BTN_ID}:disabled,
    #${FILTER_BTN_ID}:disabled {
      opacity: 0.48;
      cursor: not-allowed;
    }
    html.dark #${BTN_ID},
    body.dark #${BTN_ID},
    [data-theme="dark"] #${BTN_ID},
    html.dark #${FILTER_BTN_ID},
    body.dark #${FILTER_BTN_ID},
    [data-theme="dark"] #${FILTER_BTN_ID} {
      background: #161b22;
      color: #e6edf3;
      border-color: rgba(255, 255, 255, 0.18);
    }
    html.dark #${BTN_ID}:hover:not(:disabled),
    body.dark #${BTN_ID}:hover:not(:disabled),
    [data-theme="dark"] #${BTN_ID}:hover:not(:disabled),
    html.dark #${FILTER_BTN_ID}:hover:not(:disabled),
    body.dark #${FILTER_BTN_ID}:hover:not(:disabled),
    [data-theme="dark"] #${FILTER_BTN_ID}:hover:not(:disabled) {
      background: #21262d;
      border-color: rgba(255, 255, 255, 0.32);
    }
  `
  document.head.appendChild(style)
}

function readActiveLogFilters(filterBox: HTMLElement): {
  statusValue: string
  statusLabel: string
  typeValue: string
  typeLabel: string
} {
  const groups = Array.from(filterBox.querySelectorAll<HTMLElement>('.MuiFormControl-root'))
  let statusValue = 'all'
  let statusLabel = 'All'
  let typeValue = 'all'
  let typeLabel = 'All'

  for (const g of groups) {
    const heading = g.textContent?.split(':')[0]?.trim().toLowerCase() || ''
    const checked = g.querySelector<HTMLInputElement>('input[type="radio"]:checked')
    const val = (checked?.getAttribute('value') || 'all').toLowerCase()
    const lbl = checked?.closest('label')?.textContent?.trim() || 'All'
    if (heading.includes('status')) {
      statusValue = val
      statusLabel = lbl
    } else if (heading.includes('type')) {
      typeValue = val
      typeLabel = lbl
    }
  }

  return { statusValue, statusLabel, typeValue, typeLabel }
}

function applyFiltersToLogExport(
  data: Record<string, unknown>,
  filters: { statusValue: string; statusLabel: string; typeValue: string; typeLabel: string }
): Record<string, unknown> {
  const rawSteps = Array.isArray(data.steps) ? (data.steps as Array<Record<string, unknown>>) : []
  const filteredSteps = rawSteps.filter((step) => {
    if (filters.statusValue === 'true' && step.success !== true) return false
    if (filters.statusValue === 'false' && step.success !== false) return false
    if (filters.typeValue !== 'all') {
      const t = typeof step.type === 'string' ? step.type.toLowerCase() : ''
      if (filters.typeValue === 'plugin') {
        if (t !== 'plugin' && t !== 'plug') return false
      } else if (t !== filters.typeValue) {
        return false
      }
    }
    return true
  })

  return {
    ...data,
    filters: {
      status: filters.statusLabel,
      type: filters.typeLabel,
    },
    ...(filters.typeValue === 'response' ? {} : { payload: data.payload }),
    steps: filteredSteps,
  }
}

function parseTimePeriodFromCombobox(label: string): { start: string; end: string } {
  const now = new Date()
  const fmt = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const today = fmt(now)
  const lower = label.toLowerCase()

  const rangeMatch = label.match(/\((\d{1,2})\s+([A-Za-z]{3})\s*-\s*(\d{1,2})\s+([A-Za-z]{3})\)/)
  if (rangeMatch) {
    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    }
    const sm = months[rangeMatch[2]!.toLowerCase()]
    const em = months[rangeMatch[4]!.toLowerCase()]
    if (sm !== undefined && em !== undefined) {
      const sd = parseInt(rangeMatch[1]!, 10)
      const ed = parseInt(rangeMatch[3]!, 10)
      const endYear = em > now.getMonth() + 1 ? now.getFullYear() - 1 : now.getFullYear()
      const startYear = sm > em ? endYear - 1 : endYear
      return {
        start: fmt(new Date(startYear, sm, sd)),
        end: fmt(new Date(endYear, em, ed)),
      }
    }
  }

  if (lower.includes('current month')) {
    return { start: fmt(new Date(now.getFullYear(), now.getMonth(), 1)), end: today }
  }
  if (lower.includes('7day')) {
    const s = new Date(now)
    s.setDate(s.getDate() - 6)
    return { start: fmt(s), end: today }
  }
  if (lower.includes('3day')) {
    const s = new Date(now)
    s.setDate(s.getDate() - 2)
    return { start: fmt(s), end: today }
  }
  return { start: today, end: today }
}

function readFilterModalSelection(dialog: HTMLElement): {
  filter: Record<string, unknown>
  statusFilter: 'success' | 'failed' | null
} {
  const combo = dialog.querySelector<HTMLElement>('[role="combobox"]')
  const timePeriod = parseTimePeriodFromCombobox(combo?.textContent?.trim() || 'Today')

  const stepStatusCode: Record<string, number[]> = {}
  const stepStatus: Record<string, boolean> = {}

  const checkboxes = Array.from(dialog.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))
  for (const cb of checkboxes) {
    if (!cb.checked) continue
    const aria = cb.getAttribute('aria-label') || ''
    if (aria.toLowerCase().includes('select all')) continue

    const row = cb.closest('tr, [role="row"]') || cb.closest('.MuiBox-root')
    const rowText = row?.textContent || ''
    const match = aria.match(/^Select\s+(.+?)\s+(success|failed)$/i)
    let stepName = match ? match[1]!.trim() : ''
    if (!stepName && row) {
      const cells = Array.from(row.querySelectorAll('td, th, p, span, div'))
        .map((el) => el.textContent?.trim() || '')
        .filter((t) => t && !/^(success|failed)/i.test(t) && !/^\d+$/.test(t))
      stepName = cells[0] || ''
    }
    if (!stepName) continue

    const codeMatch = rowText.match(/Failed\s*\((\d+)\)/i)
    const isFailed = match ? match[2]!.toLowerCase() === 'failed' : /failed/i.test(rowText)
    if (isFailed) {
      stepStatus[stepName] = false
      if (codeMatch) {
        const code = parseInt(codeMatch[1]!, 10)
        if (!stepStatusCode[stepName]) stepStatusCode[stepName] = []
        if (!stepStatusCode[stepName]!.includes(code)) stepStatusCode[stepName]!.push(code)
      }
    } else {
      stepStatus[stepName] = true
    }
  }

  let statusFilter: 'success' | 'failed' | null = null
  if (Object.keys(stepStatus).length === 0) {
    const dialogText = dialog.textContent || ''
    if (/Re-run flow with Success status logs/i.test(dialogText)) {
      statusFilter = 'success'
    } else if (/Re-run flow with Failed status logs/i.test(dialogText)) {
      statusFilter = 'failed'
    }
  }

  return {
    filter: { stepStatusCode, timePeriod, stepStatus },
    statusFilter,
  }
}

function triggerJsonDownload(filename: string, payload: unknown): void {
  const json = JSON.stringify(payload, null, 2)
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function initLogsDownloadUI(bridge: PageBridge): { destroy(): void } {
  let destroyed = false
  let debounceTimer: number | null = null
  const DOWNLOAD_ICON_SVG = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="7 10 12 15 17 10"></polyline>
      <line x1="12" y1="15" x2="12" y2="3"></line>
    </svg>
  `

  const injectFilterModalButtonIfNeeded = () => {
    if (destroyed) return
    const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'))
    const filterDialog = dialogs.find((d) => d.textContent?.includes('Filter Flow Logs'))
    if (!filterDialog) return

    const rerunBtn = Array.from(filterDialog.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Re-run flow'
    )
    if (!rerunBtn || !rerunBtn.parentElement) return

    let dlBtn = filterDialog.querySelector<HTMLButtonElement>(`#${FILTER_BTN_ID}`)
    if (!dlBtn) {
      ensureStyles()
      dlBtn = document.createElement('button')
      dlBtn.id = FILTER_BTN_ID
      dlBtn.type = 'button'
      dlBtn.title = 'Download selected filter logs (read-only)'
      dlBtn.innerHTML = `${DOWNLOAD_ICON_SVG}<span>Download Log</span>`

      dlBtn.addEventListener('click', async (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!dlBtn || dlBtn.disabled) return
        dlBtn.disabled = true
        const label = dlBtn.querySelector('span')
        if (label) label.textContent = 'Downloading...'
        try {
          const { filter, statusFilter } = readFilterModalSelection(filterDialog)
          const data = await bridge.getFilteredLogsExport({ filter, statusFilter })
          if (!data || !Array.isArray(data.logs) || data.logs.length === 0) {
            showToast({ title: 'No logs matched the selected filter.', type: 'info' })
            return
          }
          const scriptId = typeof data.scriptId === 'string' && data.scriptId ? data.scriptId : 'flow'
          triggerJsonDownload(`viasocket-filtered-logs-${scriptId}.json`, data)
          if (label) label.textContent = `Downloaded (${data.logs.length})`
          setTimeout(() => {
            if (label && !destroyed) label.textContent = 'Download Log'
          }, 1800)
        } catch {
          showToast({ title: 'Failed to download filtered logs.', type: 'error' })
        } finally {
          if (dlBtn) dlBtn.disabled = rerunBtn.disabled
          if (label && label.textContent === 'Downloading...') {
            label.textContent = 'Download Log'
          }
        }
      })

      rerunBtn.parentElement.insertBefore(dlBtn, rerunBtn)
    } else if (dlBtn.nextElementSibling !== rerunBtn) {
      rerunBtn.parentElement.insertBefore(dlBtn, rerunBtn)
    }

    if (dlBtn.querySelector('span')?.textContent !== 'Downloading...') {
      dlBtn.disabled = rerunBtn.disabled
    }
  }

  const injectButtonIfNeeded = () => {
    if (destroyed) return
    injectFilterModalButtonIfNeeded()
    if (!window.location.pathname.includes('/logs')) {
      document.getElementById(BTN_ID)?.remove()
      return
    }
    const filterBox = document.querySelector<HTMLElement>('.logFilter')
    if (!filterBox) return

    const rightSlot =
      filterBox.querySelector<HTMLElement>('.flex.justify-end') ||
      (filterBox.lastElementChild as HTMLElement | null)
    if (!rightSlot) return
    if (rightSlot.querySelector(`#${BTN_ID}`)) return

    ensureStyles()

    const btn = document.createElement('button')
    btn.id = BTN_ID
    btn.type = 'button'
    btn.title = 'Download log (input, output, and timestamp)'
    const iconSvg = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
      </svg>
    `
    btn.innerHTML = `${iconSvg}<span>Download Log</span>`

    btn.addEventListener('click', async () => {
      if (btn.disabled) return
      btn.disabled = true
      const label = btn.querySelector('span')
      if (label) label.textContent = 'Downloading...'
      try {
        const data = await bridge.getLogExport()
        if (!data) {
          showToast({ title: 'No selected log data available to download.', type: 'error' })
          return
        }
        const rawHitId = typeof data.flowHitId === 'string' && data.flowHitId ? data.flowHitId : 'run'
        const safeHitId = rawHitId.replace(/[^a-zA-Z0-9._-]+/g, '_')
        const activeFilters = readActiveLogFilters(filterBox)
        const exportData = applyFiltersToLogExport(data, activeFilters)
        if (activeFilters.typeValue === 'response') {
          delete exportData.payload
        }
        triggerJsonDownload(`viasocket-log-${safeHitId}.json`, exportData)
        if (label) label.textContent = 'Downloaded'
        setTimeout(() => {
          if (label && !destroyed) label.textContent = 'Download Log'
        }, 1500)
      } catch {
        showToast({ title: 'Failed to download log data.', type: 'error' })
      } finally {
        btn.disabled = false
        if (label && label.textContent === 'Downloading...') {
          label.textContent = 'Download Log'
        }
      }
    })

    rightSlot.insertBefore(btn, rightSlot.firstChild)
  }

  const scheduleInject = () => {
    if (destroyed) return
    if (debounceTimer !== null) window.clearTimeout(debounceTimer)
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null
      injectButtonIfNeeded()
    }, 120)
  }

  const observer = new MutationObserver(scheduleInject)
  observer.observe(document.body, { childList: true, subtree: true })
  injectButtonIfNeeded()

  return {
    destroy() {
      destroyed = true
      if (debounceTimer !== null) window.clearTimeout(debounceTimer)
      observer.disconnect()
      document.getElementById(BTN_ID)?.remove()
      document.getElementById(FILTER_BTN_ID)?.remove()
      document.getElementById(STYLE_ID)?.remove()
    },
  }
}
