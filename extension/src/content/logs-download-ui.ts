import type { PageBridge } from './page-bridge'
import { showToast } from './toast'

const BTN_ID = 'vs-download-log-btn'
const STYLE_ID = 'vs-download-log-style'

function ensureStyles(): void {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `
    #${BTN_ID} {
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
      transition: background-color 0.15s ease, border-color 0.15s ease;
      white-space: nowrap;
      margin-right: 8px;
    }
    #${BTN_ID}:hover:not(:disabled) {
      background: #f3f4f6;
      border-color: rgba(0, 0, 0, 0.28);
    }
    #${BTN_ID}:disabled {
      opacity: 0.65;
      cursor: wait;
    }
    html.dark #${BTN_ID},
    body.dark #${BTN_ID},
    [data-theme="dark"] #${BTN_ID} {
      background: #161b22;
      color: #e6edf3;
      border-color: rgba(255, 255, 255, 0.18);
    }
    html.dark #${BTN_ID}:hover:not(:disabled),
    body.dark #${BTN_ID}:hover:not(:disabled),
    [data-theme="dark"] #${BTN_ID}:hover:not(:disabled) {
      background: #21262d;
      border-color: rgba(255, 255, 255, 0.3);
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

  const injectButtonIfNeeded = () => {
    if (destroyed) return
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
      document.getElementById(STYLE_ID)?.remove()
    },
  }
}
