import type { PageBridge } from './page-bridge'
import type { HeatmapLogEntry, HeatmapStatsData, StepHeatmapStat } from '../shared/messages'

const STYLE_ID = 'vs-published-heatmap-styles'
const TOGGLE_WRAP_ID = 'vs-published-heatmap-wrap'
const LEGEND_PANEL_ID = 'vs-published-heatmap-legend'
const POPOVER_ID = 'vs-heatmap-chip-popover'
const BADGE_CLASS = 'vs-heatmap-badge'
const APPLIED_ATTR = 'data-vs-heatmap'
const CACHE_TTL_MS = 60_000

const CSS = `
#${TOGGLE_WRAP_ID} {
  position: fixed;
  top: 52px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

#${LEGEND_PANEL_ID} {
  position: fixed;
  top: 90px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 25;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}

.vs-heatmap-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 11px;
  border-radius: 9999px;
  border: 1px solid rgba(128, 128, 128, 0.28);
  background: rgba(255, 255, 255, 0.94);
  color: #1f2937;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  transition: all 0.16s ease;
  white-space: nowrap;
}

.vs-heatmap-panel-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 30px;
  padding: 0 9px;
  border-radius: 9999px;
  border: 1px solid rgba(128, 128, 128, 0.28);
  background: rgba(255, 255, 255, 0.94);
  color: #1f2937;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  transition: all 0.15s ease;
  white-space: nowrap;
}

.vs-heatmap-panel-btn:hover {
  border-color: rgba(249, 115, 22, 0.55);
}

.vs-heatmap-panel-btn.open {
  border-color: rgba(249, 115, 22, 0.65);
  background: rgba(249, 115, 22, 0.12);
  color: #ea580c;
}

.vs-theme-dark .vs-heatmap-panel-btn,
html.dark .vs-heatmap-panel-btn,
body.dark .vs-heatmap-panel-btn {
  background: rgba(24, 28, 36, 0.92);
  color: #e5e7eb;
  border-color: rgba(255, 255, 255, 0.16);
}

.vs-theme-dark .vs-heatmap-panel-btn.open,
html.dark .vs-heatmap-panel-btn.open,
body.dark .vs-heatmap-panel-btn.open {
  color: #fb923c;
  background: rgba(249, 115, 22, 0.18);
  border-color: rgba(249, 115, 22, 0.5);
}

.vs-heatmap-filter-dot-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 9999px;
  background: #ea580c;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
}

#${LEGEND_PANEL_ID} .vs-heatmap-legend {
  margin: 0 auto;
}

.vs-heatmap-toggle-btn:hover {
  border-color: rgba(249, 115, 22, 0.55);
  box-shadow: 0 4px 14px rgba(249, 115, 22, 0.16);
}

.vs-heatmap-toggle-btn.active {
  background: linear-gradient(135deg, #f97316, #ea580c);
  color: #ffffff;
  border-color: #ea580c;
  box-shadow: 0 4px 14px rgba(234, 88, 12, 0.34);
}

.vs-heatmap-toggle-btn.loading {
  opacity: 0.78;
  cursor: wait;
}

.vs-theme-dark .vs-heatmap-toggle-btn:not(.active),
html.dark .vs-heatmap-toggle-btn:not(.active),
body.dark .vs-heatmap-toggle-btn:not(.active) {
  background: rgba(24, 28, 36, 0.92);
  color: #e5e7eb;
  border-color: rgba(255, 255, 255, 0.16);
}

.vs-heatmap-legend {
  width: 248px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid rgba(128, 128, 128, 0.24);
  background: rgba(255, 255, 255, 0.95);
  color: #1f2937;
  font-size: 11.5px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  backdrop-filter: blur(8px);
}

.vs-theme-dark .vs-heatmap-legend,
html.dark .vs-heatmap-legend,
body.dark .vs-heatmap-legend {
  background: rgba(22, 26, 34, 0.95);
  color: #e5e7eb;
  border-color: rgba(255, 255, 255, 0.14);
}

.vs-heatmap-legend-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  font-weight: 600;
}

.vs-heatmap-legend-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.vs-heatmap-refresh-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
}

.vs-heatmap-refresh-btn:hover {
  opacity: 1;
  background: rgba(128, 128, 128, 0.14);
}

.vs-heatmap-summary-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 11px;
  opacity: 0.88;
}

.vs-heatmap-scale-bar {
  height: 7px;
  border-radius: 9999px;
  background: linear-gradient(90deg, #64748b 0%, #38bdf8 28%, #f59e0b 65%, #ef4444 100%);
  margin-bottom: 4px;
}

.vs-heatmap-scale-labels {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  opacity: 0.75;
}

.vs-heatmap-error-note {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 7px;
  padding-top: 6px;
  border-top: 1px solid rgba(128, 128, 128, 0.18);
  font-size: 10.5px;
}

.vs-heatmap-error-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  flex-shrink: 0;
}

.vs-heatmap-actions {
  display: flex;
  gap: 6px;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(128, 128, 128, 0.18);
}

.vs-heatmap-action-btn {
  flex: 1;
  height: 26px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid rgba(128, 128, 128, 0.28);
  background: rgba(128, 128, 128, 0.08);
  color: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s ease;
}

.vs-heatmap-action-btn:hover:not(:disabled) {
  background: rgba(249, 115, 22, 0.14);
  border-color: rgba(249, 115, 22, 0.5);
}

.vs-heatmap-action-btn:disabled {
  opacity: 0.55;
  cursor: wait;
}

.vs-heatmap-action-btn.primary {
  background: rgba(249, 115, 22, 0.14);
  border-color: rgba(249, 115, 22, 0.45);
  color: #ea580c;
}

.vs-theme-dark .vs-heatmap-action-btn.primary,
html.dark .vs-heatmap-action-btn.primary,
body.dark .vs-heatmap-action-btn.primary {
  color: #fb923c;
}

.${BADGE_CLASS} {
  position: absolute;
  top: -10px;
  right: 8px;
  z-index: 25;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 7px;
  border-radius: 9999px;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.01em;
  color: #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.22);
  pointer-events: auto;
  white-space: nowrap;
}

.${BADGE_CLASS} .vs-hm-err {
  padding-left: 4px;
  border-left: 1px solid rgba(255, 255, 255, 0.45);
  color: #fee2e2;
}

[${APPLIED_ATTR}="1"] {
  transition: background-color 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease !important;
}

html.vs-heatmap-active .main-block,
html.vs-heatmap-active .step-draggable-container,
html.vs-heatmap-active .MuiCard-root[id] {
  filter: none !important;
}

html.vs-heatmap-active .main-block > .MuiCard-root.absolute {
  z-index: 5;
}

.${BADGE_CLASS} {
  cursor: pointer;
  transition: transform 0.14s ease, box-shadow 0.14s ease;
}

.${BADGE_CLASS}:hover {
  transform: translateY(-1px) scale(1.06);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.28);
}

.${BADGE_CLASS}.vs-hm-filter-success {
  box-shadow: 0 0 0 2px #16a34a, 0 3px 10px rgba(22, 163, 74, 0.35);
}

.${BADGE_CLASS}.vs-hm-filter-false {
  box-shadow: 0 0 0 2px #64748b, 0 3px 10px rgba(100, 116, 139, 0.35);
}

.${BADGE_CLASS}.vs-hm-filter-failed {
  box-shadow: 0 0 0 2px #dc2626, 0 3px 10px rgba(220, 38, 38, 0.38);
}

#${POPOVER_ID} {
  position: fixed;
  z-index: 40;
  width: 272px;
  padding: 11px 12px;
  border-radius: 10px;
  border: 1px solid rgba(128, 128, 128, 0.26);
  background: rgba(255, 255, 255, 0.98);
  color: #1f2937;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 11.5px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
  backdrop-filter: blur(10px);
  pointer-events: auto;
}

.vs-theme-dark #${POPOVER_ID},
html.dark #${POPOVER_ID},
body.dark #${POPOVER_ID} {
  background: rgba(22, 26, 34, 0.98);
  color: #e5e7eb;
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}

#${POPOVER_ID} .vs-hp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

#${POPOVER_ID} .vs-hp-title {
  font-size: 12px;
  font-weight: 700;
  line-height: 1.3;
  word-break: break-word;
}

#${POPOVER_ID} .vs-hp-vol {
  flex-shrink: 0;
  padding: 2px 6px;
  border-radius: 9999px;
  font-size: 10.5px;
  font-weight: 700;
  color: #ffffff;
}

#${POPOVER_ID} .vs-hp-meta {
  font-size: 11px;
  opacity: 0.78;
  margin-bottom: 8px;
}

#${POPOVER_ID} .vs-hp-bar {
  display: flex;
  height: 6px;
  border-radius: 9999px;
  overflow: hidden;
  background: rgba(128, 128, 128, 0.2);
  margin-bottom: 9px;
}

#${POPOVER_ID} .vs-hp-bar-ok {
  background: #16a34a;
  height: 100%;
}

#${POPOVER_ID} .vs-hp-bar-false {
  background: #64748b;
  height: 100%;
}

#${POPOVER_ID} .vs-hp-bar-err {
  background: #ef4444;
  height: 100%;
}

#${POPOVER_ID} .vs-hp-filter-label {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.65;
  margin-bottom: 5px;
}

#${POPOVER_ID} .vs-hp-actions {
  display: flex;
  gap: 6px;
}

#${POPOVER_ID} .vs-hp-btn {
  flex: 1 1 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  white-space: nowrap;
  border-radius: 7px;
  border: 1px solid rgba(128, 128, 128, 0.28);
  background: rgba(128, 128, 128, 0.08);
  color: inherit;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.14s ease;
}

#${POPOVER_ID} .vs-hp-btn.ok:hover {
  border-color: #16a34a;
  background: rgba(22, 163, 74, 0.12);
  color: #16a34a;
}

#${POPOVER_ID} .vs-hp-btn.ok.active {
  background: #16a34a;
  border-color: #16a34a;
  color: #ffffff;
}

#${POPOVER_ID} .vs-hp-btn.false:hover {
  border-color: #64748b;
  background: rgba(100, 116, 139, 0.16);
  color: #475569;
}

.vs-theme-dark #${POPOVER_ID} .vs-hp-btn.false:hover,
html.dark #${POPOVER_ID} .vs-hp-btn.false:hover,
body.dark #${POPOVER_ID} .vs-hp-btn.false:hover {
  color: #cbd5e1;
}

#${POPOVER_ID} .vs-hp-btn.false.active {
  background: #475569;
  border-color: #475569;
  color: #ffffff;
}

#${POPOVER_ID} .vs-hp-btn.err:hover {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

#${POPOVER_ID} .vs-hp-btn.err.active {
  background: #dc2626;
  border-color: #dc2626;
  color: #ffffff;
}

#${POPOVER_ID} .vs-hp-codes-wrap {
  margin-top: 8px;
  padding-top: 7px;
  border-top: 1px solid rgba(128, 128, 128, 0.18);
}

#${POPOVER_ID} .vs-hp-codes {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

#${POPOVER_ID} .vs-hp-code-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 22px;
  padding: 0 7px;
  border-radius: 9999px;
  border: 1px solid rgba(239, 68, 68, 0.38);
  background: rgba(239, 68, 68, 0.08);
  color: #dc2626;
  font-size: 10.5px;
  font-weight: 600;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  cursor: pointer;
  transition: all 0.12s ease;
}

.vs-theme-dark #${POPOVER_ID} .vs-hp-code-btn,
html.dark #${POPOVER_ID} .vs-hp-code-btn,
body.dark #${POPOVER_ID} .vs-hp-code-btn {
  color: #f87171;
  background: rgba(239, 68, 68, 0.14);
}

#${POPOVER_ID} .vs-hp-code-btn:hover {
  border-color: #ef4444;
  background: rgba(239, 68, 68, 0.2);
}

#${POPOVER_ID} .vs-hp-code-btn.active {
  background: #dc2626;
  border-color: #dc2626;
  color: #ffffff;
}

.vs-heatmap-filters {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(128, 128, 128, 0.18);
}

.vs-heatmap-filters-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 6px;
}

.vs-heatmap-clear-btn {
  border: none;
  background: transparent;
  color: #ea580c;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}

.vs-heatmap-clear-btn:hover {
  text-decoration: underline;
}

.vs-heatmap-filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 7px;
}

.vs-heatmap-filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 10.5px;
  font-weight: 600;
}

.vs-heatmap-filter-chip.success {
  background: rgba(22, 163, 74, 0.14);
  color: #15803d;
  border: 1px solid rgba(22, 163, 74, 0.35);
}

.vs-heatmap-filter-chip.false {
  background: rgba(100, 116, 139, 0.16);
  color: #475569;
  border: 1px solid rgba(100, 116, 139, 0.4);
}

.vs-theme-dark .vs-heatmap-filter-chip.false,
html.dark .vs-heatmap-filter-chip.false,
body.dark .vs-heatmap-filter-chip.false {
  color: #cbd5e1;
}

.vs-heatmap-filter-chip.failed {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
  border: 1px solid rgba(239, 68, 68, 0.35);
}

.vs-theme-dark .vs-heatmap-filter-chip.success,
html.dark .vs-heatmap-filter-chip.success,
body.dark .vs-heatmap-filter-chip.success {
  color: #4ade80;
}

.vs-theme-dark .vs-heatmap-filter-chip.failed,
html.dark .vs-heatmap-filter-chip.failed,
body.dark .vs-heatmap-filter-chip.false {
  background: rgba(100, 116, 139, 0.16);
  color: #475569;
  border: 1px solid rgba(100, 116, 139, 0.4);
}

.vs-theme-dark .vs-heatmap-filter-chip.false,
html.dark .vs-heatmap-filter-chip.false,
body.dark .vs-heatmap-filter-chip.false {
  color: #cbd5e1;
}

.vs-heatmap-filter-chip.failed {
  color: #f87171;
}

.vs-heatmap-filter-chip-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 135px;
}

.vs-heatmap-filter-chip-x {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
  line-height: 1;
  padding: 0 1px;
  opacity: 0.75;
}

.vs-heatmap-filter-chip-x:hover {
  opacity: 1;
}

.vs-heatmap-match-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-size: 11px;
}

.vs-heatmap-match-toggle {
  border: none;
  background: transparent;
  color: #2563eb;
  font-size: 10.5px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
}

.vs-theme-dark .vs-heatmap-match-toggle,
html.dark .vs-heatmap-match-toggle,
body.dark .vs-heatmap-match-toggle {
  color: #60a5fa;
}

.vs-heatmap-match-toggle:hover {
  text-decoration: underline;
}

.vs-heatmap-match-list {
  margin-top: 6px;
  max-height: 200px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.vs-heatmap-match-item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  text-align: left;
  padding: 5px 7px;
  border-radius: 6px;
  border: 1px solid rgba(128, 128, 128, 0.16);
  background: rgba(128, 128, 128, 0.05);
  color: inherit;
  font-size: 10.5px;
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}

.vs-heatmap-match-item:hover {
  background: rgba(249, 115, 22, 0.12);
  border-color: rgba(249, 115, 22, 0.42);
}

.vs-heatmap-match-item.current {
  background: rgba(37, 99, 235, 0.12);
  border-color: rgba(37, 99, 235, 0.45);
  font-weight: 600;
}

.vs-heatmap-match-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.vs-heatmap-match-time {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vs-heatmap-match-id {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 9.5px;
  opacity: 0.65;
}
`

const FLAME_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`
const REFRESH_SVG = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`

function isPublishedRoute(): boolean {
  return /\/workflow\/[^/]+\/published\b/.test(window.location.pathname)
}

function getScriptIdFromPath(): string | undefined {
  const m = window.location.pathname.match(/\/workflow\/([^/]+)/)
  return m?.[1]
}

function isDark(): boolean {
  const root = document.documentElement
  const body = document.body
  return (
    root.classList.contains('vs-theme-dark') ||
    root.classList.contains('dark') ||
    body?.classList.contains('dark') ||
    root.getAttribute('data-theme') === 'dark'
  )
}

interface HeatStyle {
  borderColor: string
  bgColor: string
  boxShadow: string
  badgeBg: string
  opacity: string
}

function computeHeatStyle(stat: StepHeatmapStat, dark: boolean): HeatStyle {
  if (stat.runCount === 0) {
    return {
      borderColor: dark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(148, 163, 184, 0.55)',
      bgColor: dark ? 'rgba(100, 116, 139, 0.14)' : 'rgba(241, 245, 249, 0.85)',
      boxShadow: 'none',
      badgeBg: '#64748b',
      opacity: '0.68',
    }
  }

  if (stat.errorCount > 0) {
    const intensity = Math.min(0.28, 0.12 + (stat.errorPct / 100) * 0.16)
    return {
      borderColor: '#ef4444',
      bgColor: dark ? `rgba(239, 68, 68, ${intensity})` : `rgba(239, 68, 68, ${intensity * 0.85})`,
      boxShadow: '0 0 0 1px rgba(239, 68, 68, 0.35), 0 4px 14px rgba(239, 68, 68, 0.18)',
      badgeBg: '#dc2626',
      opacity: '1',
    }
  }

  const pct = stat.volumePct
  if (pct <= 33) {
    return {
      borderColor: '#0ea5e9',
      bgColor: dark ? 'rgba(14, 165, 233, 0.14)' : 'rgba(14, 165, 233, 0.09)',
      boxShadow: '0 0 0 1px rgba(14, 165, 233, 0.28)',
      badgeBg: '#0284c7',
      opacity: '1',
    }
  }
  if (pct <= 66) {
    return {
      borderColor: '#f59e0b',
      bgColor: dark ? 'rgba(245, 158, 11, 0.16)' : 'rgba(245, 158, 11, 0.10)',
      boxShadow: '0 0 0 1px rgba(245, 158, 11, 0.32)',
      badgeBg: '#d97706',
      opacity: '1',
    }
  }
  return {
    borderColor: '#f97316',
    bgColor: dark ? 'rgba(249, 115, 22, 0.20)' : 'rgba(249, 115, 22, 0.13)',
    boxShadow: '0 0 0 1px rgba(249, 115, 22, 0.38), 0 4px 12px rgba(249, 115, 22, 0.16)',
    badgeBg: '#ea580c',
    opacity: '1',
  }
}

export interface PublishedHeatmapController {
  destroy(): void
}

function mergeHeatmapStats(base: HeatmapStatsData | null, chunk: HeatmapStatsData): HeatmapStatsData {
  if (!base) return chunk
  const totalLogs = base.totalLogs + chunk.totalLogs
  const successLogs = base.successLogs + chunk.successLogs
  const failedLogs = base.failedLogs + chunk.failedLogs
  const otherLogs = (base.otherLogs || 0) + (chunk.otherLogs || 0)
  const steps: Record<string, StepHeatmapStat> = {}

  const allIds = new Set([...Object.keys(base.steps), ...Object.keys(chunk.steps)])
  for (const id of allIds) {
    const a = base.steps[id]
    const b = chunk.steps[id]
    const runCount = (a?.runCount || 0) + (b?.runCount || 0)
    const successCount = (a?.successCount || 0) + (b?.successCount || 0)
    const errorCount = (a?.errorCount || 0) + (b?.errorCount || 0)
    const totalTimeMs =
      (a?.totalTimeMs ?? (a ? a.avgTimeMs * a.runCount : 0)) +
      (b?.totalTimeMs ?? (b ? b.avgTimeMs * b.runCount : 0))
    const volumePct = totalLogs > 0 ? Math.min(100, Math.round((runCount / totalLogs) * 100)) : 0
    const errorPct = runCount > 0 ? Math.round((errorCount / runCount) * 100) : 0
    const successPct = runCount > 0 ? Math.max(0, 100 - errorPct) : 0
    const avgTimeMs = runCount > 0 ? Math.round(totalTimeMs / runCount) : 0
    const mergedCodes: Record<string, number> = {}
    if (a?.errorCodes) {
      for (const [k, v] of Object.entries(a.errorCodes)) mergedCodes[k] = (mergedCodes[k] || 0) + v
    }
    if (b?.errorCodes) {
      for (const [k, v] of Object.entries(b.errorCodes)) mergedCodes[k] = (mergedCodes[k] || 0) + v
    }
    const isIfBlock = Boolean(a?.isIfBlock || b?.isIfBlock)
    const trueCount = (a?.trueCount || 0) + (b?.trueCount || 0)
    const falseCount = (a?.falseCount || 0) + (b?.falseCount || 0)
    steps[id] = {
      runCount,
      successCount,
      errorCount,
      volumePct,
      successPct,
      errorPct,
      avgTimeMs,
      totalTimeMs,
      ...(Object.keys(mergedCodes).length > 0 ? { errorCodes: mergedCodes } : {}),
      ...(isIfBlock ? { isIfBlock: true, trueCount, falseCount } : {}),
    }
  }

  const seenHitIds = new Set<string>()
  const mergedLogs: HeatmapLogEntry[] = []
  for (const entry of [...(base.logs || []), ...(chunk.logs || [])]) {
    if (!entry.flowHitId || seenHitIds.has(entry.flowHitId)) continue
    seenHitIds.add(entry.flowHitId)
    mergedLogs.push(entry)
  }

  return {
    scriptId: chunk.scriptId,
    totalLogs,
    successLogs,
    failedLogs,
    otherLogs,
    hasMore: chunk.hasMore,
    nextPage: chunk.nextPage,
    truncated: chunk.hasMore,
    steps,
    logs: mergedLogs,
  }
}

function formatLogTime(ts: string | null): string {
  if (!ts) return 'Unknown time'
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return ts
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatStepLabel(stepId: string): string {
  return stepId.replace(/_/g, ' ').trim() || stepId
}

type StepFilterStatus = 'success' | 'failed' | 'true' | 'false'

interface StepFilterValue {
  status: StepFilterStatus
  codes?: Set<string>
}

export function initPublishedHeatmapUI(bridge: PageBridge): PublishedHeatmapController {
  let active = false
  let loading = false
  let loadingAll = false
  let cancelLoadAll = false
  let dead = false
  let statsCache: { scriptId: string; data: HeatmapStatsData; ts: number } | null = null
  const stepLabelCache = new Map<string, string>()

  function extractNodeDisplayName(stepId: string): string | null {
    const safeId = typeof window !== 'undefined' && window.CSS?.escape ? window.CSS.escape(stepId) : stepId
    const el =
      document.querySelector<HTMLElement>(`[data-testid="if-component-${safeId}"]`) ||
      document.querySelector<HTMLElement>(`[data-testid="step-node-${safeId}"]`) ||
      document.querySelector<HTMLElement>(`#${safeId}`)
    if (!el) return null

    // For IF/ELSE blocks, prefer the header/title element inside the condition box
    const headerCandidate =
      el.querySelector<HTMLElement>('.ifBlock-title, [data-testid*="title" i], p, h6, h5, span') ||
      null
    const tryClean = (raw: string | null | undefined): string | null => {
      if (!raw) return null
      let s = raw.replace(/\s+/g, ' ').trim()
      // Strip leading IF/ELSE badge word or trailing chevron/count/menu glyphs
      s = s.replace(/^(IF|ELSE)\s+/i, '').replace(/\s+\d+%.*$/, '').replace(/[▾▴⌄]+$/g, '').trim()
      if (!s || /^ifcb[A-Za-z0-9]+$/.test(s) || s === stepId || s === 'IF' || s === 'ELSE') return null
      return s
    }

    // Walk candidate text elements (skip our own heatmap badges)
    const candidates = el.querySelectorAll<HTMLElement>('p, h6, h5, span, div')
    for (const node of candidates) {
      if (node.closest(`.${BADGE_CLASS}`) || node.children.length > 2) continue
      const cleaned = tryClean(node.textContent)
      if (cleaned && cleaned.length <= 60) return cleaned
    }
    return tryClean(headerCandidate?.textContent)
  }

  function resolveStepLabel(stepId: string): string {
    const cached = stepLabelCache.get(stepId)
    if (cached) return cached
    if (/^ifcb[A-Za-z0-9]+$/i.test(stepId) || /^[A-Za-z0-9]{12}$/.test(stepId)) {
      const domName = extractNodeDisplayName(stepId)
      if (domName) {
        stepLabelCache.set(stepId, domName)
        return domName
      }
    }
    return formatStepLabel(stepId)
  }

  let stepFilters = new Map<string, StepFilterValue>()
  let showMatchList = false
  let matchListScrollTop = 0
  let matchListLimit = 100
  let legendOpen = true
  let activePopoverStepId: string | null = null
  let hidePopoverTimer: number | undefined
  let applyTimer: number | undefined
  let observer: MutationObserver | null = null

  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style')
    style.id = STYLE_ID
    style.textContent = CSS
    document.head.appendChild(style)
  }

  const savedStyles = new WeakMap<
    HTMLElement,
    { borderColor: string; background: string; boxShadow: string; opacity: string; position: string; overflow: string }
  >()

  function getMatchingLogs(data: HeatmapStatsData | null): HeatmapLogEntry[] {
    if (!data?.logs || stepFilters.size === 0) return []
    const entries = Array.from(stepFilters.entries())
    return data.logs.filter((log) =>
      entries.every(([stepId, filter]) => {
        if (filter.status === 'true') return log.ifOutcomes?.[stepId] === 'true'
        if (filter.status === 'false') return log.ifOutcomes?.[stepId] === 'false'
        if (log.steps[stepId] !== filter.status) return false
        if (filter.status === 'failed' && filter.codes && filter.codes.size > 0) {
          const code = log.stepCodes?.[stepId] || 'err'
          return filter.codes.has(code)
        }
        return true
      })
    )
  }

  function clearHidePopoverTimer(): void {
    if (hidePopoverTimer !== undefined) {
      window.clearTimeout(hidePopoverTimer)
      hidePopoverTimer = undefined
    }
  }

  function hidePopover(): void {
    clearHidePopoverTimer()
    activePopoverStepId = null
    document.getElementById(POPOVER_ID)?.remove()
  }

  function scheduleHidePopover(): void {
    clearHidePopoverTimer()
    hidePopoverTimer = window.setTimeout(() => {
      hidePopoverTimer = undefined
      activePopoverStepId = null
      document.getElementById(POPOVER_ID)?.remove()
    }, 180)
  }

  function refreshAfterFilterChange(stepId: string): void {
    const scriptId = getScriptIdFromPath() || ''
    const data = statsCache && statsCache.scriptId === scriptId ? statsCache.data : null
    renderControls()
    if (data) applyHeatmapToDom(data)
    if (activePopoverStepId === stepId && data) {
      const badgeEl = document.querySelector<HTMLElement>(`.${BADGE_CLASS}[data-step-id="${window.CSS.escape(stepId)}"]`)
      if (badgeEl) showChipPopover(badgeEl, stepId, data)
    }
  }

  function toggleStepFilter(stepId: string, status: StepFilterStatus): void {
    const existing = stepFilters.get(stepId)
    if (existing && existing.status === status && (!existing.codes || existing.codes.size === 0)) {
      stepFilters.delete(stepId)
    } else {
      stepFilters.set(stepId, { status })
      showMatchList = true
    }
    refreshAfterFilterChange(stepId)
  }

  function toggleStepErrorCode(stepId: string, code: string): void {
    const existing = stepFilters.get(stepId)
    const nextCodes = new Set<string>(existing && existing.status === 'failed' && existing.codes ? existing.codes : [])
    if (nextCodes.has(code)) {
      nextCodes.delete(code)
    } else {
      nextCodes.add(code)
    }
    if (nextCodes.size === 0) {
      stepFilters.delete(stepId)
    } else {
      stepFilters.set(stepId, { status: 'failed', codes: nextCodes })
      showMatchList = true
    }
    refreshAfterFilterChange(stepId)
  }

  function showChipPopover(badgeEl: HTMLElement, stepId: string, data: HeatmapStatsData): void {
    clearHidePopoverTimer()
    activePopoverStepId = stepId

    const stat: StepHeatmapStat = data.steps[stepId] || {
      runCount: 0,
      successCount: 0,
      errorCount: 0,
      volumePct: 0,
      successPct: 0,
      errorPct: 0,
      avgTimeMs: 0,
    }
    const heat = computeHeatStyle(stat, isDark())
    const currentFilter = stepFilters.get(stepId)

    let pop = document.getElementById(POPOVER_ID)
    if (!pop) {
      pop = document.createElement('div')
      pop.id = POPOVER_ID
      pop.addEventListener('mouseenter', clearHidePopoverTimer)
      pop.addEventListener('mouseleave', scheduleHidePopover)
      document.body.appendChild(pop)
    }

    pop.replaceChildren()

    const head = document.createElement('div')
    head.className = 'vs-hp-head'
    const title = document.createElement('div')
    title.className = 'vs-hp-title'
    title.textContent = resolveStepLabel(stepId)
    head.appendChild(title)

    const vol = document.createElement('span')
    vol.className = 'vs-hp-vol'
    vol.style.background = heat.badgeBg
    vol.textContent = `${stat.volumePct}%`
    head.appendChild(vol)
    pop.appendChild(head)

    const isIfCard = Boolean(stat.isIfBlock) || Boolean(badgeEl.closest('.main-block > .MuiCard-root.absolute'))
    const trueCount = stat.trueCount ?? 0
    const falseCount = stat.falseCount ?? 0
    const totalIfEval = trueCount + falseCount + stat.errorCount

    const meta = document.createElement('div')
    meta.className = 'vs-hp-meta'
    if (isIfCard) {
      meta.textContent =
        totalIfEval > 0
          ? `${trueCount} true • ${falseCount} false${stat.errorCount > 0 ? ` • ${stat.errorCount} err` : ''} (of ${data.totalLogs} logs)`
          : `0/${data.totalLogs} evaluations — not hit in analyzed logs`
    } else {
      meta.textContent =
        stat.runCount > 0
          ? `${stat.runCount}/${data.totalLogs} runs • avg ${stat.avgTimeMs}ms`
          : `0/${data.totalLogs} runs — not hit in analyzed logs`
    }
    pop.appendChild(meta)

    if (isIfCard && totalIfEval > 0) {
      const bar = document.createElement('div')
      bar.className = 'vs-hp-bar'
      const tBar = document.createElement('div')
      tBar.className = 'vs-hp-bar-ok'
      tBar.style.width = `${Math.round((trueCount / totalIfEval) * 100)}%`
      const fBar = document.createElement('div')
      fBar.className = 'vs-hp-bar-false'
      fBar.style.width = `${Math.round((falseCount / totalIfEval) * 100)}%`
      const errBar = document.createElement('div')
      errBar.className = 'vs-hp-bar-err'
      errBar.style.width = `${Math.round((stat.errorCount / totalIfEval) * 100)}%`
      bar.appendChild(tBar)
      bar.appendChild(fBar)
      bar.appendChild(errBar)
      pop.appendChild(bar)
    } else if (!isIfCard && stat.runCount > 0) {
      const bar = document.createElement('div')
      bar.className = 'vs-hp-bar'
      const okBar = document.createElement('div')
      okBar.className = 'vs-hp-bar-ok'
      okBar.style.width = `${stat.successPct}%`
      const errBar = document.createElement('div')
      errBar.className = 'vs-hp-bar-err'
      errBar.style.width = `${stat.errorPct}%`
      bar.appendChild(okBar)
      bar.appendChild(errBar)
      pop.appendChild(bar)
    }

    const filterLabel = document.createElement('div')
    filterLabel.className = 'vs-hp-filter-label'
    filterLabel.textContent = isIfCard ? 'Filter logs by condition' : 'Filter logs by this step'
    pop.appendChild(filterLabel)

    const actions = document.createElement('div')
    actions.className = 'vs-hp-actions'

    if (isIfCard) {
      const trueBtn = document.createElement('button')
      trueBtn.type = 'button'
      trueBtn.className = `vs-hp-btn ok${currentFilter?.status === 'true' ? ' active' : ''}`
      trueBtn.textContent = `✓ True (${trueCount})`
      trueBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleStepFilter(stepId, 'true')
      })

      const falseBtn = document.createElement('button')
      falseBtn.type = 'button'
      falseBtn.className = `vs-hp-btn false${currentFilter?.status === 'false' ? ' active' : ''}`
      falseBtn.textContent = `✗ False (${falseCount})`
      falseBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleStepFilter(stepId, 'false')
      })

      actions.appendChild(trueBtn)
      actions.appendChild(falseBtn)
    } else {
      const okBtn = document.createElement('button')
      okBtn.type = 'button'
      okBtn.className = `vs-hp-btn ok${currentFilter?.status === 'success' ? ' active' : ''}`
      okBtn.textContent = `✓ Success (${stat.successCount})`
      okBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleStepFilter(stepId, 'success')
      })

      const errBtn = document.createElement('button')
      errBtn.type = 'button'
      errBtn.className = `vs-hp-btn err${currentFilter?.status === 'failed' && (!currentFilter.codes || currentFilter.codes.size === 0) ? ' active' : ''}`
      errBtn.textContent = `✗ Failed (${stat.errorCount})`
      errBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleStepFilter(stepId, 'failed')
      })

      actions.appendChild(okBtn)
      actions.appendChild(errBtn)
    }
    pop.appendChild(actions)

    const codeEntries = stat.errorCodes
      ? Object.entries(stat.errorCodes).sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
      : []
    if ((isIfCard && stat.errorCount > 0) || codeEntries.length > 0) {
      const codesWrap = document.createElement('div')
      codesWrap.className = 'vs-hp-codes-wrap'
      const codesLabel = document.createElement('div')
      codesLabel.className = 'vs-hp-filter-label'
      codesLabel.textContent = isIfCard ? 'Filter by error' : 'Filter by error code'
      codesWrap.appendChild(codesLabel)

      const codesRow = document.createElement('div')
      codesRow.className = 'vs-hp-codes'
      if (isIfCard && stat.errorCount > 0) {
        const allErrActive =
          currentFilter?.status === 'failed' && (!currentFilter.codes || currentFilter.codes.size === 0)
        const allErrBtn = document.createElement('button')
        allErrBtn.type = 'button'
        allErrBtn.className = `vs-hp-code-btn${allErrActive ? ' active' : ''}`
        allErrBtn.textContent = `Error (${stat.errorCount})`
        allErrBtn.title = `Filter logs where ${resolveStepLabel(stepId)} errored`
        allErrBtn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          toggleStepFilter(stepId, 'failed')
        })
        codesRow.appendChild(allErrBtn)
      }
      for (const [code, count] of codeEntries) {
        const isCodeActive = currentFilter?.status === 'failed' && Boolean(currentFilter.codes?.has(code))
        const codeBtn = document.createElement('button')
        codeBtn.type = 'button'
        codeBtn.className = `vs-hp-code-btn${isCodeActive ? ' active' : ''}`
        codeBtn.textContent = `${code} (${count})`
        codeBtn.title = `Filter logs where ${resolveStepLabel(stepId)} failed with ${code}`
        codeBtn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          toggleStepErrorCode(stepId, code)
        })
        codesRow.appendChild(codeBtn)
      }
      codesWrap.appendChild(codesRow)
      pop.appendChild(codesWrap)
    }

    // Position neatly below or above the hovered percentage chip, clamped inside viewport
    const r = badgeEl.getBoundingClientRect()
    const popW = 272
    const popH = pop.offsetHeight || 136
    let left = r.left + r.width / 2 - popW / 2
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left))
    let top = r.bottom + 8
    if (top + popH > window.innerHeight - 12) {
      top = Math.max(12, r.top - popH - 8)
    }
    pop.style.left = `${left}px`
    pop.style.top = `${top}px`
  }

  function clearHeatmapFromDom(): void {
    hidePopover()
    document.documentElement.classList.remove('vs-heatmap-active')
    document.querySelectorAll<HTMLElement>(`.${BADGE_CLASS}`).forEach((el) => el.remove())
    document.querySelectorAll<HTMLElement>(`[${APPLIED_ATTR}="1"]`).forEach((el) => {
      const prev = savedStyles.get(el)
      if (prev) {
        el.style.borderColor = prev.borderColor
        el.style.background = prev.background
        el.style.boxShadow = prev.boxShadow
        el.style.opacity = prev.opacity
        el.style.position = prev.position
        el.style.overflow = prev.overflow
        savedStyles.delete(el)
      } else {
        el.style.borderColor = ''
        el.style.background = ''
        el.style.boxShadow = ''
        el.style.opacity = ''
      }
      el.removeAttribute(APPLIED_ATTR)
    })
  }

  function applyStyleToEl(
    el: HTMLElement,
    style: HeatStyle,
    dark: boolean,
    mode: 'step' | 'ifHeader'
  ): void {
    if (!savedStyles.has(el)) {
      savedStyles.set(el, {
        borderColor: el.style.borderColor,
        background: el.style.background,
        boxShadow: el.style.boxShadow,
        opacity: el.style.opacity,
        position: el.style.position,
        overflow: el.style.overflow,
      })
    }
    const baseBg = dark ? '#181c24' : '#ffffff'
    el.setAttribute(APPLIED_ATTR, '1')
    el.style.borderColor = style.borderColor
    el.style.background =
      mode === 'ifHeader'
        ? baseBg
        : `linear-gradient(${style.bgColor}, ${style.bgColor}), var(--col-background-paper, ${baseBg})`
    el.style.boxShadow = style.boxShadow
    el.style.opacity = mode === 'ifHeader' ? '1' : style.opacity
    if (!el.style.position && getComputedStyle(el).position === 'static') {
      el.style.position = 'relative'
    }
    el.style.overflow = 'visible'
  }

  function applyHeatmapToDom(data: HeatmapStatsData): void {
    if (!active || !isPublishedRoute() || dead) return
    document.documentElement.classList.add('vs-heatmap-active')
    const dark = isDark()

    const cards = document.querySelectorAll<HTMLElement>('.MuiCard-root[id]')
    const badgedIds = new Set<string>()

    for (const card of cards) {
      const id = card.id
      if (!id) continue
      // Skip hidden measurement duplicate inside .measure-wrapper; .main-block > .MuiCard-root.absolute is the visible IF/ELSE pill
      if (card.closest('.measure-wrapper')) continue

      const stat: StepHeatmapStat = data.steps[id] || {
        runCount: 0,
        successCount: 0,
        errorCount: 0,
        volumePct: 0,
        successPct: 0,
        errorPct: 0,
        avgTimeMs: 0,
      }
      const heat = computeHeatStyle(stat, dark)
      const isIfHeaderCard = card.classList.contains('absolute') && Boolean(card.closest('.main-block'))
      const mode = isIfHeaderCard ? 'ifHeader' : 'step'

      applyStyleToEl(card, heat, dark, mode)

      if (!badgedIds.has(id)) {
        badgedIds.add(id)
        let badge = card.querySelector<HTMLElement>(`:scope > .${BADGE_CLASS}`)
        if (!badge) {
          badge = document.createElement('div')
          badge.className = BADGE_CLASS
          badge.setAttribute('data-step-id', id)
          badge.addEventListener('mouseenter', () => {
            const curScriptId = getScriptIdFromPath() || ''
            const curData = statsCache && statsCache.scriptId === curScriptId ? statsCache.data : null
            if (curData) showChipPopover(badge!, id, curData)
          })
          badge.addEventListener('mouseleave', scheduleHidePopover)
          badge.addEventListener('click', (e) => {
            e.preventDefault()
            e.stopPropagation()
            const curScriptId = getScriptIdFromPath() || ''
            const curData = statsCache && statsCache.scriptId === curScriptId ? statsCache.data : null
            if (curData) showChipPopover(badge!, id, curData)
          })
          card.appendChild(badge)
        }
        badge.style.background = heat.badgeBg
        const activeFilter = stepFilters.get(id)
        badge.classList.toggle(
          'vs-hm-filter-success',
          activeFilter?.status === 'success' || activeFilter?.status === 'true'
        )
        badge.classList.toggle('vs-hm-filter-false', activeFilter?.status === 'false')
        badge.classList.toggle('vs-hm-filter-failed', activeFilter?.status === 'failed')
        const filterMark =
          activeFilter?.status === 'success'
            ? ' ✓'
            : activeFilter?.status === 'true'
              ? ' ✓ T'
              : activeFilter?.status === 'false'
                ? ' ✗ F'
                : activeFilter?.status === 'failed'
                  ? activeFilter.codes && activeFilter.codes.size > 0
                    ? ` ✗ ${Array.from(activeFilter.codes).join(',')}`
                    : ' ✗'
                  : ''
        if (stat.errorCount > 0) {
          badge.innerHTML = `<span>${stat.volumePct}%</span><span class="vs-hm-err">${stat.errorPct}% err</span>${filterMark ? `<span>${filterMark}</span>` : ''}`
        } else {
          badge.textContent = `${stat.volumePct}%${filterMark}`
        }
        badge.removeAttribute('title')
      }
    }
  }

  function removeLegendPanel(): void {
    document.getElementById(LEGEND_PANEL_ID)?.remove()
  }

  function renderControls(): void {
    let wrap = document.getElementById(TOGGLE_WRAP_ID)
    if (!isPublishedRoute()) {
      if (wrap) wrap.remove()
      removeLegendPanel()
      // Preserve `active`, `legendOpen`, `stepFilters`, `showMatchList`, and `statsCache`
      // so returning to Published restores the Heat Map in the exact same state.
      clearHeatmapFromDom()
      return
    }

    const curScriptId = getScriptIdFromPath() || ''
    if (statsCache && curScriptId && statsCache.scriptId !== curScriptId) {
      cancelLoadAll = true
      loadingAll = false
      stepFilters.clear()
      stepLabelCache.clear()
      showMatchList = false
      matchListScrollTop = 0
      matchListLimit = 100
      statsCache = null
      clearHeatmapFromDom()
    }

    if (!wrap) {
      wrap = document.createElement('div')
      wrap.id = TOGGLE_WRAP_ID
      document.body.appendChild(wrap)
    } else if (wrap.parentElement !== document.body) {
      document.body.appendChild(wrap)
    }

    const scriptId = getScriptIdFromPath() || ''
    const data = statsCache && statsCache.scriptId === scriptId ? statsCache.data : null

    wrap.replaceChildren()

    const btn = document.createElement('button')
    btn.type = 'button'
    btn.className = `vs-heatmap-toggle-btn${active ? ' active' : ''}${loading ? ' loading' : ''}`
    btn.innerHTML = `${FLAME_SVG}<span>${loading ? 'Loading…' : 'Heat Map'}</span>`
    btn.title = active
      ? 'Turn off execution volume & error heat map'
      : 'Toggle execution volume & error heat map across available logs'
    btn.addEventListener('click', (e) => {
      e.preventDefault()
      e.stopPropagation()
      void toggleHeatmap()
    })
    wrap.appendChild(btn)

    let panelBtn: HTMLButtonElement | null = null
    if (active && data) {
      panelBtn = document.createElement('button')
      panelBtn.type = 'button'
      panelBtn.className = `vs-heatmap-panel-btn${legendOpen ? ' open' : ''}`
      panelBtn.title = legendOpen ? 'Hide Heat Map details' : 'Show Heat Map details & filters'
      const countText = `${data.totalLogs}${data.truncated ? '+' : ''}`
      panelBtn.innerHTML =
        `<span>${countText}</span>` +
        (stepFilters.size > 0 ? `<span class="vs-heatmap-filter-dot-count">${stepFilters.size}</span>` : '') +
        `<span style="font-size:10px;opacity:0.75;">${legendOpen ? '▴' : '▾'}</span>`
      panelBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        legendOpen = !legendOpen
        renderControls()
      })
      wrap.appendChild(panelBtn)
    }

    if (!(active && data && legendOpen)) {
      removeLegendPanel()
      return
    }

    let panelWrap = document.getElementById(LEGEND_PANEL_ID)
    if (!panelWrap) {
      panelWrap = document.createElement('div')
      panelWrap.id = LEGEND_PANEL_ID
      document.body.appendChild(panelWrap)
    } else {
      const prevMatchList = panelWrap.querySelector<HTMLElement>('.vs-heatmap-match-list')
      if (prevMatchList && prevMatchList.isConnected && prevMatchList.clientHeight > 0) {
        matchListScrollTop = prevMatchList.scrollTop
      }
    }
    panelWrap.replaceChildren()

    if (true) {
      const legend = document.createElement('div')
      legend.className = 'vs-heatmap-legend'

      const head = document.createElement('div')
      head.className = 'vs-heatmap-legend-head'
      const label = document.createElement('span')
      label.textContent = `Analyzed ${data.totalLogs}${data.truncated ? '+' : ''} logs`
      head.appendChild(label)

      const headActions = document.createElement('div')
      headActions.className = 'vs-heatmap-legend-actions'

      const refreshBtn = document.createElement('button')
      refreshBtn.type = 'button'
      refreshBtn.className = 'vs-heatmap-refresh-btn'
      refreshBtn.title = 'Refresh heat map stats'
      refreshBtn.innerHTML = REFRESH_SVG
      refreshBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        void loadAndApply(true)
      })
      headActions.appendChild(refreshBtn)

      const closeBtn = document.createElement('button')
      closeBtn.type = 'button'
      closeBtn.className = 'vs-heatmap-refresh-btn'
      closeBtn.title = 'Close panel'
      closeBtn.textContent = '×'
      closeBtn.style.fontSize = '15px'
      closeBtn.style.lineHeight = '1'
      closeBtn.addEventListener('click', (e) => {
        e.preventDefault()
        e.stopPropagation()
        legendOpen = false
        renderControls()
      })
      headActions.appendChild(closeBtn)

      head.appendChild(headActions)
      legend.appendChild(head)

      const summary = document.createElement('div')
      summary.className = 'vs-heatmap-summary-row'
      const okPct = data.totalLogs > 0 ? Math.round((data.successLogs / data.totalLogs) * 100) : 0
      const errPct = data.totalLogs > 0 ? Math.round((data.failedLogs / data.totalLogs) * 100) : 0
      const otherCount = data.otherLogs || 0
      const otherPct = data.totalLogs > 0 ? Math.max(0, 100 - okPct - errPct) : 0
      summary.innerHTML =
        `<span style="color:#16a34a;font-weight:600;">✓ ${okPct}% ok (${data.successLogs})</span>` +
        `<span style="color:#dc2626;font-weight:600;">✗ ${errPct}% err (${data.failedLogs})</span>` +
        (otherCount > 0 ? `<span style="color:#64748b;font-weight:600;">• ${otherPct}% other (${otherCount})</span>` : '')
      legend.appendChild(summary)

      const bar = document.createElement('div')
      bar.className = 'vs-heatmap-scale-bar'
      legend.appendChild(bar)

      const labels = document.createElement('div')
      labels.className = 'vs-heatmap-scale-labels'
      labels.innerHTML = '<span>0% vol</span><span>50%</span><span>100% vol</span>'
      legend.appendChild(labels)

      const errNote = document.createElement('div')
      errNote.className = 'vs-heatmap-error-note'
      errNote.innerHTML = '<span class="vs-heatmap-error-dot"></span><span>Hover any % chip to filter logs by step</span>'
      legend.appendChild(errNote)

      if (stepFilters.size > 0) {
        const filtersBox = document.createElement('div')
        filtersBox.className = 'vs-heatmap-filters'

        const fHead = document.createElement('div')
        fHead.className = 'vs-heatmap-filters-head'
        const fTitle = document.createElement('span')
        fTitle.textContent = `Active Filters (${stepFilters.size})`
        fHead.appendChild(fTitle)

        const clearBtn = document.createElement('button')
        clearBtn.type = 'button'
        clearBtn.className = 'vs-heatmap-clear-btn'
        clearBtn.textContent = 'Clear'
        clearBtn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          stepFilters.clear()
          showMatchList = false
          renderControls()
          applyHeatmapToDom(data)
        })
        fHead.appendChild(clearBtn)
        filtersBox.appendChild(fHead)

        const chips = document.createElement('div')
        chips.className = 'vs-heatmap-filter-chips'
        for (const [fStepId, fVal] of stepFilters.entries()) {
          const chip = document.createElement('span')
          const chipCls =
            fVal.status === 'success' || fVal.status === 'true'
              ? 'success'
              : fVal.status === 'false'
                ? 'false'
                : 'failed'
          chip.className = `vs-heatmap-filter-chip ${chipCls}`
          const nameSpan = document.createElement('span')
          nameSpan.className = 'vs-heatmap-filter-chip-name'
          const codeLabel =
            fVal.status === 'failed' && fVal.codes && fVal.codes.size > 0
              ? ` ${Array.from(fVal.codes).join(', ')}`
              : ''
          const statusLabel =
            fVal.status === 'success'
              ? 'OK'
              : fVal.status === 'true'
                ? 'True'
                : fVal.status === 'false'
                  ? 'False'
                  : 'Err'
          nameSpan.textContent = `${resolveStepLabel(fStepId)} · ${statusLabel}${codeLabel}`
          nameSpan.title = `${fStepId} (${statusLabel}${codeLabel})`
          const xBtn = document.createElement('button')
          xBtn.type = 'button'
          xBtn.className = 'vs-heatmap-filter-chip-x'
          xBtn.textContent = '×'
          xBtn.title = 'Remove filter'
          xBtn.addEventListener('click', (e) => {
            e.preventDefault()
            e.stopPropagation()
            stepFilters.delete(fStepId)
            renderControls()
            applyHeatmapToDom(data)
          })
          chip.appendChild(nameSpan)
          chip.appendChild(xBtn)
          chips.appendChild(chip)
        }
        filtersBox.appendChild(chips)

        const matches = getMatchingLogs(data)
        const matchRow = document.createElement('div')
        matchRow.className = 'vs-heatmap-match-row'
        const matchCount = document.createElement('span')
        matchCount.textContent = `${matches.length} matching log${matches.length === 1 ? '' : 's'}`
        matchRow.appendChild(matchCount)

        if (matches.length > 0) {
          const toggleListBtn = document.createElement('button')
          toggleListBtn.type = 'button'
          toggleListBtn.className = 'vs-heatmap-match-toggle'
          toggleListBtn.textContent = showMatchList ? 'Hide logs' : 'Show logs'
          toggleListBtn.addEventListener('click', (e) => {
            e.preventDefault()
            e.stopPropagation()
            showMatchList = !showMatchList
            renderControls()
          })
          matchRow.appendChild(toggleListBtn)
        }
        filtersBox.appendChild(matchRow)

        if (showMatchList && matches.length > 0) {
          const list = document.createElement('div')
          list.className = 'vs-heatmap-match-list'
          const currentHitId = new URLSearchParams(window.location.search).get('flowhitid') || ''
          const visibleMatches = matches.slice(0, matchListLimit)
          for (const entry of visibleMatches) {
            const rowBtn = document.createElement('button')
            rowBtn.type = 'button'
            rowBtn.className = `vs-heatmap-match-item${entry.flowHitId === currentHitId ? ' current' : ''}`
            const dot = document.createElement('span')
            dot.className = 'vs-heatmap-match-dot'
            dot.style.background =
              entry.status === 'success' ? '#16a34a' : entry.status === 'failed' ? '#ef4444' : '#64748b'
            const timeEl = document.createElement('span')
            timeEl.className = 'vs-heatmap-match-time'
            timeEl.textContent = formatLogTime(entry.timestamp)
            const idEl = document.createElement('span')
            idEl.className = 'vs-heatmap-match-id'
            idEl.textContent = entry.flowHitId.slice(-6)
            rowBtn.appendChild(dot)
            rowBtn.appendChild(timeEl)
            rowBtn.appendChild(idEl)
            rowBtn.title = `Open log ${entry.flowHitId}`
            rowBtn.addEventListener('click', (e) => {
              e.preventDefault()
              e.stopPropagation()
              // Lock scroll position before any DOM update or sidebar sync triggers a re-render
              matchListScrollTop = list.scrollTop
              // Immediately reflect selection in the matching logs list
              list.querySelectorAll('.vs-heatmap-match-item.current').forEach((el) => el.classList.remove('current'))
              rowBtn.classList.add('current')

              const url = new URL(window.location.href)
              url.searchParams.set('flowhitid', entry.flowHitId)
              const nextUrl = url.pathname + url.search + url.hash
              const applyFallbackNav = () => {
                if (new URLSearchParams(window.location.search).get('flowhitid') !== entry.flowHitId) {
                  window.history.pushState({}, '', nextUrl)
                  window.dispatchEvent(new PopStateEvent('popstate'))
                }
              }

              const sent = bridge.navigate(nextUrl)
              if (!sent) {
                applyFallbackNav()
              } else {
                window.setTimeout(() => {
                  applyFallbackNav()
                  if (!dead && active && isPublishedRoute() && statsCache && statsCache.scriptId === scriptId) {
                    applyHeatmapToDom(statsCache.data)
                  }
                }, 80)
              }
            })
            list.appendChild(rowBtn)
          }

          if (matches.length > matchListLimit) {
            const listActions = document.createElement('div')
            listActions.className = 'vs-heatmap-actions'
            listActions.style.marginTop = '4px'
            listActions.style.paddingTop = '4px'

            const showMoreBtn = document.createElement('button')
            showMoreBtn.type = 'button'
            showMoreBtn.className = 'vs-heatmap-action-btn'
            const remaining = matches.length - matchListLimit
            showMoreBtn.textContent = `Show +${Math.min(100, remaining)}`
            showMoreBtn.addEventListener('click', (e) => {
              e.preventDefault()
              e.stopPropagation()
              matchListScrollTop = list.scrollTop
              matchListLimit += 100
              renderControls()
            })
            listActions.appendChild(showMoreBtn)

            const showAllBtn = document.createElement('button')
            showAllBtn.type = 'button'
            showAllBtn.className = 'vs-heatmap-action-btn primary'
            showAllBtn.textContent = `Show all (${matches.length})`
            showAllBtn.addEventListener('click', (e) => {
              e.preventDefault()
              e.stopPropagation()
              matchListScrollTop = list.scrollTop
              matchListLimit = matches.length
              renderControls()
            })
            listActions.appendChild(showAllBtn)

            list.appendChild(listActions)
          }

          const savedScrollTop = matchListScrollTop
          let restoringScroll = savedScrollTop > 0
          list.addEventListener('scroll', () => {
            if (restoringScroll) return
            if (list.clientHeight > 0) {
              matchListScrollTop = list.scrollTop
            }
          }, { passive: true })
          filtersBox.appendChild(list)
          if (savedScrollTop > 0) {
            list.scrollTop = savedScrollTop
            requestAnimationFrame(() => {
              if (list.isConnected) {
                list.scrollTop = savedScrollTop
              }
              restoringScroll = false
            })
          }
        }

        legend.appendChild(filtersBox)
      }

      if (data.hasMore || loadingAll) {
        const actions = document.createElement('div')
        actions.className = 'vs-heatmap-actions'

        const moreBtn = document.createElement('button')
        moreBtn.type = 'button'
        moreBtn.className = 'vs-heatmap-action-btn'
        moreBtn.disabled = loading || loadingAll
        moreBtn.textContent = loading && !loadingAll ? 'Loading…' : 'Load +1,000'
        moreBtn.title = 'Fetch next 1,000 logs and merge into Heat Map'
        moreBtn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          void loadMoreChunk()
        })
        actions.appendChild(moreBtn)

        const allBtn = document.createElement('button')
        allBtn.type = 'button'
        allBtn.className = 'vs-heatmap-action-btn primary'
        allBtn.textContent = loadingAll ? 'Stop' : 'Analyze All'
        allBtn.title = loadingAll ? 'Stop loading remaining logs' : 'Paginate through all available logs'
        allBtn.addEventListener('click', (e) => {
          e.preventDefault()
          e.stopPropagation()
          if (loadingAll) {
            cancelLoadAll = true
          } else {
            void loadAllRemaining()
          }
        })
        actions.appendChild(allBtn)

        legend.appendChild(actions)
      }

      panelWrap.appendChild(legend)
    }
  }

  async function loadMoreChunk(): Promise<boolean> {
    if (dead || !active || !isPublishedRoute() || loading) return false
    const scriptId = getScriptIdFromPath()
    if (!scriptId) return false
    const cur = statsCache && statsCache.scriptId === scriptId ? statsCache.data : null
    if (!cur?.hasMore || !cur.nextPage) return false

    loading = true
    renderControls()
    try {
      const chunk = await bridge.getHeatmapStats(scriptId, cur.nextPage, 25)
      if (dead || !active || !isPublishedRoute()) return false
      if (chunk) {
        const merged = mergeHeatmapStats(cur, chunk)
        statsCache = { scriptId, data: merged, ts: Date.now() }
        renderControls()
        applyHeatmapToDom(merged)
        return Boolean(merged.hasMore)
      }
      return false
    } finally {
      loading = false
      renderControls()
    }
  }

  async function loadAllRemaining(): Promise<void> {
    if (loadingAll || loading) return
    loadingAll = true
    cancelLoadAll = false
    renderControls()
    try {
      while (!dead && active && isPublishedRoute() && !cancelLoadAll) {
        const hasMore = await loadMoreChunk()
        if (!hasMore) break
      }
    } finally {
      loadingAll = false
      cancelLoadAll = false
      renderControls()
    }
  }

  async function loadAndApply(force = false): Promise<void> {
    if (dead || !isPublishedRoute()) return
    const scriptId = getScriptIdFromPath()
    if (!scriptId) return

    const now = Date.now()
    if (!force && statsCache && statsCache.scriptId === scriptId && now - statsCache.ts < CACHE_TTL_MS) {
      renderControls()
      applyHeatmapToDom(statsCache.data)
      return
    }

    cancelLoadAll = true
    loading = true
    renderControls()
    try {
      const data = await bridge.getHeatmapStats(scriptId, 1, 25)
      if (dead || !active || !isPublishedRoute()) return
      if (data) {
        if (statsCache && statsCache.scriptId !== scriptId) {
          stepFilters.clear()
          showMatchList = false
        }
        statsCache = { scriptId, data, ts: Date.now() }
        renderControls()
        applyHeatmapToDom(data)
      }
    } finally {
      loading = false
      renderControls()
    }
  }

  async function toggleHeatmap(): Promise<void> {
    if (loading && !loadingAll) return
    active = !active
    if (!active) {
      cancelLoadAll = true
      loadingAll = false
      stepFilters.clear()
      stepLabelCache.clear()
      showMatchList = false
      matchListScrollTop = 0
      matchListLimit = 100
      clearHeatmapFromDom()
      renderControls()
      return
    }
    await loadAndApply(false)
  }

  function scheduleSync(): void {
    if (dead) return
    if (applyTimer !== undefined) return
    applyTimer = window.setTimeout(() => {
      applyTimer = undefined
      renderControls()
      if (active && isPublishedRoute()) {
        const scriptId = getScriptIdFromPath()
        if (scriptId && statsCache && statsCache.scriptId === scriptId) {
          applyHeatmapToDom(statsCache.data)
        }
      }
    }, 180)
  }

  observer = new MutationObserver((mutations) => {
    if (dead) return
    for (const m of mutations) {
      const target = m.target as HTMLElement | null
      if (
        target &&
        (target.closest(`#${TOGGLE_WRAP_ID}`) ||
          target.closest(`#${LEGEND_PANEL_ID}`) ||
          target.closest(`#${POPOVER_ID}`) ||
          target.classList?.contains(BADGE_CLASS))
      ) {
        continue
      }
      scheduleSync()
      break
    }
  })

  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true })
  }

  renderControls()

  return {
    destroy() {
      dead = true
      if (applyTimer !== undefined) clearTimeout(applyTimer)
      clearHidePopoverTimer()
      observer?.disconnect()
      clearHeatmapFromDom()
      removeLegendPanel()
      document.getElementById(TOGGLE_WRAP_ID)?.remove()
    },
  }
}
