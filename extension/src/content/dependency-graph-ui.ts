// Workflow Dependency Graph UI Controller
// Injects "Graph" tab into [data-testid="workflow-view-tabs"]
// Renders horizontal DAG canvas adhering 100% to viaSocket's native Material-UI design principles

import type { FlowGraphConnection, FlowGraphData, FlowGraphNode, FlowGraphPort } from '../shared/messages'
import type { PageBridge } from './page-bridge'

const STYLE_ID = 'vs-dependency-graph-styles'
const TAB_BUTTON_TESTID = 'workflow-graph-view-tab'
const OVERLAY_ID = 'vs-dependency-graph-overlay'

const JS_ICON_URL = 'https://stuff.thingsofbrand.com/viasocket.com/images/img6_js-code-new-bg.svg'
const WEBHOOK_ICON_URL = 'https://stuff.thingsofbrand.com/viasocket.com/images/imge_Webhook-bg.svg'
const CRON_ICON_URL =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none'%3E%3Crect width='24' height='24' rx='6' fill='%23EEF2FF'/%3E%3Ccircle cx='12' cy='12' r='7.25' stroke='%234F46E5' stroke-width='1.8'/%3E%3Cpath d='M12 8v4.2l2.8 1.8' stroke='%234F46E5' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"

const CSS = `
.vs-graph-tab-wrapper {
  display: inline-flex;
  align-items: center;
  height: 100%;
}

/* Material-UI Navbar Graph View Tab (100% match with Flow, Published, Log in light and dark mode) */
[data-testid="${TAB_BUTTON_TESTID}"] {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  position: relative !important;
  box-sizing: border-box !important;
  outline: 0px !important;
  margin: 0px !important;
  cursor: pointer !important;
  user-select: none !important;
  vertical-align: middle !important;
  appearance: none !important;
  text-decoration: none !important;
  font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
  font-size: 13px !important;
  font-weight: 500 !important;
  line-height: 22.75px !important;
  letter-spacing: 0px !important;
  text-transform: none !important;
  padding: 4px 14px !important;
  height: 31px !important;
  border: 0px !important;
  border-radius: 0px 4px 4px 0px !important;
  background-color: transparent !important;
  color: inherit !important;
  transition: background-color 300ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1), color 300ms cubic-bezier(0.4, 0, 0.2, 1) !important;
}

/* Base / Light mode tab button */
.vs-theme-light [data-testid="${TAB_BUTTON_TESTID}"],
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-light {
  color: rgb(63, 63, 58) !important;
  background-color: transparent !important;
}

.vs-theme-light [data-testid="${TAB_BUTTON_TESTID}"]:hover,
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-light:hover {
  text-decoration: none !important;
  background-color: rgba(26, 27, 25, 0.04) !important;
  color: rgb(26, 27, 25) !important;
}

.vs-theme-light [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
.vs-theme-light [data-testid="${TAB_BUTTON_TESTID}"][aria-pressed="true"],
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-light.Mui-selected,
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-light[aria-pressed="true"] {
  background-color: rgb(255, 255, 255) !important;
  color: rgb(26, 27, 25) !important;
  font-weight: 600 !important;
  box-shadow: rgba(0, 0, 0, 0.19) 0px 1px 2px !important;
}

/* Dark mode tab button by system preference */
@media (prefers-color-scheme: dark) {
  [data-testid="${TAB_BUTTON_TESTID}"] {
    color: rgb(213, 219, 227) !important;
    background-color: transparent !important;
  }
  [data-testid="${TAB_BUTTON_TESTID}"]:hover {
    background-color: rgba(255, 255, 255, 0.08) !important;
    color: #ffffff !important;
  }
  [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
  [data-testid="${TAB_BUTTON_TESTID}"][aria-pressed="true"] {
    background-color: rgb(28, 33, 40) !important;
    color: rgb(240, 246, 252) !important;
    font-weight: 600 !important;
    box-shadow: rgba(0, 0, 0, 0.5) 0px 1px 2px 0px !important;
  }
}

/* Explicit Dark mode tab button */
.vs-theme-dark [data-testid="${TAB_BUTTON_TESTID}"],
html.dark [data-testid="${TAB_BUTTON_TESTID}"],
body.dark [data-testid="${TAB_BUTTON_TESTID}"],
html[data-theme="dark"] [data-testid="${TAB_BUTTON_TESTID}"],
body[data-theme="dark"] [data-testid="${TAB_BUTTON_TESTID}"],
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-dark {
  color: rgb(213, 219, 227) !important;
  background-color: transparent !important;
}

.vs-theme-dark [data-testid="${TAB_BUTTON_TESTID}"]:hover,
html.dark [data-testid="${TAB_BUTTON_TESTID}"]:hover,
body.dark [data-testid="${TAB_BUTTON_TESTID}"]:hover,
html[data-theme="dark"] [data-testid="${TAB_BUTTON_TESTID}"]:hover,
body[data-theme="dark"] [data-testid="${TAB_BUTTON_TESTID}"]:hover,
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-dark:hover {
  background-color: rgba(255, 255, 255, 0.08) !important;
  color: #ffffff !important;
}

.vs-theme-dark [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
.vs-theme-dark [data-testid="${TAB_BUTTON_TESTID}"][aria-pressed="true"],
html.dark [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
html.dark [data-testid="${TAB_BUTTON_TESTID}"][aria-pressed="true"],
body.dark [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
body.dark [data-testid="${TAB_BUTTON_TESTID}"][aria-pressed="true"],
html[data-theme="dark"] [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
body[data-theme="dark"] [data-testid="${TAB_BUTTON_TESTID}"].Mui-selected,
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-dark.Mui-selected,
[data-testid="${TAB_BUTTON_TESTID}"].vs-theme-dark[aria-pressed="true"] {
  background-color: rgb(28, 33, 40) !important;
  color: rgb(240, 246, 252) !important;
  font-weight: 600 !important;
  box-shadow: rgba(0, 0, 0, 0.5) 0px 1px 2px 0px !important;
}

/* Material-UI Navbar Tab Tooltip styles (100% match with Flow, Published, Log) */
.MuiPopper-root.vs-tab-tooltip-popper {
  z-index: 1500;
  pointer-events: none;
  position: fixed;
  opacity: 0;
  transform: scale(0.95);
  transition: opacity 200ms cubic-bezier(0.4, 0, 0.2, 1), transform 133ms cubic-bezier(0.4, 0, 0.2, 1);
}

.MuiPopper-root.vs-tab-tooltip-popper.show {
  opacity: 1;
  transform: scale(1);
}

.MuiTooltip-tooltip.vs-tab-tooltip-body {
  background-color: rgba(97, 97, 97, 0.92) !important;
  border-radius: 8px !important;
  color: rgb(255, 255, 255) !important;
  font-family: Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
  padding: 4px 8px !important;
  font-size: 0.6875rem !important;
  line-height: 1.4 !important;
  max-width: 300px !important;
  overflow-wrap: break-word !important;
  font-weight: 500 !important;
  position: relative !important;
  margin: 0px !important;
  margin-top: 14px !important;
  box-shadow: none !important;
  text-align: center !important;
  box-sizing: border-box !important;
}

.MuiTooltip-arrow.vs-tab-tooltip-arrow {
  overflow: hidden !important;
  position: absolute !important;
  top: 0px !important;
  margin-top: -0.71em !important;
  width: 1em !important;
  height: 0.71em !important;
  box-sizing: border-box !important;
  color: rgba(97, 97, 97, 0.92) !important;
}

.MuiTooltip-arrow.vs-tab-tooltip-arrow::before {
  content: "" !important;
  margin: auto !important;
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  background-color: currentColor !important;
  transform: rotate(45deg) !important;
  transform-origin: 0px 100% !important;
}

/* Theme tokens: Light theme (base default) */
#${OVERLAY_ID},
.vs-theme-light #${OVERLAY_ID},
#${OVERLAY_ID}.vs-theme-light {
  --vs-g-bg: #f8fafc;
  --vs-g-dot: rgba(0, 0, 0, 0.09);
  --vs-g-card-bg: #ffffff;
  --vs-g-card-border: rgba(0, 0, 0, 0.12);
  --vs-g-card-border-hover: rgba(0, 0, 0, 0.28);
  --vs-g-card-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  --vs-g-text-primary: #1f2328;
  --vs-g-text-secondary: #656d76;
  --vs-g-text-muted: #8c959f;
  --vs-g-header-bg: rgba(0, 0, 0, 0.02);
  --vs-g-header-border: rgba(0, 0, 0, 0.08);
  --vs-g-section-bg: rgba(0, 0, 0, 0.03);
  --vs-g-section-border: rgba(0, 0, 0, 0.06);
  --vs-g-section-hover: rgba(0, 0, 0, 0.05);
  --vs-g-row-border: rgba(0, 0, 0, 0.05);
  --vs-g-row-hover: rgba(9, 105, 218, 0.05);
  --vs-g-nested-bg: rgba(0, 0, 0, 0.025);
  --vs-g-nested-border: rgba(0, 0, 0, 0.14);
  --vs-g-topbar-bg: rgba(255, 255, 255, 0.95);
  --vs-g-topbar-border: rgba(0, 0, 0, 0.14);
  --vs-g-topbar-text: #1f2328;
  --vs-g-filter-active-bg: rgba(0, 0, 0, 0.08);
  --vs-g-filter-active-text: #1f2328;
  --vs-g-back-btn-hover: #f3f4f6;
  --vs-g-key: #0550ae;
  --vs-g-str: #116329;
  --vs-g-num: #cf222e;
  --vs-g-bool: #953800;
  --vs-g-null: #8250df;
  --vs-g-badge-bg: rgba(9, 105, 218, 0.08);
  --vs-g-badge-text: #0969da;
  --vs-g-badge-border: rgba(9, 105, 218, 0.2);
  --vs-g-path: #0969da;
  --vs-g-path-hl: #0550ae;
  --vs-g-port-border: rgba(0, 0, 0, 0.3);
  --vs-g-port-bg: #ffffff;
  --vs-g-indep-border: rgba(0, 0, 0, 0.18);
  --vs-g-modal-bg: #ffffff;
  --vs-g-modal-header-bg: #f6f8fa;
  --vs-g-modal-border: rgba(0, 0, 0, 0.12);
  --vs-g-modal-title: #1f2328;
}

/* Theme tokens: Dark theme by system preference */
@media (prefers-color-scheme: dark) {
  #${OVERLAY_ID} {
    --vs-g-bg: var(--col-flow-slider, var(--col-surface-sunken, #010409));
    --vs-g-dot: var(--col-border, rgba(213, 217, 220, 0.24));
    --vs-g-card-bg: rgb(21, 27, 35);
    --vs-g-card-border: rgba(255, 255, 255, 0.1);
    --vs-g-card-border-hover: rgba(255, 255, 255, 0.24);
    --vs-g-card-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
    --vs-g-text-primary: rgb(240, 246, 252);
    --vs-g-text-secondary: #8b949e;
    --vs-g-text-muted: #6e7681;
    --vs-g-header-bg: rgba(255, 255, 255, 0.02);
    --vs-g-header-border: rgba(255, 255, 255, 0.06);
    --vs-g-section-bg: rgba(0, 0, 0, 0.22);
    --vs-g-section-border: rgba(255, 255, 255, 0.05);
    --vs-g-section-hover: rgba(255, 255, 255, 0.06);
    --vs-g-row-border: rgba(255, 255, 255, 0.04);
    --vs-g-row-hover: rgba(88, 166, 255, 0.12);
    --vs-g-nested-bg: rgba(0, 0, 0, 0.15);
    --vs-g-nested-border: rgba(110, 118, 129, 0.25);
    --vs-g-topbar-bg: rgba(21, 27, 35, 0.92);
    --vs-g-topbar-border: rgba(255, 255, 255, 0.15);
    --vs-g-topbar-text: #c9d1d9;
    --vs-g-filter-active-bg: rgba(255, 255, 255, 0.1);
    --vs-g-filter-active-text: #ffffff;
    --vs-g-back-btn-hover: #21262d;
    --vs-g-key: #79c0ff;
    --vs-g-str: #7ee787;
    --vs-g-num: #ffa657;
    --vs-g-bool: #58a6ff;
    --vs-g-null: #d2a8ff;
    --vs-g-badge-bg: rgba(88, 166, 255, 0.15);
    --vs-g-badge-text: #79c0ff;
    --vs-g-badge-border: rgba(88, 166, 255, 0.3);
    --vs-g-path: #58a6ff;
    --vs-g-path-hl: #79c0ff;
    --vs-g-port-border: rgba(255, 255, 255, 0.3);
    --vs-g-port-bg: rgb(21, 27, 35);
    --vs-g-indep-border: rgba(255, 255, 255, 0.15);
    --vs-g-modal-bg: #151b23;
    --vs-g-modal-header-bg: #161b22;
    --vs-g-modal-border: rgba(255, 255, 255, 0.12);
    --vs-g-modal-title: #f0f6fc;
  }
}

/* Explicit Dark theme tokens */
.vs-theme-dark #${OVERLAY_ID},
html.dark #${OVERLAY_ID},
body.dark #${OVERLAY_ID},
html[data-theme="dark"] #${OVERLAY_ID},
body[data-theme="dark"] #${OVERLAY_ID},
#${OVERLAY_ID}.vs-theme-dark {
  --vs-g-bg: var(--col-flow-slider, var(--col-surface-sunken, #010409));
  --vs-g-dot: var(--col-border, rgba(213, 217, 220, 0.24));
  --vs-g-card-bg: rgb(21, 27, 35);
  --vs-g-card-border: rgba(255, 255, 255, 0.1);
  --vs-g-card-border-hover: rgba(255, 255, 255, 0.24);
  --vs-g-card-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
  --vs-g-text-primary: rgb(240, 246, 252);
  --vs-g-text-secondary: #8b949e;
  --vs-g-text-muted: #6e7681;
  --vs-g-header-bg: rgba(255, 255, 255, 0.02);
  --vs-g-header-border: rgba(255, 255, 255, 0.06);
  --vs-g-section-bg: rgba(0, 0, 0, 0.22);
  --vs-g-section-border: rgba(255, 255, 255, 0.05);
  --vs-g-section-hover: rgba(255, 255, 255, 0.06);
  --vs-g-row-border: rgba(255, 255, 255, 0.04);
  --vs-g-row-hover: rgba(88, 166, 255, 0.12);
  --vs-g-nested-bg: rgba(0, 0, 0, 0.15);
  --vs-g-nested-border: rgba(110, 118, 129, 0.25);
  --vs-g-topbar-bg: rgba(21, 27, 35, 0.92);
  --vs-g-topbar-border: rgba(255, 255, 255, 0.15);
  --vs-g-topbar-text: #c9d1d9;
  --vs-g-filter-active-bg: rgba(255, 255, 255, 0.1);
  --vs-g-filter-active-text: #ffffff;
  --vs-g-back-btn-hover: #21262d;
  --vs-g-key: #79c0ff;
  --vs-g-str: #7ee787;
  --vs-g-num: #ffa657;
  --vs-g-bool: #58a6ff;
  --vs-g-null: #d2a8ff;
  --vs-g-badge-bg: rgba(88, 166, 255, 0.15);
  --vs-g-badge-text: #79c0ff;
  --vs-g-badge-border: rgba(88, 166, 255, 0.3);
  --vs-g-path: #58a6ff;
  --vs-g-path-hl: #79c0ff;
  --vs-g-port-border: rgba(255, 255, 255, 0.3);
  --vs-g-port-bg: rgb(21, 27, 35);
  --vs-g-indep-border: rgba(255, 255, 255, 0.15);
  --vs-g-modal-bg: #151b23;
  --vs-g-modal-header-bg: #161b22;
  --vs-g-modal-border: rgba(255, 255, 255, 0.12);
  --vs-g-modal-title: #f0f6fc;
}

/* Explicit Light theme tokens */
.vs-theme-light #${OVERLAY_ID},
#${OVERLAY_ID}.vs-theme-light {
  --vs-g-bg: #f8fafc;
  --vs-g-dot: rgba(0, 0, 0, 0.09);
  --vs-g-card-bg: #ffffff;
  --vs-g-card-border: rgba(0, 0, 0, 0.12);
  --vs-g-card-border-hover: rgba(0, 0, 0, 0.28);
  --vs-g-card-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  --vs-g-text-primary: #1f2328;
  --vs-g-text-secondary: #656d76;
  --vs-g-text-muted: #8c959f;
  --vs-g-header-bg: rgba(0, 0, 0, 0.02);
  --vs-g-header-border: rgba(0, 0, 0, 0.08);
  --vs-g-section-bg: rgba(0, 0, 0, 0.03);
  --vs-g-section-border: rgba(0, 0, 0, 0.06);
  --vs-g-section-hover: rgba(0, 0, 0, 0.05);
  --vs-g-row-border: rgba(0, 0, 0, 0.05);
  --vs-g-row-hover: rgba(9, 105, 218, 0.05);
  --vs-g-nested-bg: rgba(0, 0, 0, 0.025);
  --vs-g-nested-border: rgba(0, 0, 0, 0.14);
  --vs-g-topbar-bg: rgba(255, 255, 255, 0.95);
  --vs-g-topbar-border: rgba(0, 0, 0, 0.14);
  --vs-g-topbar-text: #1f2328;
  --vs-g-filter-active-bg: rgba(0, 0, 0, 0.08);
  --vs-g-filter-active-text: #1f2328;
  --vs-g-back-btn-hover: #f3f4f6;
  --vs-g-key: #0550ae;
  --vs-g-str: #116329;
  --vs-g-num: #cf222e;
  --vs-g-bool: #953800;
  --vs-g-null: #8250df;
  --vs-g-badge-bg: rgba(9, 105, 218, 0.08);
  --vs-g-badge-text: #0969da;
  --vs-g-badge-border: rgba(9, 105, 218, 0.2);
  --vs-g-path: #0969da;
  --vs-g-path-hl: #0550ae;
  --vs-g-port-border: rgba(0, 0, 0, 0.3);
  --vs-g-port-bg: #ffffff;
  --vs-g-indep-border: rgba(0, 0, 0, 0.18);
  --vs-g-modal-bg: #ffffff;
  --vs-g-modal-header-bg: #f6f8fa;
  --vs-g-modal-border: rgba(0, 0, 0, 0.12);
  --vs-g-modal-title: #1f2328;
}

#${OVERLAY_ID} {
  position: absolute;
  inset: 0;
  z-index: 200 !important;
  background-color: var(--vs-g-bg, #010409);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: Inter, system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
  color: var(--vs-g-text-primary, rgb(240, 246, 252));
}

/* Ensure step edit sliders and drawers sit above the graph canvas */
#flow-page-box .customSliderParent,
#flow-page-box .custom_slider,
#flow-page-box .sliderChild,
#flow-page-box .pointer-events-auto.absolute.right-0,
#flow-page-box .pointer-events-auto.absolute.inset-y-0.right-0,
#flow-page-box .MuiDrawer-root {
  z-index: 1200 !important;
}

/* Ensure the logs history drawer / popper and native logs chip sit above the graph canvas */
body.vs-graph-active [data-testid="workflow-navbar-logs-time-chip-container"],
body.vs-graph-active #logs-data-time-chip-anchor,
body.vs-graph-active [data-testid="logs-data-time-chip"],
body.vs-graph-active .MuiPopper-root:has(input[placeholder*="search" i]),
body.vs-graph-active .MuiPopper-root:has(input[placeholder*="history" i]),
body.vs-graph-active .MuiPopper-root:has([data-testid="logs-list-container"]),
body.vs-graph-active .MuiPopper-root:has([data-testid="logs-slider-card"]),
body.vs-graph-active .MuiPopper-root.z-\[50\] {
  z-index: 260 !important;
}

/* viaSocket dot grid canvas background */
.vs-graph-canvas-bg {
  position: absolute;
  inset: 0;
  background-color: var(--vs-g-bg, #010409);
  background-image: radial-gradient(var(--vs-g-dot, rgba(213, 217, 220, 0.24)) 1px, transparent 1px);
  background-size: 22px 22px;
  pointer-events: none;
}

/* Floating top bar */
.vs-graph-top-bar {
  position: absolute;
  top: 12px;
  left: 16px;
  right: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
  z-index: 25;
}

.vs-graph-top-left,
.vs-graph-top-right {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.vs-graph-top-center {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Run chip */
.vs-graph-run-chip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--vs-g-topbar-border, rgba(213, 217, 220, 0.24));
  background: var(--vs-g-topbar-bg, rgba(21, 27, 35, 0.92));
  backdrop-filter: blur(8px);
  font-size: 12px;
  color: var(--vs-g-text-secondary, #8b949e);
  box-shadow: var(--vs-g-card-shadow, 0 1px 3px rgba(0, 0, 0, 0.3));
  user-select: none;
}

.vs-graph-run-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: #10b981;
}

/* Filter buttons pill */
.vs-graph-filter-group {
  display: flex;
  align-items: center;
  border-radius: 8px;
  border: 1px solid var(--vs-g-topbar-border, rgba(213, 217, 220, 0.24));
  background: var(--vs-g-topbar-bg, rgba(21, 27, 35, 0.92));
  backdrop-filter: blur(8px);
  padding: 2px;
  box-shadow: var(--vs-g-card-shadow, 0 1px 3px rgba(0, 0, 0, 0.3));
  user-select: none;
}

.vs-graph-filter-btn,
.vs-graph-mode-btn {
  background: transparent;
  border: none;
  color: var(--vs-g-text-secondary, #8b949e);
  font-size: 12px;
  font-weight: 500;
  padding: 5px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  font-family: inherit;
}

.vs-graph-filter-btn:hover,
.vs-graph-mode-btn:hover {
  color: var(--vs-g-text-primary, #f0f6fc);
}

.vs-graph-filter-btn.active,
.vs-graph-mode-btn.active {
  background: var(--vs-g-filter-active-bg, rgba(255, 255, 255, 0.1));
  color: var(--vs-g-filter-active-text, #ffffff);
  font-weight: 600;
}

.vs-graph-mode-btn[data-mode="log"].active {
  background: rgba(59, 130, 246, 0.22);
  color: #60a5fa;
}

.vs-graph-mode-btn[data-mode="debug"].active {
  background: rgba(129, 140, 248, 0.25);
  color: #a5b4fc;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-mode-btn[data-mode="log"].active {
  background: rgba(37, 99, 235, 0.12);
  color: #1d4ed8;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-mode-btn[data-mode="debug"].active {
  background: rgba(79, 70, 229, 0.14);
  color: #4338ca;
}


/* Floating bottom zoom & notes controls */
.vs-graph-bottom-controls {
  position: absolute;
  bottom: 16px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 210;
  pointer-events: auto;
  display: flex !important;
  align-items: center;
  justify-content: center;
}

.vs-graph-bottom-controls .MuiButtonGroup-root {
  background-color: var(--vs-g-topbar-bg, rgba(21, 27, 35, 0.92)) !important;
  border: 1px solid var(--vs-g-topbar-border, rgba(255, 255, 255, 0.15)) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.3) !important;
  backdrop-filter: blur(8px) !important;
  border-radius: 9999px !important;
  display: inline-flex !important;
  align-items: center !important;
  padding: 2px 4px !important;
}

.vs-graph-bottom-controls button {
  color: var(--vs-g-text-secondary, #8b949e) !important;
  padding: 6px 10px !important;
  min-width: 36px !important;
  height: 36px !important;
  border-radius: 9999px !important;
  transition: all 0.15s ease !important;
  border: none !important;
  background: transparent !important;
  cursor: pointer !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.vs-graph-bottom-controls button:hover {
  color: var(--vs-g-text-primary, #ffffff) !important;
  background-color: var(--vs-g-section-hover, rgba(255, 255, 255, 0.08)) !important;
}

.vs-graph-bottom-controls .MuiDivider-root {
  border-color: var(--vs-g-topbar-border, rgba(255, 255, 255, 0.12)) !important;
  height: 20px !important;
  margin: 0 4px !important;
}

.vs-graph-bottom-controls .vs-graph-zoom-level {
  color: var(--vs-g-text-primary, #ffffff);
  font-family: Inter, system-ui, -apple-system, sans-serif;
  font-size: 13px;
  font-weight: 500;
  padding: 0 8px;
  min-width: 46px;
  text-align: center;
  user-select: none;
  margin: 0 !important;
}

/* Hide native flow controls in graph mode so there are no duplicate/conflicting bars */
body.vs-graph-active [data-testid="flow-controls-container"] {
  display: none !important;
}

/* Ensure flow document / comment component is above graph overlay */
body.vs-graph-active .comment-component,
body.vs-graph-active [class*="comment-component"] {
  z-index: 1200 !important;
}

/* Hide flow canvas help card when in graph view so it does not overlap Back to Flow */
body.vs-graph-active [data-testid="build-flow-card"] {
  display: none !important;
}

/* Viewport and transform layer */
.vs-graph-viewport {
  flex: 1;
  position: relative;
  overflow: hidden;
  cursor: grab;
  user-select: none;
}

.vs-graph-viewport.is-panning {
  cursor: grabbing;
}

.vs-graph-transform-layer {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  /* Avoid will-change: transform so huge 200+ node graphs don't exceed Chromium's GPU layer tile budget */
}

#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-path-hitarea,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-path-hitarea {
  display: none;
}

#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-svg {
  shape-rendering: optimizeSpeed;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-if-group {
  transition: none;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-if-group.vs-if-group-hovered {
  box-shadow: none;
}

#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-card,
#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-if-group,
#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-path,
#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-rhombus-poly {
  transition: none !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-if-group {
  transition: none;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-if-group.vs-if-group-hovered {
  box-shadow: none;
}

#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-card,
#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-if-group {
  box-shadow: none !important;
}

#vs-dependency-graph-overlay.vs-is-zooming .vs-graph-path {
  filter: none !important;
  animation: none !important;
}

/* Large flows (60+ steps): prevent GPU compositor OOM / black-box flicker when hovering 200+ cards & giant SVG paths */
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-card,
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-if-group,
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-path,
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-rhombus-poly {
  transition: none !important;
}

#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-path,
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-rhombus-poly,
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-card {
  filter: none !important;
}

#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-path.highlighted,
#vs-dependency-graph-overlay.vs-graph-large-flow .vs-graph-path.locked {
  stroke-width: 3.5px !important;
  opacity: 1 !important;
}

/* SVG Connection Lines */
.vs-graph-svg {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
  pointer-events: none;
  z-index: 2;
}

.vs-graph-path-hitarea {
  fill: none;
  stroke: transparent;
  stroke-width: 14px;
  stroke-linecap: round;
  pointer-events: stroke;
  cursor: pointer;
}

.vs-graph-path {
  fill: none;
  stroke: var(--vs-g-path, #58a6ff);
  stroke-width: 2px;
  stroke-linecap: round;
  pointer-events: stroke;
  cursor: pointer;
  transition: stroke 0.15s ease, stroke-width 0.15s ease, opacity 0.2s ease, filter 0.15s ease;
  opacity: 0.85;
}

/* Dim non-active paths when one path is hovered or locked */
.vs-graph-svg.has-active-connection .vs-graph-path:not(.highlighted):not(.locked),
#vs-dependency-graph-overlay .vs-graph-svg.has-active-connection .vs-graph-path.not-run:not(.highlighted):not(.locked),
#vs-dependency-graph-overlay .vs-graph-svg.has-active-connection .vs-graph-path.absent-value:not(.highlighted):not(.locked) {
  opacity: 0.12 !important;
  stroke: #64748b !important;
  stroke-width: 1.5px !important;
  filter: none !important;
}

.vs-graph-path:hover,
.vs-graph-path.highlighted,
.vs-graph-path.locked {
  stroke: #38bdf8 !important;
  stroke-width: 3.5px !important;
  opacity: 1 !important;
  filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.85)) !important;
  cursor: pointer;
}

.vs-graph-path.highlighted-input,
.vs-graph-path.locked-input {
  stroke: #34d399 !important;
  stroke-width: 3.5px !important;
  opacity: 1 !important;
  filter: drop-shadow(0 0 8px rgba(52, 211, 153, 0.85)) !important;
}

.vs-graph-path.highlighted-output,
.vs-graph-path.locked-output {
  stroke: #38bdf8 !important;
  stroke-width: 3.5px !important;
  opacity: 1 !important;
  filter: drop-shadow(0 0 8px rgba(56, 189, 248, 0.85)) !important;
}

.vs-theme-light .vs-graph-path:hover,
.vs-theme-light .vs-graph-path.highlighted,
.vs-theme-light .vs-graph-path.locked,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path:hover,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.highlighted,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.locked {
  stroke: #0284c7 !important;
  filter: drop-shadow(0 0 6px rgba(2, 132, 199, 0.75)) !important;
}

.vs-theme-light .vs-graph-path.highlighted-input,
.vs-theme-light .vs-graph-path.locked-input,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.highlighted-input,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.locked-input {
  stroke: #059669 !important;
  filter: drop-shadow(0 0 6px rgba(5, 150, 105, 0.7)) !important;
}

.vs-theme-light .vs-graph-path.highlighted-output,
.vs-theme-light .vs-graph-path.locked-output,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.highlighted-output,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.locked-output {
  stroke: #0284c7 !important;
  filter: drop-shadow(0 0 6px rgba(2, 132, 199, 0.75)) !important;
}

.vs-graph-path.pulse-anim {
  stroke-dasharray: 6, 4;
  animation: vs-flow-dash 1.2s linear infinite;
}

.vs-graph-path.locked {
  stroke-dasharray: 8, 4 !important;
  animation: vs-flow-dash 1s linear infinite !important;
}

.vs-graph-path.sequential {
  stroke: var(--vs-g-path, #58a6ff);
  stroke-width: 1.8px;
  stroke-dasharray: 6, 4;
  opacity: 0.65;
}

.vs-graph-path.sequential:hover,
.vs-graph-path.sequential.highlighted,
.vs-graph-path.sequential.locked {
  stroke: #38bdf8 !important;
  stroke-width: 3px !important;
  opacity: 1 !important;
  stroke-dasharray: 8, 4;
}

.vs-theme-light .vs-graph-path.sequential:hover,
.vs-theme-light .vs-graph-path.sequential.highlighted,
.vs-theme-light .vs-graph-path.sequential.locked,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.sequential:hover,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.sequential.highlighted,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.sequential.locked {
  stroke: #0284c7 !important;
}

.vs-graph-path.if-branch {
  stroke: #f59e0b;
  stroke-width: 2px;
  stroke-dasharray: 5, 4;
  opacity: 0.8;
}

.vs-graph-path.break-flow {
  stroke: #f87171;
  stroke-width: 2px;
  stroke-dasharray: 4, 4;
  opacity: 0.85;
}

/* Not-run / unexecuted connections */
.vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #cbd5e1 !important;
  stroke-dasharray: 6, 4 !important;
  stroke-width: 2px !important;
  opacity: 0.55 !important;
  transition: opacity 0.2s ease, stroke 0.15s ease;
}

.vs-theme-light .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #94a3b8 !important;
  opacity: 0.55 !important;
}

@media (prefers-color-scheme: dark) {
  .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
  #vs-dependency-graph-overlay .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
    stroke: #cbd5e1 !important;
    opacity: 0.55 !important;
  }
}

.vs-theme-dark .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
html.dark .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
body.dark .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
html[data-theme="dark"] .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
body[data-theme="dark"] .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output),
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-path.not-run:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #cbd5e1 !important;
  opacity: 0.55 !important;
}

.vs-graph-path.not-run:hover:not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output),
.vs-graph-path.not-run.highlighted:not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output),
.vs-graph-path.not-run.locked:not(.locked-input):not(.locked-output) {
  stroke: #f1f5f9 !important;
  stroke-width: 3px !important;
  opacity: 0.95 !important;
  stroke-dasharray: 8, 4 !important;
  filter: drop-shadow(0 0 6px rgba(241, 245, 249, 0.75)) !important;
}

.vs-theme-light .vs-graph-path.not-run:hover:not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output),
.vs-theme-light .vs-graph-path.not-run.highlighted:not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output),
.vs-theme-light .vs-graph-path.not-run.locked:not(.locked-input):not(.locked-output),
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.not-run:hover:not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output),
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.not-run.highlighted:not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output),
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.not-run.locked:not(.locked-input):not(.locked-output) {
  stroke: #64748b !important;
  filter: drop-shadow(0 0 6px rgba(100, 116, 139, 0.6)) !important;
}

@keyframes vs-flow-dash {
  from { stroke-dashoffset: 20; }
  to { stroke-dashoffset: 0; }
}

/* Nodes layer */
.vs-graph-nodes-layer {
  position: relative;
  z-index: 3;
}

/* Native viaSocket Card Style (JSON Crack-inspired property tables) */
.vs-graph-card {
  position: absolute;
  z-index: 5;
  width: 360px;
  background-color: var(--vs-g-card-bg, rgb(21, 27, 35));
  border: 1.5px solid var(--vs-g-card-border, rgba(255, 255, 255, 0.1));
  border-radius: 8px;
  box-shadow: var(--vs-g-card-shadow, 0 4px 14px rgba(0, 0, 0, 0.45));
  color: var(--vs-g-text-primary, rgb(240, 246, 252));
  display: flex;
  flex-direction: column;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
  user-select: none;
  overflow: visible;
}

.vs-graph-card:hover {
  border-color: var(--vs-g-card-border-hover, rgba(255, 255, 255, 0.24));
  box-shadow: var(--vs-g-card-shadow, 0 6px 18px rgba(0, 0, 0, 0.55));
  z-index: 7;
}

.vs-graph-card.selected {
  border-color: var(--vs-g-path, #58a6ff);
  box-shadow: 0 0 0 2px rgba(88, 166, 255, 0.25);
  z-index: 8;
}

/* Special Trigger Card Styling */
.vs-graph-card.vs-graph-card-trigger {
  border: 2px solid #6366f1 !important;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.16), 0 8px 24px rgba(99, 102, 241, 0.22) !important;
}

.vs-graph-card.vs-graph-card-trigger .vs-graph-card-header {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.22), rgba(59, 130, 246, 0.1)) !important;
  border-bottom: 1px solid rgba(99, 102, 241, 0.32) !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card.vs-graph-card-trigger {
  border: 2px solid #4f46e5 !important;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14), 0 8px 22px rgba(79, 70, 229, 0.16) !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card.vs-graph-card-trigger .vs-graph-card-header {
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.14), rgba(59, 130, 246, 0.07)) !important;
  border-bottom: 1px solid rgba(79, 70, 229, 0.25) !important;
}

.vs-graph-trigger-badge {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 2px 7px;
  border-radius: 999px;
  background: linear-gradient(135deg, #6366f1, #3b82f6);
  color: #ffffff;
  flex-shrink: 0;
  box-shadow: 0 2px 6px rgba(99, 102, 241, 0.35);
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card.vs-graph-card-trigger {
  border: 3px solid #6366f1 !important;
  box-shadow: 0 0 0 6px rgba(99, 102, 241, 0.28), 0 8px 24px rgba(99, 102, 241, 0.35) !important;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(59, 130, 246, 0.12)) !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card.vs-graph-card-trigger .vs-graph-card-header {
  border-bottom: none !important;
  background: transparent !important;
}

/* Rhombus (Diamond) for If / Multipath If conditions */
.vs-graph-card-rhombus {
  width: 224px !important;
  height: 224px !important;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  display: flex !important;
  align-items: center;
  justify-content: center;
}

.vs-graph-card-rhombus:hover {
  border: none !important;
  box-shadow: none !important;
}

.vs-graph-rhombus-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: visible;
}

.vs-graph-rhombus-poly {
  fill: var(--vs-g-card-bg, rgb(21, 27, 35));
  stroke: rgba(245, 158, 11, 0.65);
  stroke-width: 2px;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.35));
  transition: stroke 0.15s ease, filter 0.15s ease;
}

.vs-graph-card-rhombus:hover .vs-graph-rhombus-poly {
  stroke: rgba(245, 158, 11, 0.95);
  filter: drop-shadow(0 6px 16px rgba(245, 158, 11, 0.2));
}

.vs-graph-card-rhombus.card-connected-highlight {
  border-color: transparent !important;
  box-shadow: none !important;
}

.vs-graph-card-rhombus.card-connected-highlight .vs-graph-rhombus-poly {
  stroke: #38bdf8 !important;
  stroke-width: 2.5px !important;
  filter: drop-shadow(0 0 12px rgba(56, 189, 248, 0.38)) !important;
}

.vs-graph-rhombus-inner {
  position: relative;
  z-index: 2;
  width: 146px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
  padding: 6px;
}

.vs-graph-rhombus-badge {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(245, 158, 11, 0.15);
  color: #fbbf24;
  border: 1px solid rgba(245, 158, 11, 0.35);
}

.vs-theme-light .vs-graph-rhombus-badge,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-rhombus-badge {
  background: rgba(245, 158, 11, 0.12);
  color: #b45309;
  border-color: rgba(217, 119, 6, 0.35);
}

.vs-graph-rhombus-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--vs-g-text-primary, #f0f6fc);
  max-width: 138px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 0;
}

.vs-graph-rhombus-cond {
  font-size: 10.5px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--vs-g-text-secondary, #8b949e);
  max-width: 136px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: break-word;
  line-height: 1.3;
  margin: 0;
}

.vs-graph-rhombus-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
}

/* Circular Delay Node */
.vs-graph-card-circle {
  width: 164px !important;
  height: 164px !important;
  border-radius: 50% !important;
  border: 2px solid rgba(139, 92, 246, 0.65) !important;
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 14px;
  gap: 5px;
}

.vs-graph-card-circle:hover {
  border-color: rgba(139, 92, 246, 0.95) !important;
  box-shadow: 0 6px 20px rgba(139, 92, 246, 0.22) !important;
}

.vs-graph-circle-badge {
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(139, 92, 246, 0.16);
  color: #c4b5fd;
  border: 1px solid rgba(139, 92, 246, 0.35);
}

.vs-theme-light .vs-graph-circle-badge,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-circle-badge {
  background: rgba(139, 92, 246, 0.1);
  color: #6d28d9;
  border-color: rgba(109, 40, 217, 0.3);
}

.vs-graph-circle-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--vs-g-text-primary, #f0f6fc);
  max-width: 126px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin: 0;
}

.vs-graph-circle-sub {
  font-size: 10px;
  color: var(--vs-g-text-secondary, #8b949e);
  margin: 0;
}

/* Break Node Denotation (Circular & Bright Red) */
.vs-graph-card-break {
  width: 148px !important;
  height: 148px !important;
  min-width: 148px !important;
  max-width: 148px !important;
  border-radius: 50% !important;
  border: 2.5px solid #ef4444 !important;
  background: radial-gradient(circle at 35% 30%, rgba(239, 68, 68, 0.28), rgba(185, 28, 28, 0.16)) !important;
  box-shadow: 0 0 24px rgba(239, 68, 68, 0.38), 0 4px 16px rgba(239, 68, 68, 0.22) !important;
  display: flex !important;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 12px !important;
  gap: 3px;
}

.vs-theme-light .vs-graph-card-break,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card-break {
  background: radial-gradient(circle at 35% 30%, #fee2e2, #fecaca) !important;
  border-color: #dc2626 !important;
  box-shadow: 0 0 22px rgba(220, 38, 38, 0.32), 0 4px 14px rgba(220, 38, 38, 0.2) !important;
}

.vs-graph-card-break.vs-graph-card-not-run {
  border: 1.5px dashed #94a3b8 !important;
  background: #f1f5f9 !important;
  box-shadow: none !important;
}

.vs-theme-dark .vs-graph-card-break.vs-graph-card-not-run,
html.dark .vs-graph-card-break.vs-graph-card-not-run,
body.dark .vs-graph-card-break.vs-graph-card-not-run,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card-break.vs-graph-card-not-run {
  border-color: rgba(148, 163, 184, 0.35) !important;
  background: #161b22 !important;
  box-shadow: none !important;
}

.vs-graph-card-break .vs-graph-circle-title {
  max-width: 112px;
  color: #fecaca;
}

.vs-theme-light .vs-graph-card-break .vs-graph-circle-title,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card-break .vs-graph-circle-title {
  color: #7f1d1d;
}

.vs-graph-card-break.vs-graph-card-not-run .vs-graph-circle-title {
  color: var(--vs-g-text-primary, #64748b);
}

.vs-graph-break-badge {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 2px 7px;
  border-radius: 999px;
  background: #ef4444;
  color: #ffffff;
  border: 1px solid #f87171;
}

.vs-theme-light .vs-graph-break-badge,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-break-badge {
  background: #dc2626;
  color: #ffffff;
  border-color: #b91c1c;
}

.vs-graph-card-break.vs-graph-card-not-run .vs-graph-break-badge {
  background: rgba(148, 163, 184, 0.2);
  color: #64748b;
  border-color: rgba(148, 163, 184, 0.35);
}

.vs-graph-sample-badge {
  font-size: 9.5px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(56, 189, 248, 0.14);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.3);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.vs-theme-light .vs-graph-sample-badge,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-sample-badge {
  color: #0284c7;
  background: rgba(2, 132, 199, 0.1);
  border-color: rgba(2, 132, 199, 0.25);
}

/* Header */
.vs-graph-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  background: var(--vs-g-header-bg, rgba(255, 255, 255, 0.02));
  border-bottom: 1px solid var(--vs-g-header-border, rgba(255, 255, 255, 0.06));
  border-top-left-radius: 7px;
  border-top-right-radius: 7px;
}

.vs-graph-card-avatar {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  padding: 2px;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.1);
  box-sizing: border-box;
}

.vs-graph-card-avatar img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.vs-graph-card-title-box {
  flex: 1;
  min-width: 0;
}

.vs-graph-card-title-row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.vs-graph-card-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--vs-g-text-primary, rgb(240, 246, 252));
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  min-width: 0;
}

.vs-graph-status-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
  padding: 2.5px 7px;
  border-radius: 12px;
  white-space: nowrap;
  letter-spacing: 0.01em;
  user-select: none;
  flex-shrink: 0;
}

/* Light Theme Chips */
.vs-theme-light .vs-graph-status-chip.newly_added,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.newly_added {
  background: rgba(46, 125, 50, 0.12);
  color: rgb(27, 94, 32);
  border: 1px solid rgba(46, 125, 50, 0.28);
}

.vs-theme-light .vs-graph-status-chip.modified,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.modified {
  background: rgba(2, 136, 209, 0.12);
  color: rgb(2, 119, 189);
  border: 1px solid rgba(2, 136, 209, 0.28);
}

.vs-theme-light .vs-graph-status-chip.deleted,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.deleted {
  background: rgba(211, 47, 47, 0.12);
  color: rgb(198, 40, 40);
  border: 1px solid rgba(211, 47, 47, 0.28);
}

.vs-theme-light .vs-graph-status-chip.paused,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.paused {
  background: rgba(249, 115, 22, 0.16) !important;
  color: #c2410c !important;
  border: 1.5px solid #f97316 !important;
  font-weight: 700 !important;
  opacity: 1 !important;
}

.vs-theme-light .vs-graph-status-chip.unsaved,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.unsaved {
  background: rgba(237, 108, 2, 0.12);
  color: rgb(230, 81, 0);
  border: 1px solid rgba(237, 108, 2, 0.28);
}

/* Dark Theme Chips */
.vs-theme-dark .vs-graph-status-chip.newly_added,
html.dark .vs-graph-status-chip.newly_added,
body.dark .vs-graph-status-chip.newly_added,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.newly_added {
  background: rgba(46, 125, 50, 0.22);
  color: #4ade80;
  border: 1px solid rgba(74, 222, 128, 0.35);
}

.vs-theme-dark .vs-graph-status-chip.modified,
html.dark .vs-graph-status-chip.modified,
body.dark .vs-graph-status-chip.modified,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.modified {
  background: rgba(2, 136, 209, 0.22);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.35);
}

.vs-theme-dark .vs-graph-status-chip.deleted,
html.dark .vs-graph-status-chip.deleted,
body.dark .vs-graph-status-chip.deleted,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.deleted {
  background: rgba(211, 47, 47, 0.22);
  color: #f87171;
  border: 1px solid rgba(248, 113, 113, 0.35);
}

.vs-theme-dark .vs-graph-status-chip.paused,
html.dark .vs-graph-status-chip.paused,
body.dark .vs-graph-status-chip.paused,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.paused {
  background: rgba(249, 115, 22, 0.24) !important;
  color: #fdba74 !important;
  border: 1.5px solid #fb923c !important;
  font-weight: 700 !important;
  opacity: 1 !important;
  box-shadow: 0 0 8px rgba(249, 115, 22, 0.35);
}

.vs-theme-dark .vs-graph-status-chip.unsaved,
html.dark .vs-graph-status-chip.unsaved,
body.dark .vs-graph-status-chip.unsaved,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.unsaved {
  background: rgba(237, 108, 2, 0.22);
  color: #fb923c;
  border: 1px solid rgba(251, 146, 60, 0.35);
}

/* Card Body Status Styling - Light Mode */
.vs-theme-light .vs-graph-card[data-status="newly_added"],
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card[data-status="newly_added"] {
  background-color: #f4fbf5;
  border-color: rgba(46, 125, 50, 0.35);
}

.vs-theme-light .vs-graph-card[data-status="modified"],
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card[data-status="modified"] {
  background-color: #f0f7ff;
  border-color: rgba(2, 136, 209, 0.35);
}

.vs-theme-light .vs-graph-card[data-status="deleted"],
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card[data-status="deleted"] {
  background-color: #fff5f5;
  border-color: rgba(211, 47, 47, 0.35);
}

.vs-theme-light .vs-graph-card[data-status="paused"],
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card[data-status="paused"] {
  background-color: #fff7ed !important;
  border: 2px solid #f97316 !important;
  box-shadow: 0 0 0 1px rgba(249, 115, 22, 0.24), 0 6px 18px rgba(249, 115, 22, 0.14) !important;
  opacity: 1 !important;
  filter: none !important;
}

.vs-theme-light .vs-graph-card[data-status="unsaved"],
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card[data-status="unsaved"] {
  background-color: #fffbf2;
  border-color: rgba(237, 108, 2, 0.35);
}

/* Active body is always white in light mode */
.vs-theme-light .vs-graph-card,
.vs-theme-light .vs-graph-card[data-status="active"],
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card[data-status="active"] {
  background-color: #ffffff;
}

/* Card Body Status Styling - Dark Mode */
.vs-theme-dark .vs-graph-card[data-status="newly_added"],
html.dark .vs-graph-card[data-status="newly_added"],
body.dark .vs-graph-card[data-status="newly_added"],
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card[data-status="newly_added"] {
  background-color: rgba(46, 125, 50, 0.08);
  border-color: rgba(74, 222, 128, 0.35);
}

.vs-theme-dark .vs-graph-card[data-status="modified"],
html.dark .vs-graph-card[data-status="modified"],
body.dark .vs-graph-card[data-status="modified"],
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card[data-status="modified"] {
  background-color: rgba(2, 136, 209, 0.08);
  border-color: rgba(56, 189, 248, 0.35);
}

.vs-theme-dark .vs-graph-card[data-status="deleted"],
html.dark .vs-graph-card[data-status="deleted"],
body.dark .vs-graph-card[data-status="deleted"],
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card[data-status="deleted"] {
  background-color: rgba(211, 47, 47, 0.08);
  border-color: rgba(248, 113, 113, 0.35);
}

.vs-theme-dark .vs-graph-card[data-status="paused"],
html.dark .vs-graph-card[data-status="paused"],
body.dark .vs-graph-card[data-status="paused"],
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card[data-status="paused"] {
  background-color: rgba(249, 115, 22, 0.12) !important;
  border: 2px solid #fb923c !important;
  box-shadow: 0 0 0 1px rgba(249, 115, 22, 0.28), 0 0 18px rgba(249, 115, 22, 0.22) !important;
  opacity: 1 !important;
  filter: none !important;
}

.vs-theme-dark .vs-graph-card[data-status="unsaved"],
html.dark .vs-graph-card[data-status="unsaved"],
body.dark .vs-graph-card[data-status="unsaved"],
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card[data-status="unsaved"] {
  background-color: rgba(237, 108, 2, 0.08);
  border-color: rgba(251, 146, 60, 0.35);
}

.vs-theme-dark .vs-graph-card,
.vs-theme-dark .vs-graph-card[data-status="active"],
html.dark .vs-graph-card,
html.dark .vs-graph-card[data-status="active"],
body.dark .vs-graph-card,
body.dark .vs-graph-card[data-status="active"],
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card[data-status="active"] {
  background-color: rgb(21, 27, 35);
}

/* Card Not-Run / Greyout Styling */
.vs-graph-status-chip.error {
  background: rgba(239, 68, 68, 0.16);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.45);
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.error {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
  border-color: rgba(220, 38, 38, 0.35);
}

.vs-graph-card.vs-graph-card-error:not(.vs-graph-card-rhombus) {
  border: 2px solid #ef4444 !important;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.25), 0 8px 24px rgba(239, 68, 68, 0.22) !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card.vs-graph-card-error:not(.vs-graph-card-rhombus) {
  border: 2px solid #dc2626 !important;
  box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.2), 0 8px 20px rgba(220, 38, 38, 0.18) !important;
}

.vs-graph-card-rhombus.vs-graph-card-error .vs-graph-rhombus-poly {
  stroke: #ef4444 !important;
  stroke-width: 2.5px !important;
  filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.45)) !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card.vs-graph-card-error:not(.vs-graph-card-rhombus) {
  border-width: 3px !important;
  box-shadow: 0 0 0 5px rgba(239, 68, 68, 0.35) !important;
}

.vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) {
  border: 1px dashed #d1d5db !important;
  background-color: #f9fafb !important;
}

.vs-graph-card-not-run:not([data-status="paused"]) {
  opacity: 0.56 !important;
  filter: grayscale(1) !important;
  transition: opacity 0.2s ease, filter 0.2s ease, border-color 0.15s ease !important;
}

.vs-graph-card-rhombus.vs-graph-card-not-run {
  border: none !important;
  background-color: transparent !important;
}

.vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-poly {
  stroke: #94a3b8 !important;
  stroke-dasharray: 5 4 !important;
  fill: #f1f5f9 !important;
}

.vs-theme-dark .vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-poly,
html.dark .vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-poly,
body.dark .vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-poly,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-poly {
  stroke: rgba(148, 163, 184, 0.45) !important;
  fill: #161b22 !important;
}

.vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-badge {
  background: rgba(148, 163, 184, 0.16);
  color: #64748b;
  border-color: rgba(148, 163, 184, 0.35);
}

.vs-graph-card-rhombus.vs-if-res-true .vs-graph-rhombus-poly {
  stroke: #10b981;
  fill: rgba(16, 185, 129, 0.08);
  filter: drop-shadow(0 0 8px rgba(16, 185, 129, 0.28));
}

.vs-graph-card-rhombus.vs-if-res-false .vs-graph-rhombus-poly {
  stroke: #ef4444;
  fill: rgba(239, 68, 68, 0.08);
  filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.25));
}

.vs-graph-status-chip.if-true {
  background-color: rgba(16, 185, 129, 0.14);
  color: #059669;
  border: 1px solid rgba(16, 185, 129, 0.45);
  font-weight: 700;
}

.vs-graph-status-chip.if-false {
  background-color: rgba(239, 68, 68, 0.14);
  color: #dc2626;
  border: 1px solid rgba(239, 68, 68, 0.45);
  font-weight: 700;
}

.vs-theme-dark .vs-graph-status-chip.if-true,
html.dark .vs-graph-status-chip.if-true,
body.dark .vs-graph-status-chip.if-true,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.if-true {
  background-color: rgba(16, 185, 129, 0.2);
  color: #34d399;
  border-color: rgba(52, 211, 153, 0.45);
}

.vs-theme-dark .vs-graph-status-chip.if-false,
html.dark .vs-graph-status-chip.if-false,
body.dark .vs-graph-status-chip.if-false,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.if-false {
  background-color: rgba(239, 68, 68, 0.2);
  color: #f87171;
  border-color: rgba(248, 113, 113, 0.45);
}

.vs-graph-card-not-run:hover {
  opacity: 0.88 !important;
  filter: grayscale(0.2) !important;
}

.vs-theme-light .vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break),
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) {
  background-color: #f1f5f9 !important;
  border: 1px dashed #cbd5e1 !important;
}

.vs-theme-dark .vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break),
html.dark .vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break),
body.dark .vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break),
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card-not-run:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) {
  background-color: #161b22 !important;
  border: 1px dashed rgba(255, 255, 255, 0.18) !important;
  opacity: 0.55 !important;
}

.vs-graph-status-chip.error {
  background: rgba(239, 68, 68, 0.16);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.45);
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-status-chip.error {
  background: rgba(220, 38, 38, 0.1);
  color: #dc2626;
  border-color: rgba(220, 38, 38, 0.35);
}

.vs-graph-card.vs-graph-card-error:not(.vs-graph-card-rhombus) {
  border: 2px solid #ef4444 !important;
  box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.25), 0 8px 24px rgba(239, 68, 68, 0.22) !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card.vs-graph-card-error:not(.vs-graph-card-rhombus) {
  border: 2px solid #dc2626 !important;
  box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.2), 0 8px 20px rgba(220, 38, 38, 0.18) !important;
}

.vs-graph-card-rhombus.vs-graph-card-error .vs-graph-rhombus-poly {
  stroke: #ef4444 !important;
  stroke-width: 2.5px !important;
  filter: drop-shadow(0 0 10px rgba(239, 68, 68, 0.45)) !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card.vs-graph-card-error:not(.vs-graph-card-rhombus) {
  border-width: 3px !important;
  box-shadow: 0 0 0 5px rgba(239, 68, 68, 0.35) !important;
}

.vs-theme-dark .vs-graph-card-not-run:hover,
html.dark .vs-graph-card-not-run:hover,
body.dark .vs-graph-card-not-run:hover,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card-not-run:hover {
  opacity: 0.85 !important;
  filter: grayscale(0.2) !important;
}

.vs-graph-status-chip.not-run {
  background-color: #f1f5f9;
  color: #64748b;
  border: 1px solid #cbd5e1;
}

.vs-theme-dark .vs-graph-status-chip.not-run,
html.dark .vs-graph-status-chip.not-run,
body.dark .vs-graph-status-chip.not-run,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-status-chip.not-run {
  background-color: rgba(51, 65, 85, 0.4);
  color: #94a3b8;
  border: 1px solid rgba(148, 163, 184, 0.25);
}

/* Card Connected Highlight */
.vs-graph-card:not(.vs-graph-card-rhombus).card-connected-highlight {
  border-color: #38bdf8 !important;
  box-shadow: 0 0 0 2px #38bdf8, 0 8px 24px rgba(56, 189, 248, 0.28) !important;
  z-index: 10 !important;
  transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
}

.vs-graph-card:not(.vs-graph-card-rhombus).card-source-highlight {
  border-color: #34d399 !important;
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.85), 0 8px 22px rgba(52, 211, 153, 0.22) !important;
}

.vs-graph-card:not(.vs-graph-card-rhombus).card-step-hovered {
  border-color: #818cf8 !important;
  box-shadow: 0 0 0 2.5px #818cf8, 0 10px 28px rgba(129, 140, 248, 0.35) !important;
  z-index: 12 !important;
  transition: border-color 0.15s ease, box-shadow 0.15s ease !important;
}

.vs-graph-card-rhombus.selected,
.vs-graph-card-rhombus.card-connected-highlight,
.vs-graph-card-rhombus.card-source-highlight,
.vs-graph-card-rhombus.card-target-highlight,
.vs-graph-card-rhombus.card-step-hovered {
  border: none !important;
  border-color: transparent !important;
  box-shadow: none !important;
  z-index: 11 !important;
}

.vs-graph-card-rhombus.card-step-hovered {
  z-index: 12 !important;
}

.vs-graph-card-rhombus.selected .vs-graph-rhombus-poly,
.vs-graph-card-rhombus.card-connected-highlight .vs-graph-rhombus-poly {
  stroke: #38bdf8 !important;
  stroke-width: 2.5px !important;
  filter: drop-shadow(0 0 12px rgba(56, 189, 248, 0.45)) !important;
}

.vs-graph-card-rhombus.card-source-highlight .vs-graph-rhombus-poly {
  stroke: #34d399 !important;
  stroke-width: 2.5px !important;
  filter: drop-shadow(0 0 12px rgba(52, 211, 153, 0.45)) !important;
}

.vs-graph-card-rhombus.card-step-hovered .vs-graph-rhombus-poly {
  stroke: #818cf8 !important;
  stroke-width: 3px !important;
  filter: drop-shadow(0 0 14px rgba(129, 140, 248, 0.55)) !important;
}

.vs-theme-light .vs-graph-card:not(.vs-graph-card-rhombus).card-connected-highlight,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card:not(.vs-graph-card-rhombus).card-connected-highlight {
  border-color: #0284c7 !important;
  box-shadow: 0 0 0 2px #0284c7, 0 8px 20px rgba(2, 132, 199, 0.24) !important;
}

.vs-theme-light .vs-graph-card:not(.vs-graph-card-rhombus).card-source-highlight,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card:not(.vs-graph-card-rhombus).card-source-highlight {
  border-color: #059669 !important;
  box-shadow: 0 0 0 2px rgba(5, 150, 105, 0.8), 0 8px 20px rgba(5, 150, 105, 0.2) !important;
}

.vs-theme-light .vs-graph-card:not(.vs-graph-card-rhombus).card-step-hovered,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card:not(.vs-graph-card-rhombus).card-step-hovered {
  border-color: #4f46e5 !important;
  box-shadow: 0 0 0 2.5px #4f46e5, 0 10px 24px rgba(79, 70, 229, 0.25) !important;
}

.vs-theme-light .vs-graph-card-rhombus.card-connected-highlight .vs-graph-rhombus-poly,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card-rhombus.card-connected-highlight .vs-graph-rhombus-poly {
  stroke: #0284c7 !important;
  filter: drop-shadow(0 0 10px rgba(2, 132, 199, 0.35)) !important;
}

.vs-theme-light .vs-graph-card-rhombus.card-source-highlight .vs-graph-rhombus-poly,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card-rhombus.card-source-highlight .vs-graph-rhombus-poly {
  stroke: #059669 !important;
  filter: drop-shadow(0 0 10px rgba(5, 150, 105, 0.35)) !important;
}

.vs-theme-light .vs-graph-card-rhombus.card-step-hovered .vs-graph-rhombus-poly,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card-rhombus.card-step-hovered .vs-graph-rhombus-poly {
  stroke: #4f46e5 !important;
  filter: drop-shadow(0 0 12px rgba(79, 70, 229, 0.4)) !important;
}

/* Floating Lock Banner Pill */
.vs-graph-lock-pill {
  position: absolute;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 220;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: 9999px;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  font-size: 12px;
  font-weight: 500;
  background: rgba(13, 17, 23, 0.94);
  border: 1px solid rgba(56, 189, 248, 0.5);
  box-shadow: 0 4px 18px rgba(56, 189, 248, 0.25), 0 2px 8px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  color: #f0f6fc;
  pointer-events: auto;
  user-select: none;
  animation: vs-pill-pop 0.18s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.vs-theme-light .vs-graph-lock-pill,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-lock-pill {
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(2, 132, 199, 0.45);
  box-shadow: 0 4px 16px rgba(2, 132, 199, 0.2), 0 2px 6px rgba(0, 0, 0, 0.08);
  color: #1f2328;
}

@keyframes vs-pill-pop {
  from { opacity: 0; transform: translate(-50%, -8px) scale(0.95); }
  to { opacity: 1; transform: translate(-50%, 0) scale(1); }
}

.vs-graph-lock-pill .vs-lock-icon {
  font-size: 13px;
  color: #38bdf8;
}

.vs-theme-light .vs-graph-lock-pill .vs-lock-icon,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-lock-pill .vs-lock-icon {
  color: #0284c7;
}

.vs-graph-lock-pill .vs-lock-text {
  font-weight: 500;
}

.vs-graph-lock-pill .vs-lock-val {
  color: #38bdf8;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
}

.vs-theme-light .vs-graph-lock-pill .vs-lock-val,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-lock-pill .vs-lock-val {
  color: #0284c7;
}

.vs-graph-lock-pill .vs-lock-hint {
  margin-left: 6px;
  padding: 2px 7px;
  border-radius: 4px;
  font-size: 10px;
  background: rgba(56, 189, 248, 0.15);
  color: #7dd3fc;
  border: 1px solid rgba(56, 189, 248, 0.3);
  font-weight: 600;
}

.vs-theme-light .vs-graph-lock-pill .vs-lock-hint,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-lock-pill .vs-lock-hint {
  background: rgba(2, 132, 199, 0.1);
  color: #0284c7;
  border-color: rgba(2, 132, 199, 0.25);
}

.vs-graph-lock-pill .vs-lock-close {
  background: transparent;
  border: none;
  color: #8b949e;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transition: all 0.15s ease;
  margin-left: 4px;
}

.vs-graph-lock-pill .vs-lock-close:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #f87171;
}

/* Tooltip shortcut hint */
.vs-graph-tip-shortcut {
  display: block;
  margin-top: 4px;
  font-size: 10px;
  color: #38bdf8;
  opacity: 0.95;
  font-weight: 500;
}

.vs-theme-light .vs-graph-tip-shortcut,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-shortcut {
  color: #0284c7;
}

.vs-graph-card-url {
  font-size: 11px;
  color: var(--vs-g-text-secondary, #8b949e);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vs-graph-card-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.vs-graph-card-badge {
  font-size: 10px;
  font-weight: 500;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--vs-g-header-bg, rgba(255, 255, 255, 0.08));
  color: var(--vs-g-text-secondary, #8b949e);
}

.vs-graph-card-badge.indep {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.25);
}

.vs-graph-edit-btn,
.vs-graph-menu-btn {
  background: transparent;
  border: none;
  color: var(--vs-g-text-secondary, #8b949e);
  cursor: pointer;
  padding: 3px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 0.15s ease, background-color 0.15s ease;
}

.vs-graph-edit-btn:hover,
.vs-graph-menu-btn:hover {
  color: var(--vs-g-text-primary, #f0f6fc);
  background-color: var(--vs-g-section-hover, rgba(255, 255, 255, 0.08));
}

/* JSON Crack-style Structured Node Table */
.vs-graph-section {
  width: 100%;
}

.vs-graph-section.output-section {
  border-top: 1px solid var(--vs-g-section-border, rgba(255, 255, 255, 0.08));
}

.vs-graph-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 5px 10px;
  background: var(--vs-g-section-bg, rgba(0, 0, 0, 0.22));
  border-bottom: 1px solid var(--vs-g-section-border, rgba(255, 255, 255, 0.05));
  cursor: pointer;
  user-select: none;
  transition: background-color 0.12s ease;
}

.vs-graph-section-header:hover {
  background: var(--vs-g-section-hover, rgba(255, 255, 255, 0.06));
}

.vs-graph-section-header-left {
  display: flex;
  align-items: center;
  gap: 6px;
}

.vs-graph-section-chevron {
  font-size: 10px;
  color: var(--vs-g-text-secondary, #8b949e);
  line-height: 1;
  display: inline-block;
  transition: transform 0.15s ease, color 0.15s ease;
}

.vs-graph-section-header:hover .vs-graph-section-chevron {
  color: var(--vs-g-text-primary, #f0f6fc);
}

.vs-graph-section.collapsed .vs-graph-section-chevron {
  transform: rotate(-90deg);
}

.vs-graph-section.collapsed .vs-graph-section-header {
  border-bottom: none;
}

.vs-graph-section.collapsed .vs-graph-rows-list {
  display: none !important;
}

.vs-graph-section-tag {
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--vs-g-text-secondary, #8b949e);
  text-transform: uppercase;
  font-family: Inter, system-ui, sans-serif;
  transition: color 0.12s ease;
}

.vs-graph-section-header:hover .vs-graph-section-tag {
  color: var(--vs-g-text-primary, #c9d1d9);
}

.vs-graph-section-count {
  font-size: 10px;
  padding: 0 5px;
  border-radius: 10px;
  background: var(--vs-g-header-bg, rgba(255, 255, 255, 0.06));
  color: var(--vs-g-text-secondary, #8b949e);
  font-family: ui-monospace, monospace;
}

.vs-graph-rows-list {
  display: flex;
  flex-direction: column;
}

/* Individual Variable Row & Tree Item (JSON Crack style expandable hierarchy) */
.vs-graph-tree-item,
.vs-graph-nested-tree-item {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.vs-graph-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 11px;
  line-height: 1.4;
  border-bottom: 1px solid var(--vs-g-row-border, rgba(255, 255, 255, 0.04));
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
  user-select: text;
}

.vs-graph-row:last-child {
  border-bottom: none;
}

.vs-graph-row:hover,
.vs-graph-row.highlighted {
  background-color: var(--vs-g-row-hover, rgba(88, 166, 255, 0.12));
}

.vs-graph-row.highlighted-source {
  background-color: var(--vs-g-row-hover, rgba(88, 166, 255, 0.18));
}

/* Expand / Collapse Button matching JSON Crack */
.vs-graph-expand-btn {
  width: 14px;
  height: 14px;
  min-width: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--vs-g-header-bg, rgba(255, 255, 255, 0.06));
  border: 1px solid var(--vs-g-section-border, rgba(255, 255, 255, 0.12));
  border-radius: 3px;
  color: var(--vs-g-text-secondary, #8b949e);
  font-size: 11px;
  line-height: 1;
  font-family: ui-monospace, monospace;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
  margin-right: 2px;
  transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
  user-select: none;
  flex-shrink: 0;
}

.vs-graph-expand-btn:hover {
  background: var(--vs-g-badge-bg, rgba(88, 166, 255, 0.2));
  border-color: var(--vs-g-badge-border, rgba(88, 166, 255, 0.4));
  color: var(--vs-g-text-primary, #ffffff);
}

.vs-graph-expand-placeholder {
  width: 14px;
  min-width: 14px;
  height: 14px;
  margin-right: 2px;
  flex-shrink: 0;
}

/* Nested Container with JSON tree guide lines */
.vs-graph-nested-container {
  display: flex;
  flex-direction: column;
  margin-left: 14px;
  padding-left: 6px;
  border-left: 1.5px solid var(--vs-g-nested-border, rgba(110, 118, 129, 0.25));
  background: var(--vs-g-nested-bg, rgba(0, 0, 0, 0.15));
  border-radius: 0 0 4px 4px;
  transition: border-color 0.15s ease;
}

.vs-graph-nested-container:hover {
  border-left-color: var(--vs-g-path, rgba(88, 166, 255, 0.5));
}

.vs-graph-nested-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 3.5px 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 10.5px;
  line-height: 1.35;
  border-bottom: 1px solid var(--vs-g-row-border, rgba(255, 255, 255, 0.03));
  cursor: pointer;
  transition: background-color 0.12s ease;
  user-select: text;
}

.vs-graph-nested-row:last-child {
  border-bottom: none;
}

.vs-graph-nested-row:hover,
.vs-graph-nested-row.highlighted {
  background-color: var(--vs-g-row-hover, rgba(88, 166, 255, 0.1));
}

.vs-graph-nested-row.highlighted-source {
  background-color: var(--vs-g-row-hover, rgba(88, 166, 255, 0.16));
}

.vs-graph-card:not(.vs-graph-card-not-run) .vs-graph-row-key.vs-key-absent {
  color: #f87171 !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card:not(.vs-graph-card-not-run) .vs-graph-row-key.vs-key-absent {
  color: #dc2626 !important;
}

.vs-graph-path.absent-value:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #ef4444 !important;
  opacity: 0.9 !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.absent-value:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #dc2626 !important;
  opacity: 0.9 !important;
}

.vs-graph-row-key {
  color: var(--vs-g-key, #79c0ff);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 140px;
  flex-shrink: 0;
}

.vs-graph-nested-row .vs-graph-card:not(.vs-graph-card-not-run) .vs-graph-row-key.vs-key-absent {
  color: #f87171 !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-card:not(.vs-graph-card-not-run) .vs-graph-row-key.vs-key-absent {
  color: #dc2626 !important;
}

.vs-graph-path.absent-value:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #ef4444 !important;
  opacity: 0.9 !important;
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-path.absent-value:not(.highlighted):not(.highlighted-input):not(.highlighted-output):not(.locked):not(.locked-input):not(.locked-output) {
  stroke: #dc2626 !important;
  opacity: 0.9 !important;
}

.vs-graph-row-key {
  max-width: 120px;
  font-size: 10.5px;
}

.vs-row-index {
  color: var(--vs-g-path, #a5d6ff);
  font-weight: 500;
  opacity: 0.9;
}

.vs-graph-row-colon {
  color: var(--vs-g-text-muted, #6e7681);
  font-weight: 400;
  flex-shrink: 0;
}

.vs-graph-row-val {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: right;
  font-weight: 400;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}

.vs-graph-row-inspect-btn {
  opacity: 0;
  background: transparent;
  border: none;
  color: var(--vs-g-text-secondary, #8b949e);
  cursor: pointer;
  padding: 0 2px;
  font-size: 10px;
  line-height: 1;
  transition: opacity 0.12s ease, color 0.12s ease;
  margin-left: 4px;
  flex-shrink: 0;
}

.vs-graph-row:hover .vs-graph-row-inspect-btn,
.vs-graph-nested-row:hover .vs-graph-row-inspect-btn {
  opacity: 0.7;
}

.vs-graph-row-inspect-btn:hover {
  opacity: 1 !important;
  color: var(--vs-g-path, #58a6ff);
}

.vs-graph-show-more-row {
  padding: 4px 10px;
  font-size: 10px;
  color: var(--vs-g-path, #58a6ff);
  cursor: pointer;
  font-family: ui-monospace, monospace;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
  user-select: none;
  transition: color 0.12s ease, background-color 0.12s ease;
}

.vs-graph-show-more-row:hover {
  color: var(--vs-g-path-hl, #79c0ff);
  background-color: var(--vs-g-row-hover, rgba(88, 166, 255, 0.08));
}

/* Syntax highlighted value types (inspired by JSON Crack & GitHub dark) */
.vs-val-str {
  color: var(--vs-g-str, #7ee787);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vs-val-num {
  color: var(--vs-g-num, #ffa657);
  font-weight: 500;
}

.vs-val-bool {
  color: var(--vs-g-bool, #58a6ff);
  font-weight: 600;
}

.vs-val-null {
  color: var(--vs-g-null, #8b949e);
  font-style: italic;
}

.vs-val-swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  display: inline-block;
  border: 1px solid var(--vs-g-card-border, rgba(255, 255, 255, 0.2));
  flex-shrink: 0;
}

.vs-val-badge {
  display: inline-block;
  padding: 0 5px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 500;
  background: var(--vs-g-header-bg, rgba(110, 118, 129, 0.18));
  border: 1px solid var(--vs-g-section-border, rgba(255, 255, 255, 0.08));
  color: var(--vs-g-text-secondary, #c9d1d9);
}

.vs-val-badge.expandable {
  cursor: pointer;
  transition: background-color 0.12s ease, border-color 0.12s ease;
}

.vs-val-badge.expandable:hover {
  background-color: var(--vs-g-badge-bg, rgba(88, 166, 255, 0.2));
  border-color: var(--vs-g-badge-border, rgba(88, 166, 255, 0.4));
}

.vs-val-array {
  color: var(--vs-g-null, #d2a8ff);
  border-color: var(--vs-g-badge-border, rgba(210, 168, 255, 0.25));
  background: var(--vs-g-badge-bg, rgba(210, 168, 255, 0.08));
}

.vs-val-obj {
  color: var(--vs-g-key, #a5d6ff);
  border-color: var(--vs-g-badge-border, rgba(165, 214, 255, 0.25));
  background: var(--vs-g-badge-bg, rgba(165, 214, 255, 0.08));
}

/* Minimal port connection dots anchored directly on row */
.vs-graph-port-dot {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--vs-g-port-bg, #151b23);
  border: 1.5px solid var(--vs-g-path, #58a6ff);
  transition: all 0.15s ease;
  z-index: 5;
  top: 50%;
  transform: translateY(-50%);
}

.vs-graph-port-dot.not-run {
  border-color: #cbd5e1 !important;
  opacity: 0.7;
}

.vs-theme-light .vs-graph-port-dot.not-run {
  border-color: #94a3b8 !important;
  opacity: 0.7;
}

.vs-graph-port-dot.port-in {
  left: -5px;
}

.vs-graph-port-dot.port-out {
  right: -5px;
}

.vs-graph-port-dot:hover,
.vs-graph-port-dot.highlighted {
  background-color: var(--vs-g-path, #58a6ff);
  box-shadow: 0 0 8px var(--vs-g-path, #58a6ff);
  transform: translateY(-50%) scale(1.35);
}

/* Independent lane */
.vs-graph-independent-lane {
  position: absolute;
  border: 1px dashed var(--vs-g-indep-border, rgba(255, 255, 255, 0.14));
  background: var(--vs-g-header-bg, rgba(255, 255, 255, 0.015));
  border-radius: 10px;
  padding: 16px 20px;
  z-index: 1;
  pointer-events: none;
}

.vs-graph-lane-header {
  position: absolute;
  top: -11px;
  left: 18px;
  background: var(--vs-g-bg, #010409);
  padding: 0 8px;
  font-size: 11px;
  font-weight: 500;
  color: var(--vs-g-text-secondary, #8b949e);
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
}

/* If-condition group container (for organized non-delay graph, multi-level nested) */
.vs-graph-if-group {
  --vs-if-accent: #d97706;
  --vs-if-border: rgba(217, 119, 6, 0.52);
  --vs-if-bg: rgba(245, 158, 11, 0.06);
  --vs-if-glow: rgba(245, 158, 11, 0.3);
  position: absolute;
  border: 1.5px dashed color-mix(in srgb, var(--vs-if-accent) 55%, transparent);
  background: color-mix(in srgb, var(--vs-if-accent) 6%, transparent);
  border-radius: 14px;
  z-index: 1;
  pointer-events: none;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.vs-theme-dark .vs-graph-if-group,
html.dark .vs-graph-if-group,
body.dark .vs-graph-if-group,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-if-group {
  border-color: color-mix(in srgb, var(--vs-if-accent) 68%, transparent);
  background: color-mix(in srgb, var(--vs-if-accent) 12%, transparent);
}

.vs-graph-if-group.vs-if-group-hovered {
  border-style: solid;
  border-width: 2px;
  border-color: var(--vs-if-accent);
  background: color-mix(in srgb, var(--vs-if-accent) 11%, transparent);
}

.vs-theme-dark .vs-graph-if-group.vs-if-group-hovered,
html.dark .vs-graph-if-group.vs-if-group-hovered,
body.dark .vs-graph-if-group.vs-if-group-hovered,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-if-group.vs-if-group-hovered {
  background: color-mix(in srgb, var(--vs-if-accent) 18%, transparent);
}

.vs-graph-if-group.vs-if-color-0 {
  --vs-if-accent: #d97706;
  --vs-if-border: rgba(217, 119, 6, 0.48);
  --vs-if-bg: rgba(245, 158, 11, 0.04);
  --vs-if-glow: rgba(245, 158, 11, 0.28);
}

.vs-graph-if-group.vs-if-color-1 {
  --vs-if-accent: #2563eb;
  --vs-if-border: rgba(37, 99, 235, 0.48);
  --vs-if-bg: rgba(59, 130, 246, 0.045);
  --vs-if-glow: rgba(59, 130, 246, 0.28);
}

.vs-graph-if-group.vs-if-color-2 {
  --vs-if-accent: #059669;
  --vs-if-border: rgba(5, 150, 105, 0.48);
  --vs-if-bg: rgba(16, 185, 129, 0.045);
  --vs-if-glow: rgba(16, 185, 129, 0.28);
}

.vs-graph-if-group.vs-if-color-3 {
  --vs-if-accent: #7c3aed;
  --vs-if-border: rgba(124, 58, 237, 0.48);
  --vs-if-bg: rgba(139, 92, 246, 0.045);
  --vs-if-glow: rgba(139, 92, 246, 0.28);
}

.vs-graph-if-group.vs-if-color-4 {
  --vs-if-accent: #e11d48;
  --vs-if-border: rgba(225, 29, 72, 0.48);
  --vs-if-bg: rgba(244, 63, 94, 0.045);
  --vs-if-glow: rgba(244, 63, 94, 0.28);
}

.vs-graph-if-group.vs-if-color-5 {
  --vs-if-accent: #0891b2;
  --vs-if-border: rgba(8, 145, 178, 0.48);
  --vs-if-bg: rgba(6, 182, 212, 0.045);
  --vs-if-glow: rgba(6, 182, 212, 0.28);
}

.vs-graph-if-group.vs-if-color-6 {
  --vs-if-accent: #ea580c;
  --vs-if-border: rgba(234, 88, 12, 0.48);
  --vs-if-bg: rgba(249, 115, 22, 0.045);
  --vs-if-glow: rgba(249, 115, 22, 0.28);
}

.vs-graph-if-group.vs-if-else-group {
  --vs-if-accent: #64748b;
  --vs-if-border: rgba(100, 116, 139, 0.55);
  --vs-if-bg: rgba(100, 116, 139, 0.05);
  --vs-if-glow: rgba(100, 116, 139, 0.28);
  border-style: dotted;
}

.vs-theme-dark .vs-graph-if-group.vs-if-else-group,
html.dark .vs-graph-if-group.vs-if-else-group,
body.dark .vs-graph-if-group.vs-if-else-group,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-if-group.vs-if-else-group {
  --vs-if-accent: #94a3b8;
  background: rgba(148, 163, 184, 0.08);
  border-color: rgba(148, 163, 184, 0.45);
}

.vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge {
  background: rgba(100, 116, 139, 0.16);
  color: #475569;
  border-color: rgba(100, 116, 139, 0.4);
  letter-spacing: 0.06em;
}

.vs-theme-dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge,
html.dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge,
body.dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge {
  background: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
  border-color: rgba(148, 163, 184, 0.4);
}

.vs-graph-card-rhombus.vs-if-else-card:not(.vs-if-res-true):not(.vs-if-res-false):not(.vs-graph-card-not-run) .vs-graph-rhombus-poly {
  stroke: #64748b;
  stroke-dasharray: 6 3;
}

.vs-graph-branch-bundle {
  position: absolute;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(148, 163, 184, 0.03);
  border-radius: 18px;
  z-index: 0;
  pointer-events: none;
}

.vs-theme-dark .vs-graph-branch-bundle,
html.dark .vs-graph-branch-bundle,
body.dark .vs-graph-branch-bundle,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-branch-bundle {
  border-color: rgba(148, 163, 184, 0.22);
  background: rgba(148, 163, 184, 0.04);
}

.vs-graph-branch-bundle-header {
  position: absolute;
  top: -10px;
  left: 16px;
  background: var(--vs-g-bg, #ffffff);
  padding: 1px 8px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--vs-g-text-secondary, #64748b);
  pointer-events: none;
}

.vs-graph-if-group-header {
  position: absolute;
  top: -12px;
  left: 20px;
  background: var(--vs-g-bg, #ffffff);
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--vs-if-border);
  font-size: 11px;
  font-weight: 600;
  color: var(--vs-if-accent);
  display: flex;
  align-items: center;
  gap: 6px;
  pointer-events: auto;
  white-space: nowrap;
  transition: box-shadow 0.16s ease, border-color 0.16s ease;
}

.vs-graph-if-group.vs-if-group-hovered > .vs-graph-if-group.vs-if-else-group {
  --vs-if-accent: #64748b;
  --vs-if-border: rgba(100, 116, 139, 0.55);
  --vs-if-bg: rgba(100, 116, 139, 0.05);
  --vs-if-glow: rgba(100, 116, 139, 0.28);
  border-style: dotted;
}

.vs-theme-dark .vs-graph-if-group.vs-if-else-group,
html.dark .vs-graph-if-group.vs-if-else-group,
body.dark .vs-graph-if-group.vs-if-else-group,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-if-group.vs-if-else-group {
  --vs-if-accent: #94a3b8;
  background: rgba(148, 163, 184, 0.08);
  border-color: rgba(148, 163, 184, 0.45);
}

.vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge {
  background: rgba(100, 116, 139, 0.16);
  color: #475569;
  border-color: rgba(100, 116, 139, 0.4);
  letter-spacing: 0.06em;
}

.vs-theme-dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge,
html.dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge,
body.dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-badge {
  background: rgba(148, 163, 184, 0.18);
  color: #cbd5e1;
  border-color: rgba(148, 163, 184, 0.4);
}

.vs-graph-card-rhombus.vs-if-else-card:not(.vs-if-res-true):not(.vs-if-res-false):not(.vs-graph-card-not-run) .vs-graph-rhombus-poly {
  stroke: #64748b;
  stroke-dasharray: 6 3;
}

.vs-graph-branch-bundle {
  position: absolute;
  border: 1px solid rgba(148, 163, 184, 0.3);
  background: rgba(148, 163, 184, 0.03);
  border-radius: 18px;
  z-index: 0;
  pointer-events: none;
}

.vs-theme-dark .vs-graph-branch-bundle,
html.dark .vs-graph-branch-bundle,
body.dark .vs-graph-branch-bundle,
#vs-dependency-graph-overlay.vs-theme-dark .vs-graph-branch-bundle {
  border-color: rgba(148, 163, 184, 0.22);
  background: rgba(148, 163, 184, 0.04);
}

.vs-graph-branch-bundle-header {
  position: absolute;
  top: -10px;
  left: 16px;
  background: var(--vs-g-bg, #ffffff);
  padding: 1px 8px;
  border-radius: 999px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--vs-g-text-secondary, #64748b);
  pointer-events: none;
}

.vs-graph-if-group-header {
  border-color: var(--vs-if-accent);
  box-shadow: 0 0 12px var(--vs-if-glow);
}

.vs-graph-if-sublabel {
  position: absolute;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--vs-g-text-secondary, #64748b);
  pointer-events: none;
}

/* Tooltip floating bubble */
.vs-graph-tooltip {
  position: fixed;
  z-index: 2000;
  background: rgba(30, 36, 46, 0.96);
  color: #ffffff;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 11px;
  font-family: inherit;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
  pointer-events: none;
  display: none;
  line-height: 1.45;
  max-width: 340px;
  word-break: break-word;
}

.vs-theme-light .vs-graph-tooltip,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tooltip {
  background: rgba(255, 255, 255, 0.98);
  color: #1f2937;
  border: 1px solid rgba(0, 0, 0, 0.12);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}

.vs-graph-tip-title {
  font-weight: 600;
  color: #ffffff;
}

.vs-theme-light .vs-graph-tip-title,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-title {
  color: #111827;
}

.vs-graph-tip-detail {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 10.5px;
  color: #93c5fd;
  margin-top: 2px;
}

.vs-graph-tip-key {
  color: #79c0ff;
  font-weight: 600;
}

.vs-graph-tip-eq {
  color: #8b949e;
}

.vs-graph-tip-val {
  color: #7ee787;
}

.vs-graph-tip-val.vs-tip-num {
  color: var(--vs-g-num, #ffa657);
  font-weight: 500;
}

.vs-graph-tip-val.vs-tip-bool {
  color: var(--vs-g-bool, #58a6ff);
  font-weight: 600;
}

.vs-graph-tip-val.vs-tip-null {
  color: var(--vs-g-null, #8b949e);
  font-style: italic;
}

.vs-theme-light .vs-graph-tip-detail,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-detail {
  color: #116329;
}

.vs-theme-light .vs-graph-tip-key,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-key {
  color: #0550ae;
}

.vs-theme-light .vs-graph-tip-eq,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-eq {
  color: #64748b;
}

.vs-theme-light .vs-graph-tip-val,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-val {
  color: #116329;
}

.vs-theme-light .vs-graph-tip-val.vs-tip-num,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-val.vs-tip-num {
  color: var(--vs-g-num, #cf222e);
}

.vs-theme-light .vs-graph-tip-val.vs-tip-bool,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-val.vs-tip-bool {
  color: var(--vs-g-bool, #953800);
}

.vs-theme-light .vs-graph-tip-val.vs-tip-null,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-val.vs-tip-null {
  color: var(--vs-g-null, #8250df);
}

.vs-graph-tip-shortcut {
  margin-top: 4px;
  font-size: 10px;
  color: #cbd5e1;
  opacity: 0.85;
}

.vs-theme-light .vs-graph-tip-shortcut,
#vs-dependency-graph-overlay.vs-theme-light .vs-graph-tip-shortcut {
  color: #64748b;
}

.vs-graph-rhombus-overview-icon {
  display: none;
  width: 40px;
  height: 40px;
  color: #f59e0b;
}

.vs-graph-card-rhombus.vs-if-res-true .vs-graph-rhombus-overview-icon {
  color: #22c55e;
}

.vs-graph-card-rhombus.vs-if-res-false .vs-graph-rhombus-overview-icon {
  color: #ef4444;
}

.vs-graph-card-rhombus.vs-if-else-card .vs-graph-rhombus-overview-icon {
  color: #6366f1;
}

.vs-graph-card-rhombus.vs-graph-card-not-run .vs-graph-rhombus-overview-icon {
  color: #94a3b8;
  opacity: 0.7;
}

/* Semantic Overview Mode (zoom < 35%): Icon-only shapes + flow guide lines */
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) {
  width: 108px !important;
  height: 108px !important;
  min-width: 108px !important;
  max-width: 108px !important;
  border-radius: 18px !important;
  align-items: center;
  justify-content: center;
  padding: 0 !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) .vs-graph-card-header {
  padding: 0 !important;
  border: none !important;
  background: transparent !important;
  justify-content: center !important;
  width: 100%;
  height: 100%;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) .vs-graph-card-avatar {
  width: 64px !important;
  height: 64px !important;
  border-radius: 14px !important;
  padding: 8px !important;
  background: #ffffff !important;
  border: 1px solid rgba(15, 23, 42, 0.1) !important;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.12) !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus):not(.vs-graph-card-circle):not(.vs-graph-card-break) .vs-graph-card-avatar img {
  width: 100% !important;
  height: 100% !important;
  object-fit: contain !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-section,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-title-box,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-actions {
  display: none !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-circle,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-break {
  width: 108px !important;
  height: 108px !important;
  min-width: 108px !important;
  max-width: 108px !important;
  padding: 0 !important;
  justify-content: center !important;
  align-items: center !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-circle > svg,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-break > svg {
  width: 46px !important;
  height: 46px !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-circle-badge,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-break-badge,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-circle-title,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-circle-sub,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-status-chip,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-rhombus-actions {
  display: none !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-rhombus {
  width: 128px !important;
  height: 128px !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-rhombus-inner {
  width: auto !important;
  padding: 0 !important;
  gap: 0 !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-rhombus-badge,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-rhombus-title,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-rhombus-cond {
  display: none !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-rhombus-overview-icon {
  display: block !important;
}

.vs-graph-flow-guide {
  fill: none;
  stroke: #3b82f6;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
  opacity: 0.96;
  transition: opacity 0.15s ease;
}

.vs-graph-flow-guide.not-run {
  stroke: #94a3b8;
  stroke-dasharray: 10 8;
  stroke-width: 3.5;
  opacity: 0.28;
}

.vs-graph-flow-guide.break-guide {
  stroke: #ef4444;
  stroke-width: 5;
  opacity: 0.96;
}

.vs-graph-svg.has-active-connection .vs-graph-flow-guide {
  opacity: 0.08 !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-not-run:not([data-status="paused"]) {
  opacity: 0.38 !important;
  filter: grayscale(1) !important;
}

/* Log Mode: Grey out unexecuted / False IF-group containers like Flow view */
#vs-dependency-graph-overlay:not(.vs-graph-mode-debug) .vs-graph-if-group.vs-if-group-not-run {
  background: rgba(148, 163, 184, 0.14) !important;
  border-color: rgba(148, 163, 184, 0.45) !important;
}

#vs-dependency-graph-overlay:not(.vs-graph-mode-debug) .vs-graph-if-group.vs-if-group-not-run > .vs-graph-if-group-header {
  background: rgba(241, 245, 249, 0.96) !important;
  border-color: rgba(148, 163, 184, 0.45) !important;
  color: #64748b !important;
}

#vs-dependency-graph-overlay.vs-theme-dark:not(.vs-graph-mode-debug) .vs-graph-if-group.vs-if-group-not-run {
  background: rgba(148, 163, 184, 0.08) !important;
  border-color: rgba(148, 163, 184, 0.25) !important;
}

#vs-dependency-graph-overlay.vs-theme-dark:not(.vs-graph-mode-debug) .vs-graph-if-group.vs-if-group-not-run > .vs-graph-if-group-header {
  background: rgba(30, 41, 59, 0.92) !important;
  border-color: rgba(148, 163, 184, 0.3) !important;
  color: #94a3b8 !important;
}

/* Debug Mode: Everything stays colorful until hovered */
#vs-dependency-graph-overlay.vs-graph-mode-debug:not(.has-debug-hover) .vs-graph-card-not-run {
  opacity: 1 !important;
  filter: none !important;
}

#vs-dependency-graph-overlay.has-debug-hover .vs-graph-card:not(.card-step-hovered):not(.card-source-highlight):not(.card-target-highlight):not(.card-connected-highlight):not([data-status="paused"]) {
  opacity: 0.2 !important;
  filter: grayscale(1) !important;
}

#vs-dependency-graph-overlay.has-debug-hover .vs-graph-card.card-step-hovered,
#vs-dependency-graph-overlay.has-debug-hover .vs-graph-card.card-source-highlight,
#vs-dependency-graph-overlay.has-debug-hover .vs-graph-card.card-target-highlight,
#vs-dependency-graph-overlay.has-debug-hover .vs-graph-card.card-connected-highlight {
  opacity: 1 !important;
  filter: none !important;
}

/* Avoid opacity on huge nested .vs-graph-if-group boxes (prevents GPU layer OOM / black flicker); dim only their header/border */
#vs-dependency-graph-overlay.has-debug-hover .vs-graph-if-group {
  border-color: rgba(148, 163, 184, 0.22) !important;
  background: rgba(148, 163, 184, 0.03) !important;
}

#vs-dependency-graph-overlay.has-debug-hover .vs-graph-if-group > .vs-graph-if-group-header {
  opacity: 0.4 !important;
}

#vs-dependency-graph-overlay.has-debug-hover .vs-graph-svg.has-active-connection .vs-graph-path:not(.highlighted):not(.locked):not(.highlighted-input):not(.highlighted-output):not(.locked-input):not(.locked-output) {
  opacity: 0.12 !important;
  stroke: #64748b !important;
  stroke-width: 1.5px !important;
  filter: none !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus).card-step-hovered {
  border-color: #6366f1 !important;
  box-shadow: 0 0 0 6px rgba(99, 102, 241, 0.85), 0 8px 24px rgba(99, 102, 241, 0.45) !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus).card-source-highlight {
  border-color: #10b981 !important;
  box-shadow: 0 0 0 6px rgba(16, 185, 129, 0.85), 0 8px 24px rgba(16, 185, 129, 0.4) !important;
}

@property --vs-focus-angle {
  syntax: '<angle>';
  initial-value: 0deg;
  inherits: false;
}

@keyframes vs-step-focus-spin {
  0% { --vs-focus-angle: 0deg; opacity: 1; }
  85% { --vs-focus-angle: 1080deg; opacity: 1; }
  100% { --vs-focus-angle: 1080deg; opacity: 0; }
}

@keyframes vs-step-focus-rhombus {
  0%   { stroke: #6366f1; stroke-width: 5px; filter: drop-shadow(0 0 8px rgba(99, 102, 241, 0.8)); }
  20%  { stroke: #ec4899; stroke-width: 5px; filter: drop-shadow(0 0 10px rgba(236, 72, 153, 0.8)); }
  40%  { stroke: #f59e0b; stroke-width: 5px; filter: drop-shadow(0 0 10px rgba(245, 158, 11, 0.8)); }
  60%  { stroke: #10b981; stroke-width: 5px; filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.8)); }
  80%  { stroke: #06b6d4; stroke-width: 5px; filter: drop-shadow(0 0 10px rgba(6, 182, 212, 0.8)); }
  100% { stroke: #6366f1; stroke-width: 2.5px; filter: none; }
}

.vs-step-focus-highlight:not(.vs-graph-card) {
  position: relative !important;
  border-radius: 10px !important;
  overflow: visible !important;
}

.vs-flow-focus-overlay {
  position: fixed !important;
  pointer-events: none !important;
  z-index: 9999 !important;
  border-radius: 10px !important;
  overflow: visible !important;
}

.vs-flow-focus-overlay::after,
.vs-step-focus-highlight:not(.vs-graph-card-rhombus)::after {
  content: '';
  position: absolute;
  inset: -3px;
  padding: 4px;
  border-radius: 12px;
  background: conic-gradient(
    from var(--vs-focus-angle),
    #6366f1,
    #ec4899,
    #f59e0b,
    #10b981,
    #06b6d4,
    #6366f1
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  mask-composite: exclude;
  pointer-events: none;
  z-index: 30;
  animation: vs-step-focus-spin 1.5s linear forwards;
  filter: drop-shadow(0 0 8px rgba(99, 102, 241, 0.55));
}

.vs-graph-card-rhombus.vs-step-focus-highlight .vs-graph-rhombus-poly {
  animation: vs-step-focus-rhombus 1.5s linear forwards !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card:not(.vs-graph-card-rhombus).card-target-highlight {
  border-color: #0ea5e9 !important;
  box-shadow: 0 0 0 6px rgba(14, 165, 233, 0.85), 0 8px 24px rgba(14, 165, 233, 0.4) !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-rhombus.card-step-hovered .vs-graph-rhombus-poly {
  stroke: #6366f1 !important;
  stroke-width: 7px !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-rhombus.card-source-highlight .vs-graph-rhombus-poly {
  stroke: #10b981 !important;
  stroke-width: 7px !important;
}

#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-rhombus.card-target-highlight .vs-graph-rhombus-poly,
#vs-dependency-graph-overlay.vs-graph-overview-mode .vs-graph-card-rhombus.card-connected-highlight:not(.card-source-highlight):not(.card-step-hovered) .vs-graph-rhombus-poly {
  stroke: #0ea5e9 !important;
  stroke-width: 7px !important;
}

.vs-graph-debug-overview-path {
  fill: none;
  stroke-width: 8;
  stroke-linecap: round;
  pointer-events: none;
}

.vs-graph-debug-overview-path.input {
  stroke: #34d399;
  filter: drop-shadow(0 0 6px rgba(52, 211, 153, 0.7));
}

.vs-graph-debug-overview-path.output {
  stroke: #38bdf8;
  filter: drop-shadow(0 0 6px rgba(56, 189, 248, 0.7));
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-debug-overview-path.input {
  stroke: #059669;
  filter: drop-shadow(0 0 5px rgba(5, 150, 105, 0.55));
}

#vs-dependency-graph-overlay.vs-theme-light .vs-graph-debug-overview-path.output {
  stroke: #0284c7;
  filter: drop-shadow(0 0 5px rgba(2, 132, 199, 0.55));
}

/* JSON Details Modal */
.vs-graph-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  z-index: 2100;
  display: flex;
  align-items: center;
  justify-content: center;
}

.vs-graph-modal {
  width: 600px;
  max-width: 92vw;
  max-height: 82vh;
  background: var(--vs-g-modal-bg, #151b23);
  border: 1px solid var(--vs-g-modal-border, rgba(255, 255, 255, 0.12));
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 16px 36px rgba(0, 0, 0, 0.5);
  overflow: hidden;
  position: relative;
}

.vs-graph-modal-header {
  padding: 10px 16px;
  border-bottom: 1px solid var(--vs-g-modal-border, rgba(255, 255, 255, 0.08));
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: var(--vs-g-modal-header-bg, #161b22);
}

.vs-graph-modal-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--vs-g-modal-title, #f0f6fc);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.vs-graph-modal-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.vs-graph-modal-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 11px;
  font-size: 11.5px;
  font-weight: 500;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  color: var(--vs-g-topbar-text, #c9d1d9);
  background: var(--vs-g-header-bg, rgba(255, 255, 255, 0.06));
  border: 1px solid var(--vs-g-modal-border, rgba(255, 255, 255, 0.14));
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
  user-select: none;
  line-height: 1.3;
}

.vs-graph-modal-btn:hover {
  background: var(--vs-g-back-btn-hover, rgba(255, 255, 255, 0.12));
  border-color: var(--vs-g-card-border-hover, rgba(255, 255, 255, 0.28));
  color: var(--vs-g-text-primary, #ffffff);
}

.vs-graph-modal-btn.copy {
  color: var(--vs-g-path, #58a6ff);
  border-color: var(--vs-g-badge-border, rgba(88, 166, 255, 0.3));
  background: var(--vs-g-badge-bg, rgba(88, 166, 255, 0.08));
}

.vs-graph-modal-btn.copy:hover {
  background: var(--vs-g-badge-bg, rgba(88, 166, 255, 0.18));
  border-color: var(--vs-g-path-hl, rgba(88, 166, 255, 0.5));
  color: var(--vs-g-path-hl, #79c0ff);
}

.vs-graph-modal-btn.copied {
  background: rgba(46, 160, 67, 0.15) !important;
  border-color: rgba(46, 160, 67, 0.45) !important;
  color: #3fb950 !important;
}

.vs-graph-modal-btn.close:hover {
  background: rgba(248, 81, 73, 0.15);
  border-color: rgba(248, 81, 73, 0.4);
  color: #f85149;
}

.vs-graph-modal-body-wrapper {
  position: relative;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.vs-graph-modal-body {
  padding: 16px;
  overflow: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--vs-g-modal-title, #c9d1d9);
  background: var(--vs-g-card-bg, #151b23);
  margin: 0;
  max-height: calc(82vh - 55px);
  user-select: text;
}
`

function ensureStyles(): void {
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null
  if (!style) {
    style = document.createElement('style')
    style.id = STYLE_ID
    document.head.appendChild(style)
  }
  style.textContent = CSS
}

export interface DependencyGraphController {
  open(): Promise<void>
  focusStep(slugName: string): Promise<void>
  close(): void
  refresh(): Promise<void>
  destroy(): void
}

export function initDependencyGraphUI(bridge: PageBridge): DependencyGraphController {
  ensureStyles()

  let isGraphActive = false
  let overlayEl: HTMLElement | null = null
  let currentGraphData: FlowGraphData | null = null
  let currentFilter: 'all' | 'dependent' | 'independent' = 'all'
  let graphViewMode: 'log' | 'debug' = 'log'

  let pan = { x: 80, y: 70 }
  let zoom = 1.0
  let isDragging = false
  let hasDragged = false
  let dragStart = { x: 0, y: 0 }
  let panStart = { x: 0, y: 0 }
  let canvasAbortController: AbortController | null = null

  let lastDrawerOpen = false
  let lastFlowHitId = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('flowhitid') || '' : ''
  let lastTimestamp = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('timestamp') || '' : ''
  const collapsedSections = new Set<string>()
  const expandedPaths = new Set<string>()
  const stepSampleCache = new Map<string, unknown>()

  function formatSampleVal(v: unknown): string {
    if (v === undefined) return 'undefined'
    if (v === null) return 'null'
    if (typeof v === 'string') return v.length > 24 ? v.slice(0, 21) + '...' : v
    if (typeof v === 'number' || typeof v === 'boolean') return String(v)
    if (Array.isArray(v)) return `[${v.length} items]`
    if (typeof v === 'object') {
      const keys = Object.keys(v as object)
      return `{${keys.slice(0, 2).join(', ')}${keys.length > 2 ? '...' : ''}}`
    }
    return String(v)
  }

  function applySampleToStepNode(node: FlowGraphNode, sample: unknown): boolean {
    if (sample === undefined || sample === null) return false
    if (node.outputs.some((o) => o.value !== undefined)) return false
    if (typeof sample === 'object' && !Array.isArray(sample)) {
      const entries = Object.entries(sample as Record<string, unknown>)
      if (entries.length === 0) return false
      for (const [k, v] of entries) {
        const existing = node.outputs.find((o) => o.key === k)
        if (existing) {
          existing.value = v
          existing.displayValue = formatSampleVal(v)
        } else {
          node.outputs.push({
            id: `out-${node.slugName}-${k}`,
            key: k,
            value: v,
            displayValue: formatSampleVal(v),
            usedBySlugs: [],
          })
        }
      }
      node.isSampleOutput = true
      return true
    }
    if (node.outputs.length === 0) {
      node.outputs.push({
        id: `out-${node.slugName}-output`,
        key: 'output',
        value: sample,
        displayValue: formatSampleVal(sample),
        usedBySlugs: [],
      })
    }
    node.isSampleOutput = true
    return true
  }

  async function hydrateMissingSampleOutputs(data: FlowGraphData): Promise<void> {
    const missing: Array<{ slug: string; identifier: string }> = []
    let appliedFromCache = false
    for (const node of data.steps) {
      const hasRealOutputs = node.outputs.some((o) => o.value !== undefined)
      if (hasRealOutputs || !node.identifier) continue
      if (node.type !== 'plugin' && node.type !== 'function' && node.type !== 'api') continue
      const cacheKey = `${data.scriptId}:${node.identifier}`
      if (stepSampleCache.has(cacheKey)) {
        const cached = stepSampleCache.get(cacheKey)
        if (applySampleToStepNode(node, cached)) appliedFromCache = true
      } else {
        missing.push({ slug: node.slugName, identifier: node.identifier })
      }
    }
    if (appliedFromCache && isGraphActive && currentGraphData === data) {
      layoutAndRenderNodes()
    }
    if (missing.length === 0) return

    try {
      const res = (await chrome.runtime.sendMessage({
        target: 'background',
        type: 'step:get-samples',
        scriptId: data.scriptId,
        steps: missing,
        host: window.location.host,
      })) as { ok?: boolean; data?: Record<string, unknown> } | undefined
      if (!res?.ok || !res.data || !isGraphActive || currentGraphData !== data) return

      let updated = false
      for (const item of missing) {
        const sample = res.data[item.slug]
        stepSampleCache.set(`${data.scriptId}:${item.identifier}`, sample ?? null)
        if (sample !== undefined && sample !== null) {
          const node = data.steps.find((s) => s.slugName === item.slug)
          if (node && applySampleToStepNode(node, sample)) {
            updated = true
          }
        }
      }
      if (updated && isGraphActive && currentGraphData === data) {
        layoutAndRenderNodes()
      }
    } catch {
      // ignore background sample fetch failure
    }
  }

  let tooltipEl: HTMLElement | null = null
  let tabTooltipEl: HTMLElement | null = null
  let tabTooltipTimer: ReturnType<typeof setTimeout> | undefined

  function isDarkMode(): boolean {
    if (document.documentElement.classList.contains('dark') || document.body.classList.contains('dark')) return true
    if (
      document.documentElement.getAttribute('data-theme') === 'dark' ||
      document.body.getAttribute('data-theme') === 'dark'
    )
      return true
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

  function updateGraphTheme(): void {
    const isDark = isDarkMode()
    const targetThemeClass = isDark ? 'vs-theme-dark' : 'vs-theme-light'
    const removeThemeClass = isDark ? 'vs-theme-light' : 'vs-theme-dark'

    if (typeof document !== 'undefined') {
      if (document.documentElement) {
        if (!document.documentElement.classList.contains(targetThemeClass) || document.documentElement.classList.contains(removeThemeClass)) {
          document.documentElement.classList.remove(removeThemeClass)
          document.documentElement.classList.add(targetThemeClass)
        }
      }
      if (document.body) {
        if (!document.body.classList.contains(targetThemeClass) || document.body.classList.contains(removeThemeClass)) {
          document.body.classList.remove(removeThemeClass)
          document.body.classList.add(targetThemeClass)
        }
      }
    }

    if (overlayEl) {
      if (!overlayEl.classList.contains(targetThemeClass) || overlayEl.classList.contains(removeThemeClass)) {
        overlayEl.classList.remove(removeThemeClass)
        overlayEl.classList.add(targetThemeClass)
      }
    }

    const tabsContainer = document.querySelector('[data-testid="workflow-view-tabs"]')
    const graphBtn = tabsContainer?.querySelector(`[data-testid="${TAB_BUTTON_TESTID}"]`)
    if (graphBtn) {
      if (!graphBtn.classList.contains(targetThemeClass) || graphBtn.classList.contains(removeThemeClass)) {
        graphBtn.classList.remove(removeThemeClass)
        graphBtn.classList.add(targetThemeClass)
      }
    }
  }

  const themeObserver = new MutationObserver(() => {
    updateGraphTheme()
  })
  if (typeof document !== 'undefined') {
    if (document.documentElement) {
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style'],
      })
    }
    if (document.body) {
      themeObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ['class', 'data-theme', 'style'],
      })
    }
  }

  if (typeof window !== 'undefined' && window.matchMedia) {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    try {
      mediaQuery.addEventListener('change', () => {
        updateGraphTheme()
      })
    } catch {
      mediaQuery.addListener?.(() => {
        updateGraphTheme()
      })
    }
  }

  function showTabTooltip(target: HTMLElement, text: string): void {
    hideTabTooltip()
    const rect = target.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const popper = document.createElement('div')
    popper.setAttribute('role', 'tooltip')
    popper.className =
      'MuiPopper-root MuiTooltip-popper MuiTooltip-popperInteractive MuiTooltip-popperArrow css-1y1ein3 vs-tab-tooltip-popper'
    popper.setAttribute('data-popper-placement', 'bottom')

    const tooltip = document.createElement('div')
    tooltip.className =
      'MuiTooltip-tooltip MuiTooltip-tooltipArrow MuiTooltip-tooltipPlacementBottom css-v4npsm vs-tab-tooltip-body'
    tooltip.innerText = text

    const arrow = document.createElement('span')
    arrow.className = 'MuiTooltip-arrow css-6exv95 vs-tab-tooltip-arrow'

    tooltip.appendChild(arrow)
    popper.appendChild(tooltip)
    document.body.appendChild(popper)
    tabTooltipEl = popper

    const tooltipRect = tooltip.getBoundingClientRect()
    const left = rect.left + rect.width / 2 - tooltipRect.width / 2
    const maxLeft = window.innerWidth - tooltipRect.width - 12
    const clampedLeft = Math.max(12, Math.min(left, maxLeft))

    popper.style.left = `${Math.round(clampedLeft)}px`
    popper.style.top = `${Math.round(rect.bottom)}px`

    const arrowX = rect.left + rect.width / 2 - clampedLeft - 5.5
    arrow.style.left = '0px'
    arrow.style.transform = `translate3d(${Math.round(arrowX)}px, 0px, 0px)`

    requestAnimationFrame(() => {
      if (tabTooltipEl === popper) {
        popper.classList.add('show')
      }
    })
  }

  function hideTabTooltip(): void {
    if (tabTooltipTimer) {
      clearTimeout(tabTooltipTimer)
      tabTooltipTimer = undefined
    }
    if (tabTooltipEl) {
      const el = tabTooltipEl
      tabTooltipEl = null
      el.classList.remove('show')
      setTimeout(() => {
        el.remove()
      }, 150)
    }
  }

  function getTooltip(): HTMLElement {
    if (!tooltipEl) {
      tooltipEl = document.createElement('div')
      tooltipEl.className = 'vs-graph-tooltip'
      document.body.appendChild(tooltipEl)
    }
    return tooltipEl
  }

  function showTooltip(
    x: number,
    y: number,
    text: string,
    shortcutHint?: string,
    detail?: string,
    valType?: 'str' | 'num' | 'bool' | 'null'
  ): void {
    const el = getTooltip()
    let html = `<div class="vs-graph-tip-title">${escapeHtml(text)}</div>`
    if (detail) {
      const eqIdx = detail.indexOf(' = ')
      if (eqIdx > 0) {
        const kPart = detail.slice(0, eqIdx)
        const vPart = detail.slice(eqIdx + 3)
        const trimmedVal = vPart.trim()
        const resolvedType =
          valType ??
          (trimmedVal === 'null' || trimmedVal === 'undefined'
            ? 'null'
            : trimmedVal === 'true' || trimmedVal === 'false'
              ? 'bool'
              : /^-?\d+(\.\d+)?$/.test(trimmedVal)
                ? 'num'
                : 'str')
        const valCls = resolvedType === 'str' ? 'vs-graph-tip-val' : `vs-graph-tip-val vs-tip-${resolvedType}`
        html += `<div class="vs-graph-tip-detail"><span class="vs-graph-tip-key">${escapeHtml(kPart)}</span> <span class="vs-graph-tip-eq">=</span> <span class="${valCls}">${escapeHtml(vPart)}</span></div>`
      } else {
        html += `<div class="vs-graph-tip-detail">${escapeHtml(detail)}</div>`
      }
    }
    if (shortcutHint) {
      html += `<div class="vs-graph-tip-shortcut">${escapeHtml(shortcutHint)}</div>`
    }
    el.innerHTML = html
    el.style.display = 'block'

    const pad = 12
    const tipWidth = el.offsetWidth || 240
    const tipHeight = el.offsetHeight || 50
    const maxX = window.innerWidth - tipWidth - 16
    const maxY = window.innerHeight - tipHeight - 16

    let left = x + pad
    let top = y + pad

    if (left > maxX) {
      left = Math.max(16, x - tipWidth - pad)
    }
    if (top > maxY) {
      top = Math.max(16, y - tipHeight - pad)
    }

    el.style.left = `${left}px`
    el.style.top = `${top}px`
  }

  function hideTooltip(): void {
    if (tooltipEl) tooltipEl.style.display = 'none'
  }

  function showDetailsModal(title: string, data: unknown): void {
    const backdrop = document.createElement('div')
    backdrop.className = 'vs-graph-modal-backdrop'

    const modal = document.createElement('div')
    modal.className = 'vs-graph-modal'

    const header = document.createElement('div')
    header.className = 'vs-graph-modal-header'

    const titleEl = document.createElement('div')
    titleEl.className = 'vs-graph-modal-title'
    titleEl.innerText = title

    const actionsEl = document.createElement('div')
    actionsEl.className = 'vs-graph-modal-actions'

    // Formatted text representation for preview & clipboard copy
    let textToDisplay = ''
    try {
      if (typeof data === 'string') {
        const trimmed = data.trim()
        if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
          try {
            textToDisplay = JSON.stringify(JSON.parse(trimmed), null, 2)
          } catch {
            textToDisplay = data
          }
        } else {
          textToDisplay = data
        }
      } else {
        textToDisplay = JSON.stringify(data, null, 2)
      }
    } catch {
      textToDisplay = String(data)
    }

    const copyBtn = document.createElement('button')
    copyBtn.className = 'vs-graph-modal-btn copy'
    copyBtn.type = 'button'
    copyBtn.innerHTML = `
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
      </svg>
      <span>Copy Value</span>
    `
    copyBtn.title = 'Copy value to clipboard'

    let copyTimeout: ReturnType<typeof setTimeout> | undefined
    const triggerCopy = async () => {
      let copied = false
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(textToDisplay)
          copied = true
        }
      } catch {
        // Fallback to execCommand
      }

      if (!copied) {
        try {
          const ta = document.createElement('textarea')
          ta.value = textToDisplay
          ta.style.position = 'fixed'
          ta.style.top = '0'
          ta.style.left = '0'
          ta.style.opacity = '0.01'
          document.body.appendChild(ta)
          ta.focus()
          ta.select()
          document.execCommand('copy')
          ta.remove()
        } catch {
          // Ignore
        }
      }

      copyBtn.classList.add('copied')
      copyBtn.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        <span>Copied!</span>
      `
      if (copyTimeout) clearTimeout(copyTimeout)
      copyTimeout = setTimeout(() => {
        copyBtn.classList.remove('copied')
        copyBtn.innerHTML = `
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle;">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          <span>Copy Value</span>
        `
      }, 1800)
    }

    copyBtn.onclick = triggerCopy

    const closeBtn = document.createElement('button')
    closeBtn.className = 'vs-graph-modal-btn close'
    closeBtn.type = 'button'
    closeBtn.innerText = '✕ Close'

    const closeModal = () => {
      backdrop.remove()
      document.removeEventListener('keydown', onKeyDown)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeModal()
      }
    }
    document.addEventListener('keydown', onKeyDown)

    closeBtn.onclick = closeModal

    actionsEl.appendChild(copyBtn)
    actionsEl.appendChild(closeBtn)

    header.appendChild(titleEl)
    header.appendChild(actionsEl)

    const bodyWrapper = document.createElement('div')
    bodyWrapper.className = 'vs-graph-modal-body-wrapper'

    const body = document.createElement('pre')
    body.className = 'vs-graph-modal-body'
    body.innerText = textToDisplay

    bodyWrapper.appendChild(body)

    modal.appendChild(header)
    modal.appendChild(bodyWrapper)
    backdrop.appendChild(modal)

    backdrop.onclick = (e) => {
      if (e.target === backdrop) closeModal()
    }
    document.body.appendChild(backdrop)
  }

  // Injects the "Graph" tab into [data-testid="workflow-view-tabs"]
  function ensureTabButton(): void {
    const tabsContainer = document.querySelector('[data-testid="workflow-view-tabs"]')
    if (!tabsContainer) return

    // Dynamically retrieve Emotion class from sibling buttons to match 100%
    const siblingBtn =
      tabsContainer.querySelector<HTMLButtonElement>('button[data-testid="workflow-flow-view-tab"]') ||
      tabsContainer.querySelector<HTMLButtonElement>('button')
    const emotionClass =
      Array.from(siblingBtn?.classList || []).find((c) => c.startsWith('css-')) || 'css-1yn0bbm'

    // Convert previous last button to middle button
    const logBtn = tabsContainer.querySelector<HTMLButtonElement>('[data-testid="workflow-log-view-tab"]')
    if (logBtn) {
      logBtn.classList.remove('MuiToggleButtonGroup-lastButton')
      logBtn.classList.add('MuiToggleButtonGroup-middleButton')
      logBtn.style.borderRadius = '0px'
    }

    let graphBtn = tabsContainer.querySelector(`[data-testid="${TAB_BUTTON_TESTID}"]`) as HTMLButtonElement | null
    if (!graphBtn) {
      const span = document.createElement('span')
      span.className = 'vs-graph-tab-wrapper'
      span.setAttribute('aria-label', 'View dependency graph with inputs and outputs.')

      graphBtn = document.createElement('button')
      graphBtn.className = `MuiButtonBase-root MuiToggleButtonGroup-grouped MuiToggleButtonGroup-groupedHorizontal MuiToggleButton-root MuiToggleButton-sizeSmall MuiToggleButton-standard MuiToggleButtonGroup-lastButton ${emotionClass}`
      graphBtn.tabIndex = 0
      graphBtn.type = 'button'
      graphBtn.value = 'graph'
      graphBtn.setAttribute('aria-pressed', isGraphActive ? 'true' : 'false')
      if (isGraphActive) graphBtn.classList.add('Mui-selected')
      graphBtn.setAttribute('data-testid', TAB_BUTTON_TESTID)
      graphBtn.innerText = 'Graph'
      graphBtn.style.borderRadius = '0px 4px 4px 0px'

      span.appendChild(graphBtn)

      const onEnter = () => {
        clearTimeout(tabTooltipTimer)
        tabTooltipTimer = setTimeout(() => {
          showTabTooltip(graphBtn!, 'View dependency graph with inputs and outputs.')
        }, 100)
      }
      const onLeave = () => {
        hideTabTooltip()
      }

      span.addEventListener('mouseenter', onEnter)
      span.addEventListener('mouseleave', onLeave)
      graphBtn.addEventListener('mouseenter', onEnter)
      graphBtn.addEventListener('mouseleave', onLeave)

      const handleTabClick = (e: MouseEvent) => {
        e.preventDefault()
        e.stopPropagation()
        hideTabTooltip()
        void open()
      }
      span.addEventListener('click', handleTabClick)
      graphBtn.addEventListener('click', handleTabClick)

      tabsContainer.appendChild(span)
    } else {
      // Sync classes and border radius
      if (!graphBtn.classList.contains(emotionClass)) {
        Array.from(graphBtn.classList)
          .filter((c) => c.startsWith('css-') && c !== emotionClass)
          .forEach((c) => graphBtn!.classList.remove(c))
        graphBtn.classList.add(emotionClass)
      }
      graphBtn.classList.add('MuiToggleButtonGroup-lastButton')
      graphBtn.style.borderRadius = '0px 4px 4px 0px'
    }

    updateGraphTheme()

    // Attach listeners on all other tab buttons (including Summary in AIFlow=true) to close graph view when clicked
    const otherButtons = Array.from(tabsContainer.querySelectorAll<HTMLButtonElement>('button')).filter(
      (btn) => btn.getAttribute('data-testid') !== TAB_BUTTON_TESTID
    )
    otherButtons.forEach((btn) => {
      if (!btn.hasAttribute('data-vs-graph-listener')) {
        btn.setAttribute('data-vs-graph-listener', 'true')
        btn.addEventListener('click', () => {
          if (isGraphActive) {
            close()
          }
        })
      }
    })
  }

  function updateTabButtonsState(): void {
    const tabsContainer = document.querySelector('[data-testid="workflow-view-tabs"]')
    if (!tabsContainer) return

    const graphBtn = tabsContainer.querySelector(`[data-testid="${TAB_BUTTON_TESTID}"]`) as HTMLButtonElement | null
    const otherBtns = Array.from(tabsContainer.querySelectorAll<HTMLButtonElement>('button')).filter(
      (btn) => btn.getAttribute('data-testid') !== TAB_BUTTON_TESTID
    )

    if (isGraphActive) {
      graphBtn?.classList.add('Mui-selected')
      graphBtn?.setAttribute('aria-pressed', 'true')
      otherBtns.forEach((btn) => {
        btn.classList.remove('Mui-selected')
        btn.setAttribute('aria-pressed', 'false')
      })
    } else {
      graphBtn?.classList.remove('Mui-selected')
      graphBtn?.setAttribute('aria-pressed', 'false')
    }
    updateGraphTheme()
  }

  const stepHighlightTimers = new WeakMap<HTMLElement, number>()

  let flowHighlightCleanup: (() => void) | null = null

  function flashFlowOverlayHighlight(el: HTMLElement | null): void {
    if (!el) return
    flowHighlightCleanup?.()
    flowHighlightCleanup = null

    const ring = document.createElement('div')
    ring.className = 'vs-flow-focus-overlay'
    document.body.appendChild(ring)

    let rafId: number | null = null
    let stopped = false
    const syncRect = () => {
      if (stopped || !el.isConnected) return
      const r = el.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) {
        ring.style.display = 'none'
      } else {
        ring.style.display = 'block'
        ring.style.left = `${r.left}px`
        ring.style.top = `${r.top}px`
        ring.style.width = `${r.width}px`
        ring.style.height = `${r.height}px`
      }
      rafId = window.requestAnimationFrame(syncRect)
    }
    syncRect()

    const cleanup = () => {
      stopped = true
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.clearTimeout(timer)
      ring.remove()
      if (flowHighlightCleanup === cleanup) flowHighlightCleanup = null
    }
    const timer = window.setTimeout(cleanup, 1500)
    flowHighlightCleanup = cleanup
  }

  function flashStepHighlight(el: HTMLElement | null): void {
    if (!el) return
    const prev = stepHighlightTimers.get(el)
    if (prev !== undefined) window.clearTimeout(prev)
    el.classList.remove('vs-step-focus-highlight')
    void el.offsetWidth
    el.classList.add('vs-step-focus-highlight')
    const timer = window.setTimeout(() => {
      el.classList.remove('vs-step-focus-highlight')
      stepHighlightTimers.delete(el)
    }, 1500)
    stepHighlightTimers.set(el, timer)
  }

  function closeNativeSidePanel(): void {
    const closeBtn = document.querySelector<HTMLButtonElement>('[data-testid="slider-close-button"]')
    if (closeBtn) {
      closeBtn.click()
    } else {
      const url = new URL(window.location.href)
      if (url.searchParams.has('stepId') || url.searchParams.has('slugName')) {
        url.searchParams.delete('stepId')
        url.searchParams.delete('slugName')
        window.history.replaceState({}, '', url.toString())
      }
    }
  }

  async function open(): Promise<void> {
    const wasInactive = !isGraphActive
    isGraphActive = true
    isDragging = false
    hasDragged = false
    document.body.classList.add('vs-graph-active')
    if (wasInactive) {
      closeNativeSidePanel()
    }
    ensureLogsDrawerZIndex()
    updateTabButtonsState()
    updateGraphTheme()

    const flowPageBox = document.getElementById('flow-page-box')
    const contentBox = flowPageBox?.children[1] as HTMLElement | null
    if (!contentBox) return

    if (!overlayEl) {
      overlayEl = document.createElement('div')
      overlayEl.id = OVERLAY_ID
    }
    if (overlayEl.parentElement !== contentBox) {
      contentBox.appendChild(overlayEl)
    }
    updateGraphTheme()
    overlayEl.style.display = 'flex'

    overlayEl.innerHTML = `
      <div class="vs-graph-canvas-bg"></div>
      <div class="vs-graph-viewport" style="display:flex;align-items:center;justify-content:center;">
        <span style="color:#8b949e;font-size:13px;">Analyzing flow dependencies...</span>
      </div>
    `

    const data = await bridge.getFlowGraphData()
    if (!isGraphActive) return

    if (!data) {
      overlayEl.innerHTML = `
        <div class="vs-graph-canvas-bg"></div>
        <div class="vs-graph-top-bar">
          <div class="vs-graph-top-left"></div>
          <div class="vs-graph-top-right">
          <div class="vs-graph-filter-group vs-graph-mode-toggle" role="group" aria-label="Graph View Mode">
            <button class="vs-graph-mode-btn ${graphViewMode === 'log' ? 'active' : ''}" data-mode="log" title="Log mode: highlight actual executed log steps and path">
              Log
            </button>
            <button class="vs-graph-mode-btn ${graphViewMode === 'debug' ? 'active' : ''}" data-mode="debug" title="Debug mode: hover step to highlight input (green) & output (blue) dependencies">
              Debug
            </button>
          </div>
        </div>
        </div>
        <div class="vs-graph-viewport" style="display:flex;align-items:center;justify-content:center;color:#ef4444;font-size:13px;">
          Unable to load workflow graph data. Try reloading the page.
        </div>
      `
      return
    }

    currentGraphData = data
    lastFlowHitId = new URLSearchParams(window.location.search).get('flowhitid') || ''
    const initDrawer = getLogsHistoryDrawer()
    lastDrawerOpen = !!initDrawer

    zoom = 1
    renderView()
    requestAnimationFrame(() => {
      fitView()
    })
    void hydrateMissingSampleOutputs(data)
  }

  async function focusStep(slugName: string): Promise<void> {
    if (!slugName) return
    isDragging = false
    hasDragged = false
    graphViewMode = 'debug'
    closeNativeSidePanel()
    // The native 3-dot menu click on Flow cards can mount the slider asynchronously (~150-450ms later)
    window.setTimeout(() => {
      if (isGraphActive && document.querySelector('[data-testid="slider-close-button"]')) {
        closeNativeSidePanel()
      }
    }, 200)
    window.setTimeout(() => {
      if (isGraphActive && document.querySelector('[data-testid="slider-close-button"]')) {
        closeNativeSidePanel()
      }
    }, 550)
    await open()
    if (!isGraphActive || !overlayEl || !currentGraphData) return

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!isGraphActive || !overlayEl || !currentGraphData) return
        const escSlug = window.CSS.escape(slugName)
        const card = overlayEl.querySelector<HTMLElement>(`.vs-graph-card[data-node-id="${escSlug}"]`)
        const viewport = overlayEl.querySelector<HTMLElement>('#vs-graph-viewport')

        if (zoom < OVERVIEW_ZOOM_THRESHOLD) {
          zoom = 0.85
        } else {
          zoom = Math.max(0.75, Math.min(1.15, zoom))
        }
        overlayEl.classList.remove('vs-graph-overview-mode')
        reflowNodePositions()

        if (card && viewport) {
          const vpRect = viewport.getBoundingClientRect()
          const left = parseFloat(card.style.left) || 0
          const top = parseFloat(card.style.top) || 0
          const w = card.offsetWidth || 320
          const h = card.offsetHeight || 160
          pan.x = vpRect.width / 2 - (left + w / 2) * zoom
          pan.y = vpRect.height / 2 - (top + h / 2) * zoom
          updateTransform()
        }

        const node = currentGraphData.steps.find((s) => s.slugName === slugName)
        const inConns = currentGraphData.connections.filter((c) => c.toSlug === slugName)
        const outConns = currentGraphData.connections.filter((c) => c.fromSlug === slugName)
        const allConns = [...inConns, ...outConns]
        if (allConns.length > 0 && node) {
          lockActivePaths(
            allConns,
            `Step Locked: ${node.title}`,
            `(${inConns.length} in • ${outConns.length} out)`,
            false,
            { stepSlug: node.slugName, inConns, outConns }
          )
        } else if (card) {
          card.classList.add('card-step-hovered')
        }
        flashStepHighlight(card)
      })
    })
  }

  const FLOW_JUMP_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:20px;height:20px;flex-shrink:0;opacity:0.9;"><circle cx="5" cy="12" r="2.5"></circle><circle cx="19" cy="6" r="2.5"></circle><circle cx="19" cy="18" r="2.5"></circle><path d="M7.5 11.2L16.5 6.8"></path><path d="M7.5 12.8L16.5 17.2"></path></svg>`

  function extractFlowSlugFromMenuBtn(btn: HTMLElement): string | null {
    if (btn.closest('.measure-wrapper')) return null
    const actionWrap = btn.closest<HTMLElement>('[id$="actionbutton"]')
    if (actionWrap?.id) {
      const slug = actionWrap.id.replace(/actionbutton$/, '')
      if (slug) return slug
    }
    const ifWrap = btn.closest<HTMLElement>('[data-testid^="if-component-"]')
    if (ifWrap) {
      const slug = ifWrap.getAttribute('data-testid')?.replace(/^if-component-/, '')
      if (slug) return slug
    }
    const breakWrap = btn.closest<HTMLElement>('[data-testid^="break-component-"]')
    if (breakWrap) {
      const slug = breakWrap.getAttribute('data-testid')?.replace(/^break-component-/, '')
      if (slug) return slug
    }
    const stepWrap = btn.closest<HTMLElement>('[data-testid^="step-node-"]')
    if (stepWrap) {
      const slug = stepWrap.getAttribute('data-testid')?.replace(/^step-node-/, '')
      if (slug) return slug
    }
    const card = btn.closest<HTMLElement>('.MuiCard-root[id]')
    if (card?.id) return card.id
    return null
  }

  function injectGraphMenuItem(slugName: string): void {
    const menus = document.querySelectorAll<HTMLElement>('.MuiMenu-root, .MuiPopover-root[role="presentation"]')
    for (const menu of menus) {
      const menuList = menu.querySelector<HTMLElement>('.MuiMenu-list, [role="menu"]')
      if (!menuList) continue
      if (menuList.querySelector('[data-vs-graph-menu-flow="1"]')) continue
      if (menuList.querySelector('[data-vs-flow-menu-graph="1"]')) continue
      const item = document.createElement('li')
      item.setAttribute('role', 'menuitem')
      item.setAttribute('tabindex', '-1')
      item.setAttribute('data-vs-flow-menu-graph', '1')
      const templateItem = menuList.querySelector<HTMLElement>('[role="menuitem"]')
      item.className = templateItem
        ? templateItem.className
        : 'MuiButtonBase-root MuiMenuItem-root MuiMenuItem-gutters'
      item.style.display = 'flex'
      item.style.alignItems = 'center'
      item.style.gap = '12px'
      item.innerHTML = `${FLOW_JUMP_SVG}<span>Graph</span>`
      item.addEventListener('click', (ev) => {
        ev.preventDefault()
        ev.stopPropagation()
        const backdrop = menu.querySelector<HTMLElement>('.MuiBackdrop-root')
        if (backdrop) backdrop.click()
        else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        void focusStep(slugName)
      })
      menuList.appendChild(item)
    }
  }

  const onFlowMenuTriggerClick = (e: MouseEvent): void => {
    if (isGraphActive || !/\/workflow\/[^/]+\/draft\b/.test(window.location.pathname)) return
    const target = e.target as HTMLElement | null
    if (!target || target.closest('#vs-dependency-graph-overlay')) return
    const btn = target.closest<HTMLElement>(
      'button[aria-label="More actions"], button:has([data-testid="actions-menu-trigger"]), [id$="actionbutton"] button'
    )
    if (!btn) return
    const slugName = extractFlowSlugFromMenuBtn(btn)
    if (!slugName) return
    requestAnimationFrame(() => injectGraphMenuItem(slugName))
    setTimeout(() => injectGraphMenuItem(slugName), 60)
  }

  document.addEventListener('click', onFlowMenuTriggerClick, true)

  function close(): void {
    isGraphActive = false
    isDragging = false
    hasDragged = false
    canvasAbortController?.abort()
    canvasAbortController = null
    unlockActivePaths(true)
    hoveredConn = null
    hoveredKeyInfo = null
    document.body.classList.remove('vs-graph-active')
    resetLogsDrawerZIndex()
    updateTabButtonsState()
    if (overlayEl) {
      overlayEl.style.display = 'none'
    }
    hideTooltip()
    hideTabTooltip()

    // Reselect Flow tab if none is selected
    const flowBtn = document.querySelector('[data-testid="workflow-flow-view-tab"]') as HTMLButtonElement | null
    if (flowBtn && !document.querySelector('.MuiToggleButtonGroup-root .Mui-selected')) {
      flowBtn.classList.add('Mui-selected')
      flowBtn.setAttribute('aria-pressed', 'true')
    }
  }

  function renderView(): void {
    if (!overlayEl || !currentGraphData) return
    ensureLogsDrawerZIndex()
    updateGraphTheme()

    const { summary } = currentGraphData

    overlayEl.innerHTML = `
      <div class="vs-graph-canvas-bg"></div>

      <!-- Top Floating Controls -->
      <div class="vs-graph-top-bar">
        <div class="vs-graph-top-left"></div>

        <div class="vs-graph-top-center">
          <div class="vs-graph-filter-group" role="group">
            <button class="vs-graph-filter-btn ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">
              All (${summary.totalSteps})
            </button>
            <button class="vs-graph-filter-btn ${currentFilter === 'dependent' ? 'active' : ''}" data-filter="dependent">
              Dependent (${summary.dependentSteps})
            </button>
            ${
              summary.independentSteps > 0
                ? `<button class="vs-graph-filter-btn ${currentFilter === 'independent' ? 'active' : ''}" data-filter="independent">
                    Independent (${summary.independentSteps})
                  </button>`
                : ''
            }
          </div>
        </div>

        <div class="vs-graph-top-right">
          <div class="vs-graph-filter-group vs-graph-mode-toggle" role="group" aria-label="Graph View Mode">
            <button class="vs-graph-mode-btn ${graphViewMode === 'log' ? 'active' : ''}" data-mode="log" title="Log mode: highlight actual executed log steps and path">
              Log
            </button>
            <button class="vs-graph-mode-btn ${graphViewMode === 'debug' ? 'active' : ''}" data-mode="debug" title="Debug mode: hover step to highlight input (green) & output (blue) dependencies">
              Debug
            </button>
          </div>
        </div>
      </div>

      <!-- Canvas Viewport -->
      <div class="vs-graph-viewport" id="vs-graph-viewport">
        <div class="vs-graph-transform-layer" id="vs-graph-transform-layer">
          <svg class="vs-graph-svg" id="vs-graph-svg"></svg>
          <div class="vs-graph-nodes-layer" id="vs-graph-nodes-layer"></div>
        </div>
      </div>

      <!-- Floating Bottom Zoom & Notes Capsule (native viaSocket styling) -->
      <div class="vs-graph-bottom-controls">
        <div class="flex items-center gap-1">
          <div role="group" class="MuiButtonGroup-root MuiButtonGroup-pill MuiButtonGroup-horizontal MuiButtonGroup-colorPrimary border border-[var(--col-border)]" data-testid="zoom-controls">
            <!-- Zoom Out -->
            <button class="MuiButtonBase-root MuiButtonGroup-grouped MuiButtonGroup-groupedHorizontal MuiButtonGroup-groupedPill MuiButtonGroup-groupedPillHorizontal MuiButtonGroup-groupedPillPrimary MuiButton-root MuiButton-pill MuiButton-pillPrimary MuiButton-sizeMedium MuiButton-pillSizeMedium MuiButton-colorPrimary !px-2 MuiButtonGroup-firstButton" tabindex="0" type="button" data-testid="zoom-out-button" id="vs-zoom-out" aria-label="Zoom Out" title="Zoom Out">
              <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeSmall" focusable="false" aria-hidden="true" viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor;"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14M7 9h5v1H7z"></path></svg>
            </button>

            <!-- Zoom Level % -->
            <p class="MuiTypography-root MuiTypography-body2 vs-graph-zoom-level" id="vs-zoom-level">${Math.round(zoom * 100)}%</p>

            <!-- Zoom In -->
            <button class="MuiButtonBase-root MuiButtonGroup-grouped MuiButtonGroup-groupedHorizontal MuiButtonGroup-groupedPill MuiButtonGroup-groupedPillHorizontal MuiButtonGroup-groupedPillPrimary MuiButton-root MuiButton-pill MuiButton-pillPrimary MuiButton-sizeMedium MuiButton-pillSizeMedium MuiButton-colorPrimary !px-2 MuiButtonGroup-middleButton" tabindex="0" type="button" data-testid="zoom-in-button" id="vs-zoom-in" aria-label="Zoom In" title="Zoom In">
              <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeSmall" focusable="false" aria-hidden="true" viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor;"><path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14"></path><path d="M12 10h-2v2H9v-2H7V9h2V7h1v2h2z"></path></svg>
            </button>

            <div class="MuiDivider-root MuiDivider-fullWidth MuiDivider-vertical MuiDivider-flexItem" role="separator" aria-orientation="vertical"></div>

            <!-- Fit to Screen / Zoom -->
            <button class="MuiButtonBase-root MuiButtonGroup-grouped MuiButtonGroup-groupedHorizontal MuiButtonGroup-groupedPill MuiButtonGroup-groupedPillHorizontal MuiButtonGroup-groupedPillPrimary MuiButton-root MuiButton-pill MuiButton-pillPrimary MuiButton-sizeMedium MuiButton-pillSizeMedium MuiButton-colorPrimary !px-2 MuiButtonGroup-middleButton" tabindex="0" type="button" data-testid="zoom-fit-button" id="vs-zoom-fit" aria-label="Fit to Screen" title="Fit to Screen">
              <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeSmall" focusable="false" aria-hidden="true" viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor;"><path d="M17 4h3c1.1 0 2 .9 2 2v2h-2V6h-3zM4 8V6h3V4H4c-1.1 0-2 .9-2 2v2zm16 8v2h-3v2h3c1.1 0 2-.9 2-2v-2zM7 18H4v-2H2v2c0 1.1.9 2 2 2h3zM18 8H6v8h12z"></path></svg>
            </button>

            <div class="MuiDivider-root MuiDivider-fullWidth MuiDivider-vertical MuiDivider-flexItem" role="separator" aria-orientation="vertical"></div>

            <!-- Notes / Flow Document -->
            <button class="MuiButtonBase-root MuiButtonGroup-grouped MuiButtonGroup-groupedHorizontal MuiButtonGroup-groupedPill MuiButtonGroup-groupedPillHorizontal MuiButtonGroup-groupedPillPrimary MuiButton-root MuiButton-pill MuiButton-pillPrimary MuiButton-sizeMedium MuiButton-pillSizeMedium MuiButton-colorPrimary !px-2 MuiButtonGroup-lastButton" tabindex="0" type="button" data-testid="flow-document-button" id="vs-notes-btn" aria-label="Flow Document" title="Flow Document / Notes">
              <svg class="MuiSvgIcon-root MuiSvgIcon-fontSizeSmall" focusable="false" aria-hidden="true" viewBox="0 0 24 24" style="width:18px;height:18px;fill:currentColor;"><path d="M14 19.88V22h2.12l5.17-5.17-2.12-2.12zM20 8l-6-6H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H12v-2.95l8-8zm-7 1V3.5L18.5 9zm9.71 5-.71-.71a.996.996 0 0 0-1.41 0l-.71.71L22 16.12l.71-.71c.39-.39.39-1.02 0-1.41"></path></svg>
            </button>
          </div>
        </div>
      </div>
    `

    // Wire listeners
    overlayEl.querySelectorAll('.vs-graph-filter-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const filter = (e.currentTarget as HTMLElement).getAttribute('data-filter') as 'all' | 'dependent' | 'independent'
        if (filter && filter !== currentFilter) {
          currentFilter = filter
          overlayEl?.querySelectorAll('.vs-graph-filter-btn').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-filter') === filter)
          })
          layoutAndRenderNodes()
        }
      })
    })

    overlayEl.querySelectorAll('.vs-graph-mode-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const mode = (e.currentTarget as HTMLElement).getAttribute('data-mode') as 'log' | 'debug'
        if (mode && mode !== graphViewMode) {
          graphViewMode = mode
          overlayEl?.querySelectorAll('.vs-graph-mode-btn').forEach((b) => {
            b.classList.toggle('active', b.getAttribute('data-mode') === mode)
          })
          overlayEl?.classList.toggle('vs-graph-mode-debug', mode === 'debug')
          if (mode === 'log') {
            unlockActivePaths(true)
            clearHighlights()
          }
        }
      })
    })
    overlayEl.classList.toggle('vs-graph-mode-debug', graphViewMode === 'debug')

    overlayEl.querySelector('#vs-zoom-in')?.addEventListener('click', () => setZoom(zoom * 1.15))
    overlayEl.querySelector('#vs-zoom-out')?.addEventListener('click', () => setZoom(zoom / 1.15))
    overlayEl.querySelector('#vs-zoom-fit')?.addEventListener('click', () => {
      fitView(true)
    })
    overlayEl.querySelector('#vs-notes-btn')?.addEventListener('click', () => {
      const nativeNotes = document.querySelector<HTMLElement>('[data-testid="flow-document-button"]')
      nativeNotes?.click()
    })

    const viewport = overlayEl.querySelector('#vs-graph-viewport') as HTMLElement
    setupCanvasInteractions(viewport)

    overlayEl.classList.toggle('vs-graph-overview-mode', zoom < OVERVIEW_ZOOM_THRESHOLD)
    layoutAndRenderNodes()
    updateTransform()
  }

  const OVERVIEW_ZOOM_THRESHOLD = 0.35
  const MIN_ZOOM = 0.02

  function setZoom(newZoom: number, originX?: number, originY?: number): void {
    const prevOverview = zoom < OVERVIEW_ZOOM_THRESHOLD
    const clamped = Math.max(MIN_ZOOM, Math.min(2.0, newZoom))
    const nextOverview = clamped < OVERVIEW_ZOOM_THRESHOLD

    const viewport = overlayEl?.querySelector('#vs-graph-viewport') as HTMLElement | null
    const rect = viewport ? viewport.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight }
    const ax = originX !== undefined ? originX : rect.width / 2
    const ay = originY !== undefined ? originY : rect.height / 2

    let anchorCard: HTMLElement | null = null
    let anchorRelX = 0.5
    let anchorRelY = 0.5
    if (prevOverview !== nextOverview && overlayEl) {
      const wx = (ax - pan.x) / zoom
      const wy = (ay - pan.y) / zoom
      const cards = Array.from(overlayEl.querySelectorAll<HTMLElement>('.vs-graph-card'))
      let bestDistSq = Infinity
      for (const c of cards) {
        const l = parseFloat(c.style.left) || 0
        const t = parseFloat(c.style.top) || 0
        const w = c.offsetWidth || 108
        const h = c.offsetHeight || 108
        if (wx >= l && wx <= l + w && wy >= t && wy <= t + h) {
          anchorCard = c
          anchorRelX = (wx - l) / w
          anchorRelY = (wy - t) / h
          break
        }
        const cx = l + w / 2
        const cy = t + h / 2
        const dSq = (cx - wx) * (cx - wx) + (cy - wy) * (cy - wy)
        if (dSq < bestDistSq) {
          bestDistSq = dSq
          anchorCard = c
        }
      }
    }

    const ratio = clamped / zoom
    pan.x = ax - (ax - pan.x) * ratio
    pan.y = ay - (ay - pan.y) * ratio
    zoom = clamped

    if (overlayEl) {
      overlayEl.classList.toggle('vs-graph-overview-mode', nextOverview)
    }
    if (prevOverview !== nextOverview) {
      reflowNodePositions()
      if (anchorCard) {
        const nl = parseFloat(anchorCard.style.left) || 0
        const nt = parseFloat(anchorCard.style.top) || 0
        const nw = anchorCard.offsetWidth || 360
        const nh = anchorCard.offsetHeight || 180
        const newWx = nl + anchorRelX * nw
        const newWy = nt + anchorRelY * nh
        pan.x = ax - newWx * zoom
        pan.y = ay - newWy * zoom
      }
    }
    updateTransform()
  }

  let lastRenderedZoomText = ''

  function updateTransform(): void {
    const layer = overlayEl?.querySelector('#vs-graph-transform-layer') as HTMLElement | null
    if (layer) {
      layer.style.transform = `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
    }
    const zoomText = `${Math.round(zoom * 100)}%`
    if (zoomText !== lastRenderedZoomText) {
      lastRenderedZoomText = zoomText
      const zoomPill = overlayEl?.querySelector('#vs-zoom-level')
      if (zoomPill) {
        zoomPill.textContent = zoomText
      }
    }
  }

  function setupCanvasInteractions(viewport: HTMLElement): void {
    canvasAbortController?.abort()
    canvasAbortController = new AbortController()
    const { signal } = canvasAbortController

    let isZooming = false
    let zoomIdleTimer: number | null = null
    let wheelRafId: number | null = null
    let pendingWheelFactor = 1
    let pendingClientX = 0
    let pendingClientY = 0

    viewport.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return
      const target = e.target as HTMLElement | null
      if (
        !target ||
        target.closest('.vs-graph-card') ||
        target.closest('.vs-graph-independent-lane') ||
        target.closest('.vs-graph-modal-backdrop') ||
        target.closest('button') ||
        target.closest('.vs-graph-top-bar')
      ) return
      isDragging = true
      hasDragged = false
      dragStart = { x: e.clientX, y: e.clientY }
      panStart = { x: pan.x, y: pan.y }
      viewport.classList.add('is-panning')
    })

    window.addEventListener(
      'mousemove',
      (e) => {
        if (!isGraphActive || !isDragging) return
        if (e.buttons !== 1) {
          isDragging = false
          viewport.classList.remove('is-panning')
          return
        }
        const dx = e.clientX - dragStart.x
        const dy = e.clientY - dragStart.y
        if (!hasDragged && Math.hypot(dx, dy) > 4) {
          hasDragged = true
        }
        pan.x = panStart.x + dx
        pan.y = panStart.y + dy
        updateTransform()
      },
      { signal }
    )

    window.addEventListener(
      'mouseup',
      () => {
        if (isDragging) {
          isDragging = false
          viewport.classList.remove('is-panning')
          if (hasDragged) {
            setTimeout(() => {
              hasDragged = false
            }, 50)
          }
        }
      },
      { signal }
    )

    let hoverRafId: number | null = null
    let lastMouseClientX = 0
    let lastMouseClientY = 0
    let lastHoveredIfGroup: HTMLElement | null = null

    viewport.addEventListener('mousemove', (e) => {
      if (isDragging || isZooming) return
      lastMouseClientX = e.clientX
      lastMouseClientY = e.clientY

      if (hoverRafId === null) {
        hoverRafId = window.requestAnimationFrame(() => {
          hoverRafId = null
          if (isDragging || isZooming) return
          const vpRect = viewport.getBoundingClientRect()
          const wx = (lastMouseClientX - vpRect.left - pan.x) / zoom
          const wy = (lastMouseClientY - vpRect.top - pan.y) / zoom
          const pad = 4 / zoom
          const padTop = 12 / zoom

          // Glow innermost if-condition boundary under pointer using world coords (zero layout reflow)
          const allIfGroups = viewport.querySelectorAll<HTMLElement>('.vs-graph-if-group')
          let innermostGroup: HTMLElement | null = null
          let bestLevel = -1
          let bestArea = Infinity
          for (const g of allIfGroups) {
            const gl = parseFloat(g.style.left) || 0
            const gt = parseFloat(g.style.top) || 0
            const gw = parseFloat(g.style.width) || 0
            const gh = parseFloat(g.style.height) || 0
            if (wx >= gl - pad && wx <= gl + gw + pad && wy >= gt - padTop && wy <= gt + gh + pad) {
              const lvl = parseInt(g.getAttribute('data-if-level') || '0', 10)
              const area = gw * gh
              if (lvl > bestLevel || (lvl === bestLevel && area < bestArea)) {
                bestLevel = lvl
                bestArea = area
                innermostGroup = g
              }
            }
          }
          if (innermostGroup !== lastHoveredIfGroup) {
            if (lastHoveredIfGroup) lastHoveredIfGroup.classList.remove('vs-if-group-hovered')
            if (innermostGroup) innermostGroup.classList.add('vs-if-group-hovered')
            lastHoveredIfGroup = innermostGroup
          }
        })
      }

      if (lockedState) return
      const target = e.target as HTMLElement | SVGElement | null
      const isOverPath = Boolean(target?.closest?.('.vs-graph-path, .vs-graph-path-hitarea'))
      if (!isOverPath) {
        if (hoveredConn) {
          hoveredConn = null
          hideTooltip()
          clearHighlights()
        }
      }
    })

    viewport.addEventListener('mouseleave', () => {
      if (hoverRafId !== null) {
        window.cancelAnimationFrame(hoverRafId)
        hoverRafId = null
      }
      if (lastHoveredIfGroup) {
        lastHoveredIfGroup.classList.remove('vs-if-group-hovered')
        lastHoveredIfGroup = null
      }
      viewport.querySelectorAll<HTMLElement>('.vs-graph-if-group.vs-if-group-hovered').forEach((g) => {
        g.classList.remove('vs-if-group-hovered')
      })
      if (lockedState) return
      hoveredConn = null
      hoveredKeyInfo = null
      hideTooltip()
      clearHighlights()
    })

    viewport.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        pendingWheelFactor *= Math.exp(-e.deltaY * 0.0018)
        pendingClientX = e.clientX
        pendingClientY = e.clientY

        isZooming = true
        overlayEl?.classList.add('vs-is-zooming')
        if (zoomIdleTimer !== null) window.clearTimeout(zoomIdleTimer)
        zoomIdleTimer = window.setTimeout(() => {
          isZooming = false
          overlayEl?.classList.remove('vs-is-zooming')
          zoomIdleTimer = null
        }, 140)

        if (wheelRafId === null) {
          wheelRafId = window.requestAnimationFrame(() => {
            wheelRafId = null
            const factor = pendingWheelFactor
            pendingWheelFactor = 1
            const rect = viewport.getBoundingClientRect()
            const mouseX = pendingClientX - rect.left
            const mouseY = pendingClientY - rect.top
            setZoom(zoom * factor, mouseX, mouseY)
          })
        }
      },
      { passive: false }
    )

    viewport.addEventListener('click', (e) => {
      if (hasDragged) {
        hasDragged = false
        return
      }
      const target = e.target as HTMLElement | null
      if (
        lockedState &&
        target &&
        !target.closest('.vs-graph-card') &&
        !target.closest('.vs-graph-lock-pill') &&
        !target.closest('.vs-graph-modal')
      ) {
        unlockActivePaths(true)
      }
    })
  }

  function animateTransform(durationMs = 250): void {
    const layer = overlayEl?.querySelector('#vs-graph-transform-layer') as HTMLElement | null
    if (!layer) return
    layer.style.transition = `transform ${durationMs}ms cubic-bezier(0.16, 1, 0.3, 1)`
    updateTransform()
    setTimeout(() => {
      if (layer) layer.style.transition = ''
    }, durationMs + 20)
  }

  function ensureLogsDrawerZIndex(): void {
    if (!isGraphActive) return
    const poppers = document.querySelectorAll<HTMLElement>('.MuiPopper-root')
    poppers.forEach((popper) => {
      if (
        popper.querySelector('[data-testid="logs-list-container"]') ||
        popper.querySelector('[data-testid="logs-slider-card"]') ||
        popper.querySelector('input[placeholder*="history" i]') ||
        popper.querySelector('input[placeholder*="search" i]') ||
        popper.classList.contains('z-[50]')
      ) {
        popper.style.setProperty('z-index', '260', 'important')
      }
    })

    const nativeChipContainer = document.querySelector<HTMLElement>('[data-testid="workflow-navbar-logs-time-chip-container"]')
    if (nativeChipContainer) {
      nativeChipContainer.style.setProperty('z-index', '260', 'important')
    }

    // In &AIFlow=true, workflow-view-tabs lives inside contentBox (children[1]); keep its floating bar above the overlay.
    const tabsBar = document.querySelector('[data-testid="workflow-view-tabs"]')?.closest('.z-20') as HTMLElement | null
    if (tabsBar && document.getElementById('flow-page-box')?.children[1]?.contains(tabsBar)) {
      tabsBar.style.setProperty('z-index', '260', 'important')
    }
  }

  function resetLogsDrawerZIndex(): void {
    const poppers = document.querySelectorAll<HTMLElement>('.MuiPopper-root')
    poppers.forEach((popper) => {
      if (
        popper.querySelector('[data-testid="logs-list-container"]') ||
        popper.querySelector('[data-testid="logs-slider-card"]') ||
        popper.querySelector('input[placeholder*="history" i]') ||
        popper.querySelector('input[placeholder*="search" i]') ||
        popper.classList.contains('z-[50]')
      ) {
        popper.style.removeProperty('z-index')
      }
    })

    const nativeChipContainer = document.querySelector<HTMLElement>('[data-testid="workflow-navbar-logs-time-chip-container"]')
    if (nativeChipContainer) {
      nativeChipContainer.style.removeProperty('z-index')
    }

    const tabsBar = document.querySelector('[data-testid="workflow-view-tabs"]')?.closest('.z-20') as HTMLElement | null
    if (tabsBar) {
      tabsBar.style.removeProperty('z-index')
    }
  }

  function getLogsHistoryDrawer(): HTMLElement | null {
    const container = (document.querySelector('[data-testid="logs-popover-container"]') ||
      document.querySelector('input[placeholder*="History"]')?.closest('.MuiPaper-root, .MuiBox-root, .MuiPopper-root') ||
      document.querySelector('[data-testid="logs-list-container"]')?.closest('.MuiPaper-root, .MuiBox-root, .MuiPopper-root') ||
      document.querySelector('[data-testid="logs-slider-card"]')) as HTMLElement | null

    if (container && container.offsetWidth > 0 && container.offsetHeight > 0) {
      return container
    }
    return null
  }

  function fitView(animated = false): void {
    const viewport = overlayEl?.querySelector('#vs-graph-viewport') as HTMLElement | null
    if (!viewport || !currentGraphData) return

    const rect = viewport.getBoundingClientRect()
    const padding = 60

    const measureCardsBounds = () => {
      const list = Array.from(overlayEl?.querySelectorAll('.vs-graph-card') || [])
      let bMinX = Infinity
      let bMinY = Infinity
      let bMaxX = -Infinity
      let bMaxY = -Infinity
      for (const card of list) {
        const el = card as HTMLElement
        const left = parseFloat(el.style.left) || 0
        const top = parseFloat(el.style.top) || 0
        const width = el.offsetWidth || 108
        const height = el.offsetHeight || 108
        bMinX = Math.min(bMinX, left)
        bMinY = Math.min(bMinY, top)
        bMaxX = Math.max(bMaxX, left + width)
        bMaxY = Math.max(bMaxY, top + height)
      }
      return {
        count: list.length,
        minX: bMinX,
        minY: bMinY,
        width: bMaxX - bMinX,
        height: bMaxY - bMinY,
      }
    }

    const initialBounds = measureCardsBounds()
    if (initialBounds.count === 0) return

    const graphWidth = initialBounds.width
    const graphHeight = initialBounds.height
    if (graphWidth <= 0 || graphHeight <= 0) return

    const historyDrawer = getLogsHistoryDrawer()
    const isHistoryDrawerOpen = !!historyDrawer
    const drawerRight = isHistoryDrawerOpen ? historyDrawer.getBoundingClientRect().right : 0
    const availableLeft = drawerRight > 0 ? drawerRight + 24 : 0
    const availableWidth = Math.max(300, rect.width - availableLeft)

    const scaleX = (availableWidth - padding * 2) / graphWidth
    const scaleY = (rect.height - padding * 2) / graphHeight
    const targetZoom = Math.max(MIN_ZOOM, Math.min(1.0, Math.min(scaleX, scaleY)))
    const prevOverview = zoom < OVERVIEW_ZOOM_THRESHOLD
    const wasOverviewClass = overlayEl?.classList.contains('vs-graph-overview-mode') ?? false
    const nextOverview = targetZoom < OVERVIEW_ZOOM_THRESHOLD

    zoom = targetZoom
    if (overlayEl) {
      overlayEl.classList.toggle('vs-graph-overview-mode', nextOverview)
    }
    if (prevOverview !== nextOverview || wasOverviewClass !== nextOverview) {
      reflowNodePositions()
      const updated = measureCardsBounds()
      if (updated.count > 0 && updated.width > 0 && updated.height > 0) {
        const sx2 = (availableWidth - padding * 2) / updated.width
        const sy2 = (rect.height - padding * 2) / updated.height
        const maxAllowedZoom = nextOverview ? OVERVIEW_ZOOM_THRESHOLD - 0.01 : 1.0
        zoom = Math.max(MIN_ZOOM, Math.min(maxAllowedZoom, Math.min(sx2, sy2)))
        const finalOverview = zoom < OVERVIEW_ZOOM_THRESHOLD
        if (overlayEl) {
          overlayEl.classList.toggle('vs-graph-overview-mode', finalOverview)
        }
        if (finalOverview !== nextOverview) {
          reflowNodePositions()
          const settled = measureCardsBounds()
          if (settled.count > 0 && settled.width > 0 && settled.height > 0) {
            const sx3 = (availableWidth - padding * 2) / settled.width
            const sy3 = (rect.height - padding * 2) / settled.height
            zoom = Math.max(MIN_ZOOM, Math.min(finalOverview ? OVERVIEW_ZOOM_THRESHOLD - 0.01 : 1.0, Math.min(sx3, sy3)))
            pan.x = availableLeft + (availableWidth - settled.width * zoom) / 2 - settled.minX * zoom
            pan.y = (rect.height - settled.height * zoom) / 2 - settled.minY * zoom
          }
        } else {
          pan.x = availableLeft + (availableWidth - updated.width * zoom) / 2 - updated.minX * zoom
          pan.y = (rect.height - updated.height * zoom) / 2 - updated.minY * zoom
        }
      }
    } else {
      pan.x = availableLeft + (availableWidth - graphWidth * zoom) / 2 - initialBounds.minX * zoom
      pan.y = (rect.height - graphHeight * zoom) / 2 - initialBounds.minY * zoom
    }

    if (animated) {
      animateTransform(250)
    } else {
      updateTransform()
    }
  }

  function layoutAndRenderNodes(): void {
    if (!currentGraphData || !overlayEl) return
    overlayEl.classList.remove('has-debug-hover')
    overlayEl.classList.toggle('vs-graph-overview-mode', zoom < OVERVIEW_ZOOM_THRESHOLD)
    overlayEl.classList.toggle(
      'vs-graph-large-flow',
      currentGraphData.steps.length > 60 || currentGraphData.connections.length > 100
    )
    const { trigger, steps } = currentGraphData
    const nodesLayer = overlayEl.querySelector('#vs-graph-nodes-layer') as HTMLElement
    nodesLayer.innerHTML = ''

    if (currentFilter === 'independent' && !steps.some((s) => s.isIndependent)) {
      currentFilter = 'all'
      overlayEl.querySelectorAll('.vs-graph-filter-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-filter') === 'all')
      })
    }

    let visibleSteps = steps
    if (currentFilter === 'dependent') {
      visibleSteps = steps.filter((s) => !s.isIndependent)
    } else if (currentFilter === 'independent') {
      visibleSteps = steps.filter((s) => s.isIndependent)
    }

    const dependentSteps = visibleSteps.filter((s) => !s.isIndependent)
    const independentSteps = visibleSteps.filter((s) => s.isIndependent)

    const COLUMN_WIDTH = 450
    const START_X = 60
    const START_Y = 80
    const CARD_GAP_Y = 32

    const ifGroupNodes = visibleSteps.filter((s) => (s.type === 'ifBlock' || s.type === 'if') && !s.parentIfSlug)
    const ifOwnerSlugs = new Set(ifGroupNodes.map((n) => n.slugName))
    const useGroupedIfLayout = ifGroupNodes.length > 0

    const columns: Map<number, FlowGraphNode[]> = new Map()
    if (trigger && currentFilter !== 'independent') {
      columns.set(0, [trigger])
    }

    const topDependentSteps = useGroupedIfLayout
      ? dependentSteps.filter((s) => !s.parentIfSlug && !ifOwnerSlugs.has(s.slugName))
      : dependentSteps
    const topIndependentSteps = (
      useGroupedIfLayout
        ? independentSteps.filter((s) => !s.parentIfSlug && !ifOwnerSlugs.has(s.slugName))
        : independentSteps
    ).slice().sort((a, b) => (a.flowOrderIndex ?? 9999) - (b.flowOrderIndex ?? 9999))

    let maxTopDepth = 0
    for (const step of topDependentSteps) {
      const col = step.stageIndex !== undefined ? step.stageIndex : Math.max(1, step.depth)
      maxTopDepth = Math.max(maxTopDepth, col)
      const list = columns.get(col) || []
      list.push(step)
      columns.set(col, list)
    }

    let maxGraphY = START_Y

    for (const [colIndex, colNodes] of columns.entries()) {
      colNodes.sort((a, b) => {
        const aIsIf = a.type === 'ifBlock' || a.type === 'if' ? 0 : a.type === 'break' ? 2 : 1
        const bIsIf = b.type === 'ifBlock' || b.type === 'if' ? 0 : b.type === 'break' ? 2 : 1
        return aIsIf - bIsIf
      })
      const colX = START_X + colIndex * COLUMN_WIDTH
      let currentY = START_Y

      for (const node of colNodes) {
        const card = createNodeCard(node)
        card.setAttribute('data-col', String(colIndex))
        const isRhombus = node.type === 'ifBlock' || node.type === 'if'
        const isCircle = node.type === 'delay'
        const isBreak = node.type === 'break'
        const nodeWidth = isRhombus ? 224 : isCircle ? 164 : isBreak ? 148 : 360
        const xOffset = Math.max(0, (360 - nodeWidth) / 2)
        card.style.left = `${colX + xOffset}px`
        card.style.top = `${currentY}px`
        nodesLayer.appendChild(card)

        const inHeight = node.inputs.length > 0 ? 25 + node.inputs.length * 27 : 0
        const outHeight = node.outputs.length > 0 ? 25 + node.outputs.length * 27 : 0
        const estimatedHeight = isRhombus
          ? 224
          : isCircle
            ? 164
            : isBreak
              ? 148
              : Math.max(90, 48 + inHeight + outHeight)
        currentY += estimatedHeight + CARD_GAP_Y
      }

      maxGraphY = Math.max(maxGraphY, currentY)
    }

    if (useGroupedIfLayout) {
      const ifStartX = START_X + (maxTopDepth + 1) * COLUMN_WIDTH
      let groupY = START_Y
      let globalColorCursor = 0

      const pickDistinctColor = (parentColor: number | null, prevSiblingColor: number | null): number => {
        for (let offset = 0; offset < 7; offset++) {
          const cand = (globalColorCursor + offset) % 7
          if (cand !== parentColor && cand !== prevSiblingColor) {
            globalColorCursor = (cand + 1) % 7
            return cand
          }
        }
        const fallback = globalColorCursor % 7
        globalColorCursor = (globalColorCursor + 1) % 7
        return fallback
      }

      const renderIfGroupRecursive = (
        ifNode: FlowGraphNode,
        level: number,
        gx: number,
        gy: number,
        colorIdx: number,
        parentGroupSlug?: string
      ): void => {
        const groupSlug = ifNode.slugName
        const isGroupNotRun = ifNode.hasRun === false || ifNode.conditionResult === false
        const groupEl = document.createElement('div')
        groupEl.className = `vs-graph-if-group vs-if-color-${colorIdx}${ifNode.isElseBlock ? ' vs-if-else-group' : ''}${isGroupNotRun ? ' vs-if-group-not-run' : ''}`
        groupEl.setAttribute('data-if-group', groupSlug)
        groupEl.setAttribute('data-if-level', String(level))
        if (ifNode.ifGroupId) {
          groupEl.setAttribute('data-if-group-id', ifNode.ifGroupId)
        }
        if (level === 0) {
          const stageCol = ifNode.stageIndex ?? (maxTopDepth + 1)
          groupEl.setAttribute('data-if-stage-col', String(stageCol))
        }
        if (ifNode.subStageIndex !== undefined) {
          groupEl.setAttribute('data-if-substage', String(ifNode.subStageIndex))
        }
        if (parentGroupSlug) {
          groupEl.setAttribute('data-parent-if-group', parentGroupSlug)
        }
        groupEl.style.left = `${gx}px`
        groupEl.style.top = `${gy}px`

        const header = document.createElement('div')
        header.className = 'vs-graph-if-group-header'
        const headerKind = ifNode.isElseBlock
          ? (level > 0 ? `NESTED ELSE (L${level + 1})` : 'ELSE')
          : (level > 0 ? `NESTED IF (L${level + 1})` : 'IF CONDITION')
        header.innerHTML = ifNode.isElseBlock
          ? `<span>${headerKind}</span><span style="color: var(--vs-g-text-secondary, #64748b); font-weight: 500;">Fallback</span>`
          : `<span>${headerKind}</span><span style="color: var(--vs-g-text-primary, #1f2328)">${escapeHtml(ifNode.title)}</span>`
        groupEl.appendChild(header)
        nodesLayer.appendChild(groupEl)

        const ifCard = createNodeCard(ifNode)
        ifCard.setAttribute('data-if-member', groupSlug)
        ifCard.setAttribute('data-if-role', 'condition')
        ifCard.style.left = `${gx + 28}px`
        ifCard.style.top = `${gy + 36}px`
        nodesLayer.appendChild(ifCard)

        const children = visibleSteps.filter((s) => s.parentIfSlug === groupSlug)
        const childIfNodes = children.filter((c) => c.type === 'ifBlock' || c.type === 'if')
        const nonIfChildren = children.filter((c) => c.type !== 'ifBlock' && c.type !== 'if')

        const innerIndependent = nonIfChildren.filter(
          (c) =>
            c.type !== 'break' &&
            c.inputs.length === 0 &&
            !nonIfChildren.some((other) => other.upstreamSlugs.includes(c.slugName))
        )
        const innerIndepSet = new Set(innerIndependent.map((c) => c.slugName))
        const innerDependent = nonIfChildren.filter((c) => !innerIndepSet.has(c.slugName))

        const innerStartX = gx + 28 + 224 + 80
        let nextInnerY = gy + 36

        if (innerDependent.length > 0) {
          const minChildDepth = Math.min(...innerDependent.map((c) => c.depth))
          const relCols = new Map<number, FlowGraphNode[]>()
          for (const c of innerDependent) {
            const rel = c.subStageIndex !== undefined ? c.subStageIndex : Math.max(0, c.depth - minChildDepth)
            const list = relCols.get(rel) || []
            list.push(c)
            relCols.set(rel, list)
          }
          for (const [relCol, list] of relCols.entries()) {
            let cy = gy + 36
            const cx = innerStartX + relCol * 420
            for (const c of list) {
              const card = createNodeCard(c)
              card.setAttribute('data-if-member', groupSlug)
              card.setAttribute('data-rel-col', String(relCol))
              card.style.left = `${cx}px`
              card.style.top = `${cy}px`
              nodesLayer.appendChild(card)
              cy += (c.type === 'break' ? 64 : 160) + 24
            }
            nextInnerY = Math.max(nextInnerY, cy)
          }
        }

        if (innerIndependent.length > 0) {
          const subLabel = document.createElement('div')
          subLabel.className = 'vs-graph-if-sublabel'
          subLabel.setAttribute('data-if-sublabel', groupSlug)
          subLabel.textContent = 'Independent Steps'
          subLabel.style.left = `${innerStartX}px`
          subLabel.style.top = `${nextInnerY + 12}px`
          nodesLayer.appendChild(subLabel)

          let ix = innerStartX
          for (const c of innerIndependent) {
            const card = createNodeCard(c)
            card.setAttribute('data-if-member', groupSlug)
            card.setAttribute('data-if-indep', 'true')
            card.style.left = `${ix}px`
            card.style.top = `${nextInnerY + 32}px`
            nodesLayer.appendChild(card)
            ix += 390
          }
          nextInnerY += 200
        }

        let prevChildColor: number | null = null
        for (const childIf of childIfNodes) {
          const childColor = pickDistinctColor(colorIdx, prevChildColor)
          prevChildColor = childColor
          renderIfGroupRecursive(childIf, level + 1, innerStartX, nextInnerY + 24, childColor, groupSlug)
          nextInnerY += 300
        }
      }

      let prevTopColor: number | null = null
      for (const ifNode of ifGroupNodes) {
        const topColor = pickDistinctColor(null, prevTopColor)
        prevTopColor = topColor
        renderIfGroupRecursive(ifNode, 0, ifStartX, groupY, topColor)
        groupY += 320
      }
      maxGraphY = Math.max(maxGraphY, groupY)
    }

    if (topIndependentSteps.length > 0) {
      const indepSectionY = maxGraphY + 40
      const sectionWidth = Math.max(750, topIndependentSteps.length * (COLUMN_WIDTH - 50) + 40)
      const sectionHeight = 320

      const lane = document.createElement('div')
      lane.className = 'vs-graph-independent-lane'
      lane.style.left = `${START_X}px`
      lane.style.top = `${indepSectionY}px`
      lane.style.width = `${sectionWidth}px`
      lane.style.height = `${sectionHeight}px`

      const label = document.createElement('div')
      label.className = 'vs-graph-lane-header'
      label.innerHTML = `<span>Independent Steps (Run standalone / 0 upstream dependencies)</span>`
      lane.appendChild(label)
      nodesLayer.appendChild(lane)

      let indepX = START_X + 24
      const indepY = indepSectionY + 26
      for (const step of topIndependentSteps) {
        const card = createNodeCard(step)
        card.setAttribute('data-independent', 'true')
        card.style.left = `${indepX}px`
        card.style.top = `${indepY}px`
        nodesLayer.appendChild(card)
        indepX += 380
      }
    }

    reflowNodePositions()
  }

  function reflowNodePositions(): void {
    if (!overlayEl || !currentGraphData) return
    const nodesLayer = overlayEl.querySelector('#vs-graph-nodes-layer') as HTMLElement | null
    if (!nodesLayer) return
    const isOverview = zoom < OVERVIEW_ZOOM_THRESHOLD

    // Batch-read all card dimensions and index groups once before writing any styles (avoids layout thrashing)
    const allCards = Array.from(nodesLayer.querySelectorAll<HTMLElement>('.vs-graph-card'))
    const cardSizeMap = new Map<HTMLElement, { w: number; h: number }>()
    const cardsByIfMember = new Map<string, HTMLElement[]>()
    const colCardsMap = new Map<number, HTMLElement[]>()
    const indepLaneCards: HTMLElement[] = []

    for (const card of allCards) {
      cardSizeMap.set(card, { w: card.offsetWidth, h: card.offsetHeight })
      const colAttr = card.getAttribute('data-col')
      if (colAttr !== null) {
        const col = parseInt(colAttr || '0', 10)
        if (!colCardsMap.has(col)) colCardsMap.set(col, [])
        colCardsMap.get(col)!.push(card)
      }
      if (card.getAttribute('data-independent') === 'true') {
        indepLaneCards.push(card)
      }
      const memberAttr = card.getAttribute('data-if-member')
      if (memberAttr) {
        if (!cardsByIfMember.has(memberAttr)) cardsByIfMember.set(memberAttr, [])
        cardsByIfMember.get(memberAttr)!.push(card)
      }
    }

    const getCardSize = (el: HTMLElement, defW: number, defH: number) => {
      const s = cardSizeMap.get(el)
      return { w: (s && s.w) || defW, h: (s && s.h) || defH }
    }

    const allIfGroups = Array.from(nodesLayer.querySelectorAll<HTMLElement>('.vs-graph-if-group'))
    const topIfGroups: HTMLElement[] = []
    const childGroupsByParent = new Map<string, HTMLElement[]>()
    for (const g of allIfGroups) {
      const parentSlug = g.getAttribute('data-parent-if-group')
      if (!parentSlug) {
        topIfGroups.push(g)
      } else {
        if (!childGroupsByParent.has(parentSlug)) childGroupsByParent.set(parentSlug, [])
        childGroupsByParent.get(parentSlug)!.push(g)
      }
    }

    const subLabelByGroup = new Map<string, HTMLElement>()
    nodesLayer.querySelectorAll<HTMLElement>('.vs-graph-if-sublabel[data-if-sublabel]').forEach((lbl) => {
      const slug = lbl.getAttribute('data-if-sublabel')
      if (slug) subLabelByGroup.set(slug, lbl)
    })

    const baseStartY = 80

    const multiSpanCount = currentGraphData.connections.filter((c) => {
      const fromDepth = c.fromSlug === 'trigger' ? 0 : (currentGraphData?.steps.find((s) => s.slugName === c.fromSlug)?.depth ?? 1)
      const toDepth = currentGraphData?.steps.find((s) => s.slugName === c.toSlug)?.depth ?? 1
      return Math.abs(toDepth - fromDepth) > 1 || toDepth < fromDepth
    }).length

    // Place Independent Steps lane ABOVE dependent steps & if-groups
    let depStartY = baseStartY
    const lane = nodesLayer.querySelector<HTMLElement>('.vs-graph-independent-lane')
    if (lane) {
      const indepSectionY = baseStartY
      lane.style.top = `${indepSectionY}px`
      const indepCards = indepLaneCards
      const indepY = indepSectionY + 32
      let maxIndepHeight = 0
      for (const card of indepCards) {
        card.style.top = `${indepY}px`
        maxIndepHeight = Math.max(maxIndepHeight, getCardSize(card, 108, 108).h)
      }
      const laneHeight = Math.max(150, maxIndepHeight + 52)
      lane.style.height = `${laneHeight}px`
      const arcClearance = multiSpanCount > 0 ? Math.min(240, multiSpanCount * 24 + 56) : 48
      depStartY = indepSectionY + laneHeight + arcClearance
    }

    if (topIfGroups.length > 0) {
      const reflowIfGroupRecursive = (groupEl: HTMLElement, gx: number, gy: number): { width: number; height: number } => {
        const groupSlug = groupEl.getAttribute('data-if-group') || ''
        const members = cardsByIfMember.get(groupSlug) || []
        const condCard = members.find((m) => m.getAttribute('data-if-role') === 'condition')
        const depCards = members.filter((m) => m.hasAttribute('data-rel-col'))
        const indepCards = members.filter((m) => m.getAttribute('data-if-indep') === 'true')
        const childGroups = childGroupsByParent.get(groupSlug) || []

        groupEl.style.left = `${gx}px`
        groupEl.style.top = `${gy}px`
        const innerTop = gy + 36
        let groupMaxBottom = innerTop
        let groupMaxRight = gx + 320

        if (condCard) {
          const condSize = getCardSize(condCard, isOverview ? 128 : 224, isOverview ? 128 : 224)
          condCard.style.left = `${gx + 28}px`
          condCard.style.top = `${innerTop}px`
          groupMaxBottom = Math.max(groupMaxBottom, innerTop + condSize.h)
          groupMaxRight = Math.max(groupMaxRight, gx + 28 + condSize.w)
        }

        const innerStartX = gx + 28 + (condCard ? getCardSize(condCard, isOverview ? 128 : 224, isOverview ? 128 : 224).w : (isOverview ? 128 : 224)) + (isOverview ? 48 : 80)
        // Place Independent Steps ABOVE Dependent Steps inside the if-group
        let depInnerTop = innerTop
        const subLabel = subLabelByGroup.get(groupSlug) || null
        if (indepCards.length > 0) {
          const indepLabelTop = innerTop
          if (subLabel) {
            subLabel.style.left = `${innerStartX}px`
            subLabel.style.top = `${indepLabelTop}px`
          }
          const indepCardTop = indepLabelTop + 20
          let indepMaxBottom = indepCardTop
          let ix = innerStartX
          for (const c of indepCards) {
            const cSize = getCardSize(c, 360, 180)
            c.style.left = `${ix}px`
            c.style.top = `${indepCardTop}px`
            ix += cSize.w + 28
            indepMaxBottom = Math.max(indepMaxBottom, indepCardTop + cSize.h)
            groupMaxBottom = Math.max(groupMaxBottom, indepCardTop + cSize.h)
            groupMaxRight = Math.max(groupMaxRight, ix - 28)
          }
          depInnerTop = indepMaxBottom + 24
        }

        // Lay out inner dependent cards and nested if-groups left-to-right by sub-stage
        const hasSubStages = childGroups.some((cg) => cg.hasAttribute('data-if-substage'))
        if (hasSubStages) {
          const subStageMap = new Map<number, { cards: HTMLElement[]; groups: HTMLElement[] }>()
          for (const c of depCards) {
            const ss = parseInt(c.getAttribute('data-rel-col') || '0', 10)
            if (!subStageMap.has(ss)) subStageMap.set(ss, { cards: [], groups: [] })
            subStageMap.get(ss)!.cards.push(c)
          }
          for (const cg of childGroups) {
            const ss = parseInt(cg.getAttribute('data-if-substage') || '0', 10)
            if (!subStageMap.has(ss)) subStageMap.set(ss, { cards: [], groups: [] })
            subStageMap.get(ss)!.groups.push(cg)
          }
          const sortedSS = Array.from(subStageMap.keys()).sort((a, b) => a - b)
          let subX = innerStartX
          for (const ss of sortedSS) {
            const bucket = subStageMap.get(ss)!
            let sy = depInnerTop
            let subMaxRight = subX
            for (const c of bucket.cards) {
              const cSize = getCardSize(c, 360, 180)
              c.style.left = `${subX}px`
              c.style.top = `${sy}px`
              sy += cSize.h + 24
              subMaxRight = Math.max(subMaxRight, subX + cSize.w)
              groupMaxBottom = Math.max(groupMaxBottom, sy - 24)
            }
            for (const cg of bucket.groups) {
              const cgSize = reflowIfGroupRecursive(cg, subX, sy)
              sy += cgSize.height + 24
              subMaxRight = Math.max(subMaxRight, subX + cgSize.width)
              groupMaxBottom = Math.max(groupMaxBottom, sy - 24)
            }
            groupMaxRight = Math.max(groupMaxRight, subMaxRight)
            subX = subMaxRight + 56
          }
        } else {
          const relColMap = new Map<number, HTMLElement[]>()
          for (const c of depCards) {
            const rc = parseInt(c.getAttribute('data-rel-col') || '0', 10)
            if (!relColMap.has(rc)) relColMap.set(rc, [])
            relColMap.get(rc)!.push(c)
          }
          let depMaxBottom = depInnerTop
          const sortedRC = Array.from(relColMap.keys()).sort((a, b) => a - b)
          let subX = innerStartX
          for (const rc of sortedRC) {
            const list = relColMap.get(rc)!
            let cy = depInnerTop
            let colRight = subX
            for (const c of list) {
              const cSize = getCardSize(c, 360, 180)
              c.style.left = `${subX}px`
              c.style.top = `${cy}px`
              cy += cSize.h + 24
              colRight = Math.max(colRight, subX + cSize.w)
            }
            depMaxBottom = Math.max(depMaxBottom, cy - 24)
            groupMaxRight = Math.max(groupMaxRight, colRight)
            subX = colRight + 56
          }
          if (depCards.length > 0) {
            groupMaxBottom = Math.max(groupMaxBottom, depMaxBottom)
          }

          if (childGroups.length > 0) {
            let childGroupY = depCards.length > 0 || indepCards.length > 0 ? groupMaxBottom + 28 : innerTop
            for (const cg of childGroups) {
              const cgSize = reflowIfGroupRecursive(cg, innerStartX, childGroupY)
              groupMaxBottom = Math.max(groupMaxBottom, childGroupY + cgSize.height)
              groupMaxRight = Math.max(groupMaxRight, innerStartX + cgSize.width)
              childGroupY += cgSize.height + 24
            }
          }
        }

        const groupHeight = Math.max(isOverview ? 150 : 260, groupMaxBottom - gy + 28)
        const groupWidth = Math.max(isOverview ? 210 : 360, groupMaxRight - gx + 28)
        groupEl.style.height = `${groupHeight}px`
        groupEl.style.width = `${groupWidth}px`
        return { width: groupWidth, height: groupHeight }
      }

      // Position all stage columns left-to-right dynamically so wide if-groups and regular steps never overlap
      const stageColSet = new Set<number>()
      for (const col of colCardsMap.keys()) stageColSet.add(col)
      for (const g of topIfGroups) {
        stageColSet.add(parseInt(g.getAttribute('data-if-stage-col') || '1', 10))
      }
      const sortedStageCols = Array.from(stageColSet).sort((a, b) => a - b)
      let currentX = 60

      for (const stageCol of sortedStageCols) {
        const colCards = colCardsMap.get(stageCol) || []
        const colGroups = topIfGroups.filter((g) => parseInt(g.getAttribute('data-if-stage-col') || '1', 10) === stageCol)

        let colY = depStartY
        const defaultColW = isOverview ? 128 : 360
        let colMaxRight = currentX + defaultColW

        for (const card of colCards) {
          const cSize = getCardSize(card, defaultColW, 180)
          const xOff = Math.max(0, (defaultColW - cSize.w) / 2)
          card.style.left = `${currentX + xOff}px`
          card.style.top = `${colY}px`
          colY += cSize.h + (isOverview ? 24 : 32)
          colMaxRight = Math.max(colMaxRight, currentX + xOff + cSize.w)
        }

        for (const groupEl of colGroups) {
          const size = reflowIfGroupRecursive(groupEl, currentX, colY)
          colY += size.height + (isOverview ? 24 : 36)
          colMaxRight = Math.max(colMaxRight, currentX + size.width)
        }

        currentX = colMaxRight + (isOverview ? 64 : 90)
      }

      // Render outer IF/ELSE branch-group bundles around sibling if-groups sharing the same ifGroupId
      nodesLayer.querySelectorAll('.vs-graph-branch-bundle').forEach((b) => b.remove())
      const bundlesMap = new Map<string, HTMLElement[]>()
      nodesLayer.querySelectorAll<HTMLElement>('.vs-graph-if-group[data-if-group-id]').forEach((g) => {
        const gid = g.getAttribute('data-if-group-id') || ''
        if (!gid) return
        if (!bundlesMap.has(gid)) bundlesMap.set(gid, [])
        bundlesMap.get(gid)!.push(g)
      })
      for (const [, bundleGroups] of bundlesMap.entries()) {
        if (bundleGroups.length < 2) continue
        let minL = Infinity
        let minT = Infinity
        let maxR = -Infinity
        let maxB = -Infinity
        for (const g of bundleGroups) {
          const l = parseFloat(g.style.left) || 0
          const t = parseFloat(g.style.top) || 0
          const w = parseFloat(g.style.width) || 360
          const h = parseFloat(g.style.height) || 260
          minL = Math.min(minL, l)
          minT = Math.min(minT, t)
          maxR = Math.max(maxR, l + w)
          maxB = Math.max(maxB, t + h)
        }
        const padX = 18
        const padTop = 22
        const padBottom = 18
        const bundleEl = document.createElement('div')
        bundleEl.className = 'vs-graph-branch-bundle'
        bundleEl.style.left = `${minL - padX}px`
        bundleEl.style.top = `${minT - padTop}px`
        bundleEl.style.width = `${maxR - minL + padX * 2}px`
        bundleEl.style.height = `${maxB - minT + padTop + padBottom}px`
        const bHeader = document.createElement('div')
        bHeader.className = 'vs-graph-branch-bundle-header'
        bHeader.textContent = `IF / ELSE BRANCHES (${bundleGroups.length})`
        bundleEl.appendChild(bHeader)
        nodesLayer.insertBefore(bundleEl, nodesLayer.firstChild)
      }
    } else {
      const sortedCols = Array.from(colCardsMap.keys()).sort((a, b) => a - b)
      let currentX = 60
      for (const colIdx of sortedCols) {
        const colCards = colCardsMap.get(colIdx) || []
        let currentY = depStartY
        let colMaxRight = currentX + (isOverview ? 128 : 360)
        for (const card of colCards) {
          if (!card.dataset.origLeft) {
            card.dataset.origLeft = card.style.left || `${currentX}px`
          }
          if (isOverview) {
            const w = card.offsetWidth || 108
            const xOff = Math.max(0, (128 - w) / 2)
            card.style.left = `${currentX + xOff}px`
            colMaxRight = Math.max(colMaxRight, currentX + xOff + w)
          } else if (card.dataset.origLeft) {
            card.style.left = card.dataset.origLeft
          }
          card.style.top = `${currentY}px`
          currentY += card.offsetHeight + (isOverview ? 24 : 32)
        }
        currentX = colMaxRight + (isOverview ? 64 : 90)
      }
    }

    requestAnimationFrame(() => {
      renderConnections()
    })
  }

  function escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  function formatJsonCrackValue(rawVal: unknown): { html: string; text: string } {
    if (rawVal === null) {
      return { html: '<span class="vs-val-null">null</span>', text: 'null' }
    }
    if (rawVal === undefined) {
      return { html: '<span class="vs-val-null">undefined</span>', text: 'undefined' }
    }
    if (typeof rawVal === 'boolean') {
      return {
        html: `<span class="vs-val-bool">${rawVal}</span>`,
        text: String(rawVal),
      }
    }
    if (typeof rawVal === 'number') {
      return {
        html: `<span class="vs-val-num">${rawVal}</span>`,
        text: String(rawVal),
      }
    }
    if (Array.isArray(rawVal)) {
      const len = rawVal.length
      const isEmpty = len === 0
      return {
        html: `<span class="vs-val-badge vs-val-array ${isEmpty ? '' : 'expandable'}">[${len} ${len === 1 ? 'item' : 'items'}]</span>`,
        text: `[${len} items]`,
      }
    }
    if (typeof rawVal === 'object') {
      const keys = Object.keys(rawVal as Record<string, unknown>)
      const len = keys.length
      const isEmpty = len === 0
      return {
        html: `<span class="vs-val-badge vs-val-obj ${isEmpty ? '' : 'expandable'}">{${len} ${len === 1 ? 'key' : 'keys'}}</span>`,
        text: `{${len} keys}`,
      }
    }

    const str = String(rawVal)
    const trimmed = str.trim()

    // Hex color swatch (signature JSON Crack feature)
    if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) {
      return {
        html: `<span class="vs-val-swatch" style="background-color:${escapeHtml(trimmed)};"></span><span class="vs-val-str">"${escapeHtml(trimmed)}"</span>`,
        text: trimmed,
      }
    }
    if (trimmed === 'true' || trimmed === 'false') {
      return {
        html: `<span class="vs-val-bool">${trimmed}</span>`,
        text: trimmed,
      }
    }
    if (trimmed === 'null') {
      return {
        html: '<span class="vs-val-null">null</span>',
        text: 'null',
      }
    }
    // Check if JSON object/array string
    if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
      try {
        const parsed = JSON.parse(trimmed)
        return formatJsonCrackValue(parsed)
      } catch {
        // keep as string
      }
    }

    const truncated = trimmed.length > 28 ? trimmed.slice(0, 26) + '…' : trimmed
    return {
      html: `<span class="vs-val-str">"${escapeHtml(truncated)}"</span>`,
      text: str,
    }
  }

  interface ComplexValueInfo {
    isComplex: boolean
    isArray: boolean
    data: unknown
    count: number
  }

  function parseComplexValue(val: unknown): ComplexValueInfo {
    let target = val
    if (typeof target === 'string') {
      const trimmed = target.trim()
      if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
        try {
          target = JSON.parse(trimmed)
        } catch {
          // not valid json
        }
      }
    }
    if (target !== null && typeof target === 'object') {
      if (Array.isArray(target)) {
        return { isComplex: true, isArray: true, data: target, count: target.length }
      }
      const keys = Object.keys(target as Record<string, unknown>)
      return { isComplex: true, isArray: false, data: target, count: keys.length }
    }
    return { isComplex: false, isArray: false, data: target, count: 0 }
  }

  function createPropertyTreeItem(params: {
    key: string
    value: unknown
    node: FlowGraphNode
    isInput: boolean
    depth: number
    portId?: string
    expression?: string
    isIndex?: boolean
    parentPath?: string
  }): HTMLElement {
    const { key, value, node, isInput, depth, portId, expression, isIndex, parentPath } = params
    const itemWrapper = document.createElement('div')
    itemWrapper.className = depth === 0 ? 'vs-graph-tree-item' : 'vs-graph-nested-tree-item'

    const currentPath = parentPath ? (isIndex ? `${parentPath}[${key}]` : `${parentPath}.${key}`) : key

    const row = document.createElement('div')
    row.className = depth === 0 ? 'vs-graph-row' : 'vs-graph-nested-row'
    if (portId) {
      row.setAttribute('data-port-id', portId)
    }
    row.setAttribute('data-node-id', node.id)

    const complex = parseComplexValue(value)
    const canExpand = complex.isComplex && complex.count > 0
    const pathKey = `${node.id}:${isInput ? 'in' : 'out'}:${currentPath}`
    let isExpanded = canExpand && expandedPaths.has(pathKey)

    const formatted = formatJsonCrackValue(complex.isComplex ? complex.data : value)
    const detailText = expression ? `${expression} = ${formatted.text}` : `${currentPath} = ${formatted.text}`

    // Left port dot (if input and has connection)
    if (isInput && portId) {
      const hasIncomingConn = currentGraphData?.connections.some((c) => c.toPortId === portId)
      if (hasIncomingConn) {
        const dot = document.createElement('div')
        const onlyNotRun = currentGraphData?.connections
          .filter((c) => c.toPortId === portId)
          .every((c) => c.hasRun === false)
        dot.className = `vs-graph-port-dot port-in${onlyNotRun ? ' not-run' : ''}`
        dot.setAttribute('data-port-id', portId)
        row.appendChild(dot)
      }
    }

    // Expand toggle button or placeholder spacer
    let expandBtn: HTMLButtonElement | null = null
    if (canExpand) {
      expandBtn = document.createElement('button')
      expandBtn.className = 'vs-graph-expand-btn'
      expandBtn.type = 'button'
      expandBtn.textContent = isExpanded ? '−' : '+'
      expandBtn.setAttribute('aria-label', `Toggle ${key}`)
      row.appendChild(expandBtn)
    } else if (depth > 0) {
      const placeholder = document.createElement('div')
      placeholder.className = 'vs-graph-expand-placeholder'
      row.appendChild(placeholder)
    }

    // Key element
    const fullKeyText = isIndex ? `[${key}]` : key
    const isValueAbsent =
      node.hasRun !== false &&
      (value === undefined || value === null || value === '' || value === 'undefined' || value === 'null')
    const keyEl = document.createElement('div')
    keyEl.className = `vs-graph-row-key ${isIndex ? 'vs-row-index' : ''} ${isValueAbsent ? 'vs-key-absent' : ''}`.trim()
    keyEl.textContent = fullKeyText

    // Colon
    const colonEl = document.createElement('div')
    colonEl.className = 'vs-graph-row-colon'
    colonEl.textContent = ':'

    // Value element
    const valEl = document.createElement('div')
    valEl.className = 'vs-graph-row-val'
    valEl.innerHTML = formatted.html

    // Inspect button (opens full JSON modal)
    const inspectBtn = document.createElement('button')
    inspectBtn.className = 'vs-graph-row-inspect-btn'
    inspectBtn.type = 'button'
    inspectBtn.setAttribute('aria-label', 'Inspect in modal')
    inspectBtn.innerHTML = '↗'
    inspectBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      showDetailsModal(`${node.title} → ${currentPath}`, complex.isComplex ? complex.data : value)
    })
    valEl.appendChild(inspectBtn)

    row.appendChild(keyEl)
    row.appendChild(colonEl)
    row.appendChild(valEl)

    // Right port dot (if output and has connection)
    if (!isInput && portId) {
      const hasOutgoingConn = currentGraphData?.connections.some((c) => c.fromPortId === portId)
      if (hasOutgoingConn) {
        const dot = document.createElement('div')
        const onlyNotRun = currentGraphData?.connections
          .filter((c) => c.fromPortId === portId)
          .every((c) => c.hasRun === false)
        dot.className = `vs-graph-port-dot port-out${onlyNotRun ? ' not-run' : ''}`
        dot.setAttribute('data-port-id', portId)
        row.appendChild(dot)
      }
    }

    itemWrapper.appendChild(row)

    // Nested children container
    let nestedContainer: HTMLElement | null = null
    if (canExpand) {
      nestedContainer = document.createElement('div')
      nestedContainer.className = 'vs-graph-nested-container'
      nestedContainer.style.display = isExpanded ? 'flex' : 'none'
      itemWrapper.appendChild(nestedContainer)

      let renderedChildren = false
      let visibleCount = 8

      const populateChildren = () => {
        if (!nestedContainer) return
        nestedContainer.innerHTML = ''

        if (complex.isArray) {
          const arr = complex.data as unknown[]
          const count = arr.length
          const limit = Math.min(visibleCount, count)

          for (let i = 0; i < limit; i++) {
            const childItem = createPropertyTreeItem({
              key: String(i),
              value: arr[i],
              node,
              isInput,
              depth: depth + 1,
              isIndex: true,
              parentPath: currentPath,
            })
            nestedContainer.appendChild(childItem)
          }

          if (count > limit) {
            const showMore = document.createElement('div')
            showMore.className = 'vs-graph-show-more-row'
            showMore.textContent = `+ Show ${count - limit} more items (${count} total)`
            showMore.addEventListener('click', (e) => {
              e.stopPropagation()
              visibleCount += 20
              populateChildren()
              reflowNodePositions()
            })
            nestedContainer.appendChild(showMore)
          } else if (count > 8) {
            const showLess = document.createElement('div')
            showLess.className = 'vs-graph-show-more-row'
            showLess.textContent = '− Show less'
            showLess.addEventListener('click', (e) => {
              e.stopPropagation()
              visibleCount = 8
              populateChildren()
              reflowNodePositions()
            })
            nestedContainer.appendChild(showLess)
          }
        } else {
          // Object
          const objData = complex.data as Record<string, unknown>
          const entries = Object.entries(objData)

          for (const [childKey, childVal] of entries) {
            const childItem = createPropertyTreeItem({
              key: childKey,
              value: childVal,
              node,
              isInput,
              depth: depth + 1,
              isIndex: false,
              parentPath: currentPath,
            })
            nestedContainer.appendChild(childItem)
          }
        }
        renderedChildren = true
      }

      if (isExpanded) {
        populateChildren()
      }

      const toggleExpand = () => {
        isExpanded = !isExpanded
        if (isExpanded) {
          expandedPaths.add(pathKey)
          if (expandBtn) {
            expandBtn.textContent = '−'
          }
          nestedContainer!.style.display = 'flex'
          if (!renderedChildren) {
            populateChildren()
          }
        } else {
          expandedPaths.delete(pathKey)
          if (expandBtn) {
            expandBtn.textContent = '+'
          }
          nestedContainer!.style.display = 'none'
        }
        reflowNodePositions()
      }

      if (expandBtn) {
        expandBtn.addEventListener('click', (e) => {
          e.stopPropagation()
          toggleExpand()
        })
      }

      const badge = valEl.querySelector('.vs-val-badge.expandable')
      if (badge) {
        badge.addEventListener('click', (e) => {
          e.stopPropagation()
          toggleExpand()
        })
      }

      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.vs-graph-row-inspect-btn')) return
        toggleExpand()
      })
    } else {
      // Not expandable: clicking opens modal
      row.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.vs-graph-row-inspect-btn')) return
        e.stopPropagation()
        showDetailsModal(`${node.title} → ${currentPath}`, complex.isComplex ? complex.data : value)
      })
    }

    // Hover highlights for port curves, unified tooltip, and key locking
    const onRowEnter = (e: MouseEvent) => {
      const conns = portId
        ? currentGraphData?.connections.filter((c) =>
            isInput ? c.toPortId === portId : c.fromPortId === portId
          ) || []
        : []
      if (!lockedState) {
        if (conns.length > 0 && portId) {
          highlightPortAndCurves(portId, isInput ? 'input' : 'output', key, node.title || node.slugName)
          hoveredKeyInfo = {
            portId,
            type: isInput ? 'input' : 'output',
            keyName: key,
            stepTitle: node.title || node.slugName,
            conns,
          }
          hoveredConn = null
        } else {
          hoveredKeyInfo = null
          clearHighlights()
        }
      }
      const tip = `${node.title || node.slugName}.${key}${conns.length > 0 ? ` (${conns.length} ${conns.length === 1 ? 'connection' : 'connections'})` : ''}`
      const isThisKeyLocked = Boolean(
        lockedState?.isKeyLock &&
          conns.length > 0 &&
          conns.every((c) => lockedState?.conns.some((lc) => lc.id === c.id))
      )
      const shortcut = conns.length > 0
        ? isThisKeyLocked
          ? 'Space: Unlock • Click to inspect'
          : (conns.length === 1 ? 'Space: Lock path • Click to inspect' : `Space: Lock all ${conns.length} paths • Click to inspect`)
        : (canExpand ? 'Click to expand/collapse' : 'Click to inspect')
      let rowDetail = detailText
      if (node.hasRun === false) {
        rowDetail = `${detailText} • (Step did not run in this log)`
      }
      const rowValType: 'str' | 'num' | 'bool' | 'null' =
        value === null || value === undefined
          ? 'null'
          : typeof value === 'boolean'
            ? 'bool'
            : typeof value === 'number'
              ? 'num'
              : 'str'
      showTooltip(e.clientX, e.clientY, tip, shortcut, rowDetail, rowValType)
    }

    const onRowMove = (e: MouseEvent) => {
      const conns = portId
        ? currentGraphData?.connections.filter((c) =>
            isInput ? c.toPortId === portId : c.fromPortId === portId
          ) || []
        : []
      const tip = `${node.title || node.slugName}.${key}${conns.length > 0 ? ` (${conns.length} ${conns.length === 1 ? 'connection' : 'connections'})` : ''}`
      const isThisKeyLocked = Boolean(
        lockedState?.isKeyLock &&
          conns.length > 0 &&
          conns.every((c) => lockedState?.conns.some((lc) => lc.id === c.id))
      )
      const shortcut = conns.length > 0
        ? isThisKeyLocked
          ? 'Space: Unlock • Click to inspect'
          : (conns.length === 1 ? 'Space: Lock path • Click to inspect' : `Space: Lock all ${conns.length} paths • Click to inspect`)
        : (canExpand ? 'Click to expand/collapse' : 'Click to inspect')
      let rowDetail = detailText
      if (node.hasRun === false) {
        rowDetail = `${detailText} • (Step did not run in this log)`
      }
      const rowValType: 'str' | 'num' | 'bool' | 'null' =
        value === null || value === undefined
          ? 'null'
          : typeof value === 'boolean'
            ? 'bool'
            : typeof value === 'number'
              ? 'num'
              : 'str'
      showTooltip(e.clientX, e.clientY, tip, shortcut, rowDetail, rowValType)
    }

    const onRowLeave = (e: MouseEvent) => {
      hoveredKeyInfo = null
      hideTooltip()
      if (lockedState) return
      const related = e.relatedTarget as HTMLElement | null
      if (
        graphViewMode === 'debug' &&
        related &&
        related.closest('.vs-graph-card')?.getAttribute('data-node-id') === node.id &&
        !related.closest('.vs-graph-row, .vs-graph-nested-row')
      ) {
        highlightStepConnections(node)
      } else if (!hoveredStepInfo) {
        clearHighlights()
      }
    }

    row.addEventListener('mouseenter', onRowEnter)
    row.addEventListener('mousemove', onRowMove)
    row.addEventListener('mouseleave', onRowLeave)

    return itemWrapper
  }

  function selectCard(nodeId: string): void {
    if (!overlayEl) return
    overlayEl.querySelectorAll('.vs-graph-card').forEach((c) => {
      if (c.getAttribute('data-node-id') === nodeId) {
        c.classList.add('selected')
      } else {
        c.classList.remove('selected')
      }
    })
  }

  function findVisibleNativeNode(id: string, preferredType?: string): HTMLElement | null {
    const pickVisible = (selector: string): HTMLElement | null => {
      const all = Array.from(document.querySelectorAll<HTMLElement>(selector))
      return all.find((el) => !el.closest('.measure-wrapper')) || all[0] || null
    }
    const safeId = typeof window !== 'undefined' && window.CSS?.escape ? window.CSS.escape(id) : id
    if (preferredType === 'ifBlock') {
      return pickVisible(`[data-testid="if-component-${safeId}"]`) || pickVisible(`[id="${safeId}"]`)
    }
    if (preferredType === 'break') {
      return pickVisible(`[data-testid="break-component-${safeId}"]`) || pickVisible(`[id="${safeId}"]`)
    }
    return (
      pickVisible(`[data-testid="step-node-${safeId}"]`) ||
      pickVisible(`[id="${safeId}"]`) ||
      pickVisible(`[data-testid="if-component-${safeId}"]`) ||
      pickVisible(`[data-testid="break-component-${safeId}"]`)
    )
  }

  function syncSliderHeaderIfStale(node: FlowGraphNode): void {
    const applyFix = () => {
      const urlSlug = new URLSearchParams(window.location.search).get('slugName') || ''
      if (urlSlug && urlSlug !== node.slugName && urlSlug !== node.id) return
      const slider = document.querySelector<HTMLElement>('.customSliderParent, .custom_slider')
      if (!slider) return
      const input = slider.querySelector<HTMLInputElement>(
        'input[placeholder="Plugin Name"], input[placeholder="Action Name"], input[placeholder="Function Name"], input[placeholder="Name"]'
      )
      if (!input) return
      const curVal = input.value.trim()
      if (/^ifcb[A-Za-z0-9]{6,}$/.test(curVal) && node.title && node.title !== curVal) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
        if (setter) {
          setter.call(input, node.title)
        } else {
          input.value = node.title
        }
      }
    }
    requestAnimationFrame(applyFix)
    window.setTimeout(applyFix, 100)
    window.setTimeout(applyFix, 280)
  }

  function jumpToStepInFlow(node: FlowGraphNode): void {
    const sliderEl = document.querySelector<HTMLElement>('.customSliderParent, .custom_slider')
    const wasSliderOpen = Boolean(sliderEl && sliderEl.getBoundingClientRect().width > 0)
    close()

    const isDraft = /\/workflow\/[^/]+\/draft\b/.test(window.location.pathname)
    if (!isDraft) {
      const flowTabBtn = Array.from(document.querySelectorAll<HTMLElement>('button')).find(
        (b) => b.textContent?.trim() === 'Flow'
      )
      flowTabBtn?.click()
    }

    const getNativeZoomBtn = (selector: string): HTMLButtonElement | null => {
      const btns = Array.from(document.querySelectorAll<HTMLButtonElement>(selector))
      return btns.find((b) => !b.closest('#vs-dependency-graph-overlay')) || null
    }

    const readNativeZoomScale = (): number => {
      const container = document.getElementById('zoomable-flow-container-parent')
      if (container) {
        const inlineMatch = container.style.transform.match(/scale\(([^)]+)\)/)
        if (inlineMatch) {
          const s = parseFloat(inlineMatch[1]!)
          if (Number.isFinite(s) && s > 0) return s
        }
      }
      const controls = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="zoom-controls"]')).find(
        (el) => !el.closest('#vs-dependency-graph-overlay')
      )
      const m = controls?.querySelector('p')?.textContent?.match(/(\d+)/)
      return m ? parseInt(m[1]!, 10) / 100 : 1
    }

    const syncFlowZoomToFull = (stepCount = 0, onDone: () => void) => {
      const curScale = readNativeZoomScale()
      if ((curScale >= 0.99 && curScale <= 1.01) || stepCount >= 16) {
        onDone()
        return
      }
      const btn =
        curScale < 1
          ? getNativeZoomBtn('[data-testid="zoom-in-button"]')
          : getNativeZoomBtn('[data-testid="zoom-out-button"]')
      if (!btn || btn.disabled) {
        onDone()
        return
      }
      const prevScale = curScale
      btn.click()
      window.setTimeout(() => {
        const nextScale = readNativeZoomScale()
        // Stop if we overshot across 1.0 or button had no effect (discrete zoom steps)
        if (
          Math.abs(nextScale - prevScale) < 0.001 ||
          (prevScale < 1 && nextScale > 1.01) ||
          (prevScale > 1 && nextScale < 0.99)
        ) {
          onDone()
          return
        }
        syncFlowZoomToFull(stepCount + 1, onDone)
      }, 40)
    }

    const panFlowViaNativeDrag = (vp: HTMLElement, dx: number, dy: number) => {
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return
      const vpRect = vp.getBoundingClientRect()
      const startX = vpRect.left + vpRect.width / 2
      const startY = vpRect.top + vpRect.height / 2
      // Dispatch directly on `vp` (not a child `.drag-handler` / `.comment-component`)
      // so viaSocket's React pan handler updates its own state cleanly in sync.
      vp.dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          button: 0,
          buttons: 1,
          clientX: startX,
          clientY: startY,
        })
      )
      vp.dispatchEvent(
        new MouseEvent('mousemove', {
          bubbles: true,
          cancelable: true,
          button: 0,
          buttons: 1,
          clientX: startX + dx,
          clientY: startY + dy,
        })
      )
      vp.dispatchEvent(
        new MouseEvent('mouseup', {
          bubbles: true,
          cancelable: true,
          button: 0,
          buttons: 0,
          clientX: startX + dx,
          clientY: startY + dy,
        })
      )
    }

    const focusTarget = (attempt = 0) => {
      const nativeNode =
        node.type === 'trigger' || node.id === 'webhook'
          ? document.querySelector<HTMLElement>('[data-testid="inflow-node-trigger"]') ||
            document.querySelector<HTMLElement>('[data-testid="inflow-node-webhook"]') ||
            document.querySelector<HTMLElement>('[data-testid^="inflow-node-"]')
          : findVisibleNativeNode(node.slugName || node.id, node.type) ||
            findVisibleNativeNode(node.id, node.type)

      if (!nativeNode) {
        if (attempt < 15) {
          window.setTimeout(() => focusTarget(attempt + 1), 120)
        }
        return
      }

      syncFlowZoomToFull(0, () => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            const refreshedNode =
              node.type === 'trigger' || node.id === 'webhook'
                ? nativeNode
                : findVisibleNativeNode(node.slugName || node.id, node.type) ||
                  findVisibleNativeNode(node.id, node.type) ||
                  nativeNode

            const container = document.getElementById('zoomable-flow-container-parent')
            const vp = container?.parentElement
            if (container && vp) {
              const vpRect = vp.getBoundingClientRect()
              const nodeRect = refreshedNode.getBoundingClientRect()
              const dx = vpRect.left + vpRect.width / 2 - (nodeRect.left + nodeRect.width / 2)
              const dy = vpRect.top + vpRect.height / 2 - (nodeRect.top + nodeRect.height / 2)
              panFlowViaNativeDrag(vp, dx, dy)
            } else {
              refreshedNode.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' })
            }

            flashFlowOverlayHighlight(refreshedNode)

            if (!wasSliderOpen) {
              const url = new URL(window.location.href)
              if (url.searchParams.has('stepId') || url.searchParams.has('slugName')) {
                url.searchParams.delete('stepId')
                url.searchParams.delete('slugName')
                window.history.replaceState({}, '', url.toString())
              }
            }
          })
        })
      })
    }

    requestAnimationFrame(() => focusTarget(0))
  }

  function openStepEditor(node: FlowGraphNode): void {
    selectCard(node.id)

    if (node.type === 'trigger' || node.id === 'webhook') {
      const triggerEl =
        document.querySelector<HTMLElement>('[data-testid="inflow-node-trigger"]') ||
        document.querySelector<HTMLElement>('[data-testid="inflow-node-webhook"]') ||
        document.querySelector<HTMLElement>('[data-testid^="inflow-node-"]') ||
        document.querySelector<HTMLElement>('[id*="webhook" i]')
      if (triggerEl) {
        const area = triggerEl.querySelector<HTMLElement>('.MuiCardActionArea-root') || triggerEl
        area.click()
        return
      }
      const url = new URL(window.location.href)
      url.searchParams.set('stepId', 'SET_TRIGGER')
      url.searchParams.set('slugName', 'webhook')
      window.history.pushState({}, '', url.toString())
      window.dispatchEvent(new PopStateEvent('popstate'))
      return
    }

    const nativeNode = findVisibleNativeNode(node.slugName || node.id, node.type) || findVisibleNativeNode(node.id, node.type)

    if (nativeNode) {
      const target = nativeNode.querySelector<HTMLElement>('.MuiCardActionArea-root') || nativeNode
      target.click()
      syncSliderHeaderIfStale(node)
      return
    }

    const url = new URL(window.location.href)
    url.searchParams.set('slugName', node.slugName || node.id)
    window.history.pushState({}, '', url.toString())
    window.dispatchEvent(new PopStateEvent('popstate'))
    syncSliderHeaderIfStale(node)
  }

  function openStepMenu(node: FlowGraphNode, menuBtn: HTMLElement): void {
    const pickVisible = (selector: string): HTMLElement | null => {
      const all = Array.from(document.querySelectorAll<HTMLElement>(selector))
      return all.find((el) => !el.closest('.measure-wrapper')) || all[0] || null
    }

    const safeId = typeof window !== 'undefined' && window.CSS?.escape ? window.CSS.escape(node.id) : node.id
    const nativeBtn =
      pickVisible(`#${safeId}actionbutton button`) ||
      pickVisible(`[data-testid="if-component-${safeId}"] button:has([data-testid="actions-menu-trigger"])`) ||
      pickVisible(`[data-testid="break-component-${safeId}"] button:has([data-testid="actions-menu-trigger"])`) ||
      pickVisible(`[data-testid="step-node-${safeId}"] button[aria-label="More actions"]`) ||
      pickVisible(`#${safeId} button[aria-label="More actions"]`)

    if (nativeBtn) {
      nativeBtn.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
      nativeBtn.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }))
      nativeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))

      const positionMenu = () => {
        const menu = document.querySelector<HTMLElement>('.MuiMenu-root, .MuiPopover-root[role="presentation"]')
        const menuPaper = menu?.querySelector<HTMLElement>('.MuiPaper-root')
        const menuList = menu?.querySelector<HTMLElement>('.MuiMenu-list, [role="menu"]')
        if (menuList && !menuList.querySelector('[data-vs-graph-menu-flow="1"]')) {
          const item = document.createElement('li')
          item.setAttribute('role', 'menuitem')
          item.setAttribute('tabindex', '-1')
          item.setAttribute('data-vs-graph-menu-flow', '1')
          const templateItem = menuList.querySelector<HTMLElement>('[role="menuitem"]')
          item.className = templateItem
            ? templateItem.className
            : 'MuiButtonBase-root MuiMenuItem-root MuiMenuItem-gutters'
          item.style.display = 'flex'
          item.style.alignItems = 'center'
          item.style.gap = '12px'
          item.innerHTML =
            `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:20px;height:20px;flex-shrink:0;opacity:0.9;">` +
            `<rect x="3" y="3" width="6" height="6" rx="1"></rect>` +
            `<rect x="15" y="15" width="6" height="6" rx="1"></rect>` +
            `<path d="M6 9v6a2 2 0 0 0 2 2h7"></path>` +
            `</svg>` +
            `<span>Flow</span>`
          item.addEventListener('click', (e) => {
            e.preventDefault()
            e.stopPropagation()
            // Dismiss the native MUI menu cleanly
            const backdrop = menu?.querySelector<HTMLElement>('.MuiBackdrop-root')
            if (backdrop) backdrop.click()
            else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
            jumpToStepInFlow(node)
          })
          menuList.appendChild(item)
        }
        if (menuPaper && menuBtn) {
          const rect = menuBtn.getBoundingClientRect()
          menuPaper.style.position = 'fixed'
          menuPaper.style.top = `${rect.bottom + 4}px`
          menuPaper.style.left = `${Math.max(10, rect.right - menuPaper.offsetWidth)}px`
          menuPaper.style.zIndex = '1350'
        }
      }

      requestAnimationFrame(positionMenu)
      setTimeout(positionMenu, 60)
      return
    }

    // Fallback if trigger or no native button: open editor
    openStepEditor(node)
  }

  function createNodeCard(node: FlowGraphNode): HTMLElement {
    const card = document.createElement('div')
    card.className = 'MuiPaper-root MuiPaper-elevation MuiPaper-rounded MuiPaper-elevation1 MuiCard-root vs-graph-card'
    card.setAttribute('data-node-id', node.id)
    if (node.stepStatus) {
      card.setAttribute('data-status', node.stepStatus)
    }

    const isNotRun = node.hasRun === false
    const isDeletedFromFlow = node.stepStatus === 'deleted'
    if (node.hasError) {
      card.classList.add('vs-graph-card-error')
      card.setAttribute('data-execution', 'error')
    }
    if (isNotRun || isDeletedFromFlow) {
      card.classList.add('vs-graph-card-not-run')
      card.setAttribute('data-execution', isDeletedFromFlow ? 'deleted' : 'not-run')
    }

    // Resolved icon URL matching native viaSocket
    let iconSrc = node.iconUrl
    if (node.type === 'trigger') {
      iconSrc = node.iconUrl || (node.identifier === 'cron' ? CRON_ICON_URL : WEBHOOK_ICON_URL)
    } else if (node.type === 'function') {
      iconSrc = JS_ICON_URL
    } else if (!iconSrc) {
      iconSrc = JS_ICON_URL
    }

    const isWebhook = node.type === 'trigger'
    const isDelayNode = node.type === 'delay' || node.slugName.toLowerCase() === 'delay'
    const isIfNode = node.type === 'ifBlock' || node.type === 'if'
    const isBreakNode = node.type === 'break'

    const isPausedStep = node.stepStatus === 'paused'
    const statusChipHtml = isDeletedFromFlow
      ? `<span class="vs-graph-status-chip deleted" title="${escapeHtml(node.statusLabel || 'Deleted from flow')}">${escapeHtml(node.statusLabel || 'Deleted from flow')}</span>`
      : isPausedStep
        ? `<span class="vs-graph-status-chip paused" title="Paused in flow">Paused</span>${node.hasError ? `<span class="vs-graph-status-chip error" title="${escapeHtml(node.statusLabel || 'Error')}">${escapeHtml(node.statusLabel || 'Error')}</span>` : ''}`
        : node.hasError
          ? `<span class="vs-graph-status-chip error" title="${escapeHtml(node.statusLabel || 'Error')}">${escapeHtml(node.statusLabel || 'Error')}</span>`
          : isNotRun
            ? `<span class="vs-graph-status-chip not-run" title="${escapeHtml(node.statusLabel || 'Did not run')}">${escapeHtml(node.statusLabel || 'Did not run')}</span>`
            : node.statusLabel && node.stepStatus && node.stepStatus !== 'active'
              ? `<span class="vs-graph-status-chip ${node.stepStatus}" title="${escapeHtml(node.statusLabel)}">${escapeHtml(node.statusLabel)}</span>`
              : ''

    if (isIfNode) {
      card.classList.add('vs-graph-card-rhombus')
      if (node.isElseBlock) {
        card.classList.add('vs-if-else-card')
      }
      if (node.hasRun !== false && node.conditionResult !== undefined) {
        card.classList.add(node.conditionResult ? 'vs-if-res-true' : 'vs-if-res-false')
      }
      const condResultChipHtml =
        node.hasRun !== false && node.conditionResult !== undefined
          ? `<span class="vs-graph-status-chip ${node.conditionResult ? 'if-true' : 'if-false'}">${node.conditionResult ? 'True' : 'False'}</span>`
          : ''
      const condPreview = node.isElseBlock
        ? 'Runs when no IF condition matches'
        : (node.statement || node.condition || 'Conditional branch')
      const badgeLabel = node.isElseBlock ? 'ELSE' : 'IF Condition'
      const rhombusOverviewIcon = node.isElseBlock
        ? `<svg class="vs-graph-rhombus-overview-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 15l-6 6-1.42-1.42L15.17 16H4V4h2v10h9.17l-3.59-3.58L13 9l6 6z"/></svg>`
        : `<svg class="vs-graph-rhombus-overview-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 4l2.29 2.29-2.88 2.88 1.42 1.42 2.88-2.88L20 10V4zm-4 0H4v6l2.29-2.29 4.71 4.7V20h2v-8.41l-5.29-5.3z"/></svg>`
      card.innerHTML = `
        <svg class="vs-graph-rhombus-svg" viewBox="0 0 224 224" aria-hidden="true">
          <polygon class="vs-graph-rhombus-poly" points="112,4 220,112 112,220 4,112" />
        </svg>
        <div class="vs-graph-rhombus-inner">
          ${rhombusOverviewIcon}
          <span class="vs-graph-rhombus-badge">${badgeLabel}</span>
          <p class="vs-graph-rhombus-title">${escapeHtml(node.title)}</p>
          <p class="vs-graph-rhombus-cond">${escapeHtml(condPreview)}</p>
          ${condResultChipHtml}${statusChipHtml}
          <div class="vs-graph-rhombus-actions">
            ${node.isIndependent && !node.isElseBlock ? `<span class="vs-graph-card-badge indep">Indep</span>` : ''}
            <button class="vs-graph-edit-btn" aria-label="Edit step" type="button">
              <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"></path></svg>
            </button>
            <button class="vs-graph-menu-btn" aria-label="More actions" type="button">
              <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:15px;height:15px;fill:currentColor;"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"></path></svg>
            </button>
          </div>
        </div>
      `
    } else if (isDelayNode) {
      card.classList.add('vs-graph-card-circle')
      card.innerHTML = `
        <svg viewBox="0 0 24 24" style="width:22px;height:22px;fill:#a78bfa;"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
        <span class="vs-graph-circle-badge">Delay</span>
        <p class="vs-graph-circle-title" title="${escapeHtml(node.title)}">${escapeHtml(node.title)}</p>
        <p class="vs-graph-circle-sub">Pauses flow</p>
        ${statusChipHtml}
        <div class="vs-graph-rhombus-actions">
          <button class="vs-graph-edit-btn" aria-label="Edit step" type="button">
            <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"></path></svg>
          </button>
          <button class="vs-graph-menu-btn" aria-label="More actions" type="button">
            <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:15px;height:15px;fill:currentColor;"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"></path></svg>
          </button>
        </div>
      `
    } else if (isBreakNode) {
      card.classList.add('vs-graph-card-break')
      const breakLabel = node.breakMode ? `Stops flow (${node.breakMode})` : 'Stops flow'
      card.innerHTML = `
        <svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:#ef4444;"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8 0-1.85.63-3.55 1.69-4.9L16.9 18.31C15.55 19.37 13.85 20 12 20zm6.31-3.1L7.1 5.69C8.45 4.63 10.15 4 12 4c4.42 0 8 3.58 8 8 0 1.85-.63 3.55-1.69 4.9z"/></svg>
        <span class="vs-graph-break-badge">Break</span>
        <p class="vs-graph-circle-title" title="${escapeHtml(node.title)}">${escapeHtml(node.title)}</p>
        <p class="vs-graph-circle-sub">${escapeHtml(breakLabel)}</p>
        ${statusChipHtml}
        <div class="vs-graph-rhombus-actions">
          <button class="vs-graph-edit-btn" aria-label="Edit step" type="button">
            <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:14px;height:14px;fill:currentColor;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"></path></svg>
          </button>
        </div>
      `
    } else {
      if (isWebhook) {
        card.classList.add('vs-graph-card-trigger')
      }
      const subtitle = isWebhook ? (node.statement || '') : ''
      const triggerBadgeHtml = isWebhook ? `<span class="vs-graph-trigger-badge">⚡ Trigger</span>` : ''
      card.innerHTML = `
        <div class="vs-graph-card-header">
          <div class="vs-graph-card-avatar">
            <img alt="" src="${iconSrc}" />
          </div>
          <div class="vs-graph-card-title-box">
            <div class="vs-graph-card-title-row">
              <p class="vs-graph-card-title" title="${escapeHtml(node.title)}">${escapeHtml(node.title)}</p>
              ${triggerBadgeHtml}${statusChipHtml}
            </div>
            ${subtitle ? `<p class="vs-graph-card-url" title="${escapeHtml(subtitle)}">${escapeHtml(subtitle)}</p>` : ''}
          </div>
          <div class="vs-graph-card-actions">
            ${node.isIndependent ? `<span class="vs-graph-card-badge indep">Independent</span>` : ''}
            <button class="vs-graph-edit-btn" aria-label="Edit step" type="button">
              <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:15px;height:15px;fill:currentColor;"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34a.9959.9959 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"></path></svg>
            </button>
            <button class="vs-graph-menu-btn" aria-label="More actions" type="button">
              <svg class="MuiSvgIcon-root" viewBox="0 0 24 24" style="width:17px;height:17px;fill:currentColor;"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2m0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2m0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2"></path></svg>
            </button>
          </div>
        </div>
      `
    }

    const titleEl = card.querySelector<HTMLElement>('.vs-graph-card-title, .vs-graph-rhombus-title, .vs-graph-circle-title')
    if (titleEl) {
      titleEl.removeAttribute('title')
      const onTitleHover = (e: MouseEvent) => {
        const hasConns = Boolean(
          currentGraphData?.connections.some((c) => c.fromSlug === node.slugName || c.toSlug === node.slugName)
        )
        const shortcut = hasConns
          ? lockedState?.stepSlug === node.slugName
            ? 'Space: Unlock'
            : 'Space: Lock step'
          : undefined
        showTooltip(e.clientX, e.clientY - 10, node.title, shortcut)
      }
      titleEl.addEventListener('mouseenter', onTitleHover)
      titleEl.addEventListener('mousemove', onTitleHover)
      titleEl.addEventListener('mouseleave', () => hideTooltip())
    }

    const onOverviewCardHover = (e: MouseEvent) => {
      if (!overlayEl?.classList.contains('vs-graph-overview-mode')) return
      const sub = node.isElseBlock
        ? 'Else fallback'
        : node.type === 'ifBlock'
          ? (node.statement || node.condition || 'IF Condition')
          : node.type === 'break'
            ? 'Stops flow (Break)'
            : node.type === 'delay'
              ? 'Delay'
              : undefined
      showTooltip(e.clientX, e.clientY - 10, node.title, sub)
    }
    card.addEventListener('mouseenter', onOverviewCardHover)
    card.addEventListener('mousemove', onOverviewCardHover)
    card.addEventListener('mouseleave', () => {
      if (overlayEl?.classList.contains('vs-graph-overview-mode')) {
        hideTooltip()
      }
    })

    const condEl = card.querySelector<HTMLElement>('.vs-graph-rhombus-cond')
    if (condEl) {
      condEl.removeAttribute('title')
      const fullCond = node.condition || node.statement || condEl.textContent || ''
      const onCondHover = (e: MouseEvent) => {
        if (fullCond) {
          showTooltip(e.clientX, e.clientY - 10, node.statement || 'Condition', undefined, node.condition || undefined)
        }
      }
      condEl.addEventListener('mouseenter', onCondHover)
      condEl.addEventListener('mousemove', onCondHover)
      condEl.addEventListener('mouseleave', () => hideTooltip())
    }

    const subtitleEl = card.querySelector<HTMLElement>('.vs-graph-card-url')
    const subtitleText = subtitleEl?.textContent?.trim() || ''
    if (subtitleEl && subtitleText) {
      subtitleEl.removeAttribute('title')
      const onSubHover = (e: MouseEvent) => {
        if (subtitleEl.scrollWidth > subtitleEl.clientWidth + 1) {
          showTooltip(e.clientX, e.clientY - 10, subtitleText)
        }
      }
      subtitleEl.addEventListener('mouseenter', onSubHover)
      subtitleEl.addEventListener('mousemove', onSubHover)
      subtitleEl.addEventListener('mouseleave', () => hideTooltip())
    }

    const editBtn = card.querySelector<HTMLButtonElement>('.vs-graph-edit-btn')
    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        openStepEditor(node)
      })
    }

    const menuBtn = card.querySelector<HTMLButtonElement>('.vs-graph-menu-btn')
    if (menuBtn) {
      menuBtn.addEventListener('click', (e) => {
        e.stopPropagation()
        openStepMenu(node, menuBtn)
      })
    }

    const titleBox = card.querySelector<HTMLElement>('.vs-graph-card-title-box, .vs-graph-rhombus-inner')
    if (titleBox) {
      titleBox.style.cursor = 'pointer'
      titleBox.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return
        openStepEditor(node)
      })
    }

    if (isDelayNode) {
      card.style.cursor = 'pointer'
      card.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return
        openStepEditor(node)
      })
    }

    const updateStepHover = (e: MouseEvent) => {
      if (!currentGraphData) return
      const target = e.target as HTMLElement | null
      const inConns = currentGraphData.connections.filter((c) => c.toSlug === node.slugName)
      const outConns = currentGraphData.connections.filter((c) => c.fromSlug === node.slugName)
      hoveredStepInfo = { node, inConns, outConns }
      if (target?.closest('.vs-graph-row, .vs-graph-nested-row')) {
        return
      }
      if (!lockedState && graphViewMode === 'debug') {
        highlightStepConnections(node)
      }
    }

    card.addEventListener('mouseenter', updateStepHover)
    card.addEventListener('mousemove', updateStepHover)
    card.addEventListener('mouseleave', () => {
      hoveredStepInfo = null
      if (!lockedState && !hoveredConn && !hoveredKeyInfo) {
        clearHighlights()
      }
    })

    const avatar = card.querySelector<HTMLElement>('.vs-graph-card-avatar')
    if (avatar) {
      avatar.style.cursor = 'pointer'
      avatar.addEventListener('click', () => {
        openStepEditor(node)
      })
    }

    // Inputs (With) section - structured table rows (only for standard rectangular cards)
    if (!isIfNode && !isDelayNode && !isBreakNode && node.inputs.length > 0) {
      const inSection = document.createElement('div')
      inSection.className = 'vs-graph-section'

      const inKey = `${node.id}:inputs`
      const isInputsCollapsed = collapsedSections.has(inKey)
      if (isInputsCollapsed) {
        inSection.classList.add('collapsed')
      }

      const secHeader = document.createElement('div')
      secHeader.className = 'vs-graph-section-header'
      secHeader.setAttribute('role', 'button')
      secHeader.setAttribute('aria-expanded', isInputsCollapsed ? 'false' : 'true')
      secHeader.setAttribute('title', 'Click to collapse / expand inputs')
      secHeader.innerHTML = `
        <div class="vs-graph-section-header-left">
          <span class="vs-graph-section-chevron">▾</span>
          <span class="vs-graph-section-tag">With / Inputs</span>
        </div>
        <span class="vs-graph-section-count">${node.inputs.length}</span>
      `
      secHeader.addEventListener('click', (e) => {
        e.stopPropagation()
        const isCollapsed = inSection.classList.toggle('collapsed')
        secHeader.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true')
        if (isCollapsed) collapsedSections.add(inKey)
        else collapsedSections.delete(inKey)
        reflowNodePositions()
      })
      inSection.appendChild(secHeader)

      const rowsList = document.createElement('div')
      rowsList.className = 'vs-graph-rows-list'

      for (const input of node.inputs) {
        const item = createPropertyTreeItem({
          key: input.key,
          value: input.value,
          node,
          isInput: true,
          depth: 0,
          portId: input.id,
          expression: input.expression,
        })
        rowsList.appendChild(item)
      }

      inSection.appendChild(rowsList)
      card.appendChild(inSection)
    }

    // Outputs section - structured table rows (only for standard rectangular cards)
    if (!isIfNode && !isDelayNode && !isBreakNode && node.outputs.length > 0) {
      const outSection = document.createElement('div')
      outSection.className = 'vs-graph-section output-section'

      const outKey = `${node.id}:outputs`
      const isOutputsCollapsed = collapsedSections.has(outKey)
      if (isOutputsCollapsed) {
        outSection.classList.add('collapsed')
      }

      const secHeader = document.createElement('div')
      secHeader.className = 'vs-graph-section-header'
      secHeader.setAttribute('role', 'button')
      secHeader.setAttribute('aria-expanded', isOutputsCollapsed ? 'false' : 'true')
      secHeader.setAttribute('title', 'Click to collapse / expand outputs')
      secHeader.innerHTML = `
        <div class="vs-graph-section-header-left">
          <span class="vs-graph-section-chevron">▾</span>
          <span class="vs-graph-section-tag">Outputs</span>
          ${node.isSampleOutput ? `<span class="vs-graph-sample-badge">Sample</span>` : ''}
        </div>
        <span class="vs-graph-section-count">${node.outputs.length}</span>
      `
      secHeader.addEventListener('click', (e) => {
        e.stopPropagation()
        const isCollapsed = outSection.classList.toggle('collapsed')
        secHeader.setAttribute('aria-expanded', isCollapsed ? 'false' : 'true')
        if (isCollapsed) collapsedSections.add(outKey)
        else collapsedSections.delete(outKey)
        reflowNodePositions()
      })
      outSection.appendChild(secHeader)

      const rowsList = document.createElement('div')
      rowsList.className = 'vs-graph-rows-list'

      for (const output of node.outputs) {
        const item = createPropertyTreeItem({
          key: output.key,
          value: output.value,
          node,
          isInput: false,
          depth: 0,
          portId: output.id,
        })
        rowsList.appendChild(item)
      }

      outSection.appendChild(rowsList)
      card.appendChild(outSection)
    }

    return card
  }

  interface CalculatedConnection {
    conn: FlowGraphConnection
    x1: number
    y1: number
    x2: number
    y2: number
    isSequentialConn: boolean
    isMultiSpan: boolean
    isReverse: boolean
    isVerticalSameCol?: boolean
    laneSide?: 'top' | 'bottom'
    laneIndex?: number
  }

  interface LockedPathState {
    conns: FlowGraphConnection[]
    title: string
    subtitle?: string
    isKeyLock: boolean
    stepSlug?: string
    inConnIds?: string[]
    outConnIds?: string[]
  }

  let lockedState: LockedPathState | null = null
  let hoveredConn: FlowGraphConnection | null = null
  let hoveredKeyInfo: {
    portId: string
    type: 'input' | 'output'
    keyName: string
    stepTitle: string
    conns: FlowGraphConnection[]
  } | null = null
  let hoveredStepInfo: {
    node: FlowGraphNode
    inConns: FlowGraphConnection[]
    outConns: FlowGraphConnection[]
  } | null = null

  function highlightStepConnections(node: FlowGraphNode): void {
    if (!overlayEl || !currentGraphData || lockedState) return
    clearHighlights()

    const svg = overlayEl.querySelector('#vs-graph-svg') as SVGElement | null
    if (!svg) return

    const inConns = currentGraphData.connections.filter((c) => c.toSlug === node.slugName)
    const outConns = currentGraphData.connections.filter((c) => c.fromSlug === node.slugName)

    if (inConns.length > 0 || outConns.length > 0) {
      svg.classList.add('has-active-connection')
      overlayEl.classList.add('has-debug-hover')
    }

    const inIds = new Set(inConns.map((c) => c.id))
    const outIds = new Set(outConns.map((c) => c.id))

    svg.querySelectorAll<SVGPathElement>('.vs-graph-path').forEach((p) => {
      const connId = p.getAttribute('data-conn-id')
      if (!connId) return
      if (inIds.has(connId)) {
        p.classList.add('highlighted', 'highlighted-input', 'pulse-anim')
        svg.appendChild(p)
      } else if (outIds.has(connId)) {
        p.classList.add('highlighted', 'highlighted-output', 'pulse-anim')
        svg.appendChild(p)
      }
    })

    for (const c of inConns) {
      highlightConnectedPorts(c.fromPortId, c.toPortId)
      highlightConnectedCards(c.fromSlug, undefined)
    }
    for (const c of outConns) {
      highlightConnectedPorts(c.fromPortId, c.toPortId)
      highlightConnectedCards(undefined, c.toSlug)
    }

    const selfCard = overlayEl.querySelector(`.vs-graph-card[data-node-id="${node.id}"]`) as HTMLElement | null
    selfCard?.classList.remove('card-connected-highlight', 'card-source-highlight', 'card-target-highlight')
    selfCard?.classList.add('card-step-hovered')

    if (zoom < OVERVIEW_ZOOM_THRESHOLD && selfCard) {
      overlayEl.classList.add('has-debug-hover')
      svg.classList.add('has-active-connection')
      const svgNS = 'http://www.w3.org/2000/svg'
      const getCenter = (el: HTMLElement) => ({
        x: (parseFloat(el.style.left) || 0) + (el.offsetWidth || 108) / 2,
        y: (parseFloat(el.style.top) || 0) + (el.offsetHeight || 108) / 2,
      })
      const selfCenter = getCenter(selfCard)
      const drawDebugCurve = (fromEl: HTMLElement, toEl: HTMLElement, kind: 'input' | 'output') => {
        const a = getCenter(fromEl)
        const b = getCenter(toEl)
        const dx = b.x - a.x
        const dy = b.y - a.y
        const curveOffset = Math.max(40, Math.abs(dx) * 0.45)
        const arcLift = Math.abs(dy) < 20 && Math.abs(dx) > 180 ? -45 : 0
        const d = `M ${a.x} ${a.y} C ${a.x + curveOffset} ${a.y + arcLift}, ${b.x - curveOffset} ${b.y + arcLift}, ${b.x} ${b.y}`
        const path = document.createElementNS(svgNS, 'path')
        path.setAttribute('d', d)
        path.setAttribute('class', `vs-graph-debug-overview-path ${kind}`)
        svg.appendChild(path)
      }
      const seenIn = new Set<string>()
      for (const c of inConns) {
        if (seenIn.has(c.fromSlug)) continue
        seenIn.add(c.fromSlug)
        const fromCard = overlayEl.querySelector(`.vs-graph-card[data-node-id="${c.fromSlug}"]`) as HTMLElement | null
        if (fromCard && fromCard !== selfCard) drawDebugCurve(fromCard, selfCard, 'input')
      }
      const seenOut = new Set<string>()
      for (const c of outConns) {
        if (seenOut.has(c.toSlug)) continue
        seenOut.add(c.toSlug)
        const toCard = overlayEl.querySelector(`.vs-graph-card[data-node-id="${c.toSlug}"]`) as HTMLElement | null
        if (toCard && toCard !== selfCard) drawDebugCurve(selfCard, toCard, 'output')
      }
    }
  }

  function highlightActivePath(conn: FlowGraphConnection): void {
    if (!overlayEl) return
    const svg = overlayEl.querySelector('#vs-graph-svg') as SVGElement | null
    if (!svg) return

    overlayEl.classList.add('has-debug-hover')
    svg.classList.add('has-active-connection')
    const path = svg.querySelector(`.vs-graph-path[data-conn-id="${conn.id}"]`) as SVGPathElement | null
    if (path) {
      path.classList.add('highlighted', 'pulse-anim')
    }

    highlightConnectedPorts(conn.fromPortId, conn.toPortId)
    highlightConnectedCards(conn.fromSlug, conn.toSlug)
  }

  function highlightConnectedCards(fromSlug?: string, toSlug?: string): void {
    if (!overlayEl) return
    if (fromSlug) {
      const card = overlayEl.querySelector(`.vs-graph-card[data-node-id="${fromSlug}"]`)
      card?.classList.add('card-connected-highlight', 'card-source-highlight')
    }
    if (toSlug) {
      const card = overlayEl.querySelector(`.vs-graph-card[data-node-id="${toSlug}"]`)
      card?.classList.add('card-connected-highlight', 'card-target-highlight')
    }
  }

  function showLockPill(title: string, subtitle?: string): void {
    if (!overlayEl) return
    let pill = overlayEl.querySelector('#vs-graph-lock-pill') as HTMLElement | null
    if (!pill) {
      pill = document.createElement('div')
      pill.id = 'vs-graph-lock-pill'
      pill.className = 'vs-graph-lock-pill'
      overlayEl.appendChild(pill)
    }

    pill.innerHTML = `
      <span class="vs-lock-icon">🔒</span>
      <span class="vs-lock-text">${escapeHtml(title)}</span>
      ${subtitle ? `<span class="vs-lock-val"> ${escapeHtml(subtitle)}</span>` : ''}
      <span class="vs-lock-hint">Press Space to unlock</span>
      <button class="vs-lock-close" title="Unlock">✕</button>
    `

    pill.querySelector('.vs-lock-close')?.addEventListener('click', (e) => {
      e.stopPropagation()
      unlockActivePaths(true)
    })
  }

  function lockActivePaths(
    conns: FlowGraphConnection[],
    title: string,
    subtitle = '',
    isKeyLock = false,
    stepMeta?: { stepSlug: string; inConns: FlowGraphConnection[]; outConns: FlowGraphConnection[] }
  ): void {
    unlockActivePaths(false)
    if (!overlayEl || conns.length === 0) return

    const inConnIds = stepMeta
      ? stepMeta.inConns.map((c) => c.id)
      : isKeyLock && hoveredKeyInfo?.type === 'input'
        ? conns.map((c) => c.id)
        : []
    const outConnIds = stepMeta
      ? stepMeta.outConns.map((c) => c.id)
      : isKeyLock && hoveredKeyInfo?.type === 'output'
        ? conns.map((c) => c.id)
        : []

    lockedState = {
      conns,
      title,
      subtitle,
      isKeyLock,
      stepSlug: stepMeta?.stepSlug,
      inConnIds,
      outConnIds,
    }

    const svg = overlayEl.querySelector('#vs-graph-svg') as SVGElement | null
    if (!svg) return

    overlayEl.classList.add('has-debug-hover')
    svg.classList.add('has-active-connection')
    const connIdSet = new Set(conns.map((c) => c.id))
    const inIdSet = new Set(inConnIds)
    const outIdSet = new Set(outConnIds)

    svg.querySelectorAll<SVGPathElement>('.vs-graph-path').forEach((p) => {
      const connId = p.getAttribute('data-conn-id')
      if (connId && connIdSet.has(connId)) {
        p.classList.add('highlighted', 'locked')
        if (inIdSet.has(connId)) p.classList.add('locked-input')
        if (outIdSet.has(connId)) p.classList.add('locked-output')
        svg.appendChild(p)
      } else {
        p.classList.remove('highlighted', 'highlighted-input', 'highlighted-output', 'locked', 'locked-input', 'locked-output', 'pulse-anim')
      }
    })

    if (stepMeta) {
      for (const c of stepMeta.inConns) {
        highlightConnectedPorts(c.fromPortId, c.toPortId)
        highlightConnectedCards(c.fromSlug, undefined)
      }
      for (const c of stepMeta.outConns) {
        highlightConnectedPorts(c.fromPortId, c.toPortId)
        highlightConnectedCards(undefined, c.toSlug)
      }
      const selfCard = overlayEl.querySelector(`.vs-graph-card[data-node-id="${stepMeta.stepSlug}"]`)
      selfCard?.classList.remove('card-connected-highlight', 'card-source-highlight', 'card-target-highlight')
      selfCard?.classList.add('card-step-hovered')
    } else {
      for (const c of conns) {
        highlightConnectedPorts(c.fromPortId, c.toPortId)
        highlightConnectedCards(c.fromSlug, c.toSlug)
      }
    }

    showLockPill(title, subtitle)
  }

  function unlockActivePaths(resetHighlights = true): void {
    if (!lockedState && !overlayEl?.querySelector('#vs-graph-lock-pill')) return
    lockedState = null

    const pill = overlayEl?.querySelector('#vs-graph-lock-pill')
    pill?.remove()

    const svg = overlayEl?.querySelector('#vs-graph-svg') as SVGElement | null
    if (svg) {
      svg.querySelectorAll('.vs-graph-path.locked').forEach((p) => p.classList.remove('locked', 'locked-input', 'locked-output'))
    }
    overlayEl?.classList.remove('has-debug-hover')

    if (resetHighlights) {
      if (hoveredConn) {
        highlightActivePath(hoveredConn)
      } else if (hoveredKeyInfo && hoveredKeyInfo.conns.length > 0) {
        highlightPortAndCurves(hoveredKeyInfo.portId, hoveredKeyInfo.type, hoveredKeyInfo.keyName, hoveredKeyInfo.stepTitle)
      } else if (hoveredStepInfo) {
        highlightStepConnections(hoveredStepInfo.node)
      } else {
        clearHighlights()
      }
    }
  }

  function renderOverviewFlowGuides(svg: SVGElement, transformLayer: HTMLElement): void {
    const svgNS = 'http://www.w3.org/2000/svg'
    const getBox = (el: HTMLElement) => {
      const left = parseFloat(el.style.left) || 0
      const top = parseFloat(el.style.top) || 0
      const width = el.offsetWidth || 108
      const height = el.offsetHeight || 108
      const notRun = el.classList.contains('vs-graph-card-not-run')
      const isBreak = el.classList.contains('vs-graph-card-break') || el.classList.contains('vs-graph-card-error')
      const isIfFalse = el.classList.contains('vs-if-res-false')
      return {
        left,
        top,
        width,
        height,
        right: left + width,
        bottom: top + height,
        cx: left + width / 2,
        cy: top + height / 2,
        notRun,
        isBreak,
        isIfFalse,
      }
    }

    const isAbsentPreview = (val?: string): boolean => {
      if (val === undefined) return false
      const v = val.trim()
      return v === '' || v === 'undefined' || v === 'null' || v === '""' || v === "''"
    }

    const isEdgeValueAbsent = (fromSlug?: string | null, toSlug?: string | null): boolean => {
      if (!fromSlug || !toSlug || !currentGraphData) return false
      const dataConns = currentGraphData.connections.filter(
        (c) =>
          c.fromSlug === fromSlug &&
          c.toSlug === toSlug &&
          c.expression !== 'if-branch' &&
          c.expression !== 'break-flow' &&
          c.expression !== 'sequential'
      )
      return dataConns.some((c) => isAbsentPreview(c.valuePreview))
    }

    const drawGuide = (x1: number, y1: number, x2: number, y2: number, opts?: { notRun?: boolean; isBreak?: boolean; isAbsent?: boolean }) => {
      const path = document.createElementNS(svgNS, 'path')
      const dx = Math.abs(x2 - x1)
      const dy = Math.abs(y2 - y1)
      let d: string
      if (y2 > y1 + 36 && dx < 140) {
        const cOffset = Math.max(24, dy * 0.45)
        d = `M ${x1} ${y1} C ${x1} ${y1 + cOffset}, ${x2} ${y2 - cOffset}, ${x2} ${y2}`
      } else {
        const cOffset = Math.max(28, dx * 0.48)
        d = `M ${x1} ${y1} C ${x1 + cOffset} ${y1}, ${x2 - cOffset} ${y2}, ${x2} ${y2}`
      }
      path.setAttribute('d', d)
      let cls = 'vs-graph-flow-guide'
      if (opts?.notRun) cls += ' not-run'
      else if (opts?.isBreak || opts?.isAbsent) cls += ' break-guide'
      path.setAttribute('class', cls)
      svg.appendChild(path)
    }

    // 1. Top-level stage-to-stage flow guide
    const topCards = Array.from(
      transformLayer.querySelectorAll<HTMLElement>('.vs-graph-card[data-col]:not([data-if-member]):not([data-independent="true"])')
    )
    const stageMap = new Map<number, { cards: HTMLElement[]; groups: HTMLElement[] }>()
    for (const c of topCards) {
      const col = parseInt(c.getAttribute('data-col') || '0', 10)
      if (!stageMap.has(col)) stageMap.set(col, { cards: [], groups: [] })
      stageMap.get(col)!.cards.push(c)
    }
    const topGroups = Array.from(transformLayer.querySelectorAll<HTMLElement>('.vs-graph-if-group:not([data-parent-if-group])'))
    for (const g of topGroups) {
      const col = parseInt(g.getAttribute('data-if-stage-col') || '1', 10)
      if (!stageMap.has(col)) stageMap.set(col, { cards: [], groups: [] })
      stageMap.get(col)!.groups.push(g)
    }

    const sortedStages = Array.from(stageMap.keys()).sort((a, b) => a - b)
    for (let i = 0; i < sortedStages.length - 1; i++) {
      const curBucket = stageMap.get(sortedStages[i]!)!
      const nextBucket = stageMap.get(sortedStages[i + 1]!)!

      const outAnchors: Array<{ x: number; y: number; notRun: boolean; slug: string | null }> = []
      for (const c of curBucket.cards) {
        const b = getBox(c)
        if (!b.isBreak) outAnchors.push({ x: b.right, y: b.cy, notRun: b.notRun, slug: c.getAttribute('data-node-id') })
      }
      if (outAnchors.length === 0 && curBucket.groups.length > 0) {
        for (const g of curBucket.groups) {
          const gid = g.getAttribute('data-if-group') || ''
          const gb = getBox(g)
          const cond = gid
            ? transformLayer.querySelector<HTMLElement>(`.vs-graph-card[data-if-member="${gid}"][data-if-role="condition"]`)
            : null
          const condNotRun = cond ? cond.classList.contains('vs-graph-card-not-run') : false
          outAnchors.push({ x: gb.right, y: gb.cy, notRun: condNotRun, slug: gid })
        }
      }

      const inAnchors: Array<{ x: number; y: number; notRun: boolean; isBreak: boolean; slug: string | null }> = []
      for (const c of nextBucket.cards) {
        const b = getBox(c)
        inAnchors.push({ x: b.left, y: b.cy, notRun: b.notRun, isBreak: b.isBreak, slug: c.getAttribute('data-node-id') })
      }
      for (const g of nextBucket.groups) {
        const gid = g.getAttribute('data-if-group') || ''
        const cond = gid
          ? transformLayer.querySelector<HTMLElement>(`.vs-graph-card[data-if-member="${gid}"][data-if-role="condition"]`)
          : null
        if (cond) {
          const b = getBox(cond)
          inAnchors.push({ x: b.left, y: b.cy, notRun: b.notRun, isBreak: false, slug: gid })
        }
      }

      const primaryOut = outAnchors.find((a) => !a.notRun) || outAnchors[0]
      if (primaryOut) {
        for (const target of inAnchors) {
          const edgeNotRun = primaryOut.notRun || target.notRun
          drawGuide(primaryOut.x, primaryOut.y, target.x, target.y, {
            notRun: edgeNotRun,
            isBreak: target.isBreak,
            isAbsent: !edgeNotRun && isEdgeValueAbsent(primaryOut.slug, target.slug),
          })
        }
      }
    }

    // 2. Inside every IF / ELSE group: condition rhombus -> branch steps -> break / nested IFs
    const allGroups = Array.from(transformLayer.querySelectorAll<HTMLElement>('.vs-graph-if-group'))
    for (const groupEl of allGroups) {
      const groupSlug = groupEl.getAttribute('data-if-group') || ''
      if (!groupSlug) continue
      const members = Array.from(transformLayer.querySelectorAll<HTMLElement>(`.vs-graph-card[data-if-member="${groupSlug}"]`))
      const condCard = members.find((m) => m.getAttribute('data-if-role') === 'condition')
      if (!condCard) continue
      const condBox = getBox(condCard)
      const branchStopped = condBox.notRun || condBox.isIfFalse

      const indepCards = members.filter((m) => m.getAttribute('data-if-indep') === 'true')
      const depCards = members.filter((m) => m.hasAttribute('data-rel-col'))
      const childGroups = Array.from(transformLayer.querySelectorAll<HTMLElement>(`.vs-graph-if-group[data-parent-if-group="${groupSlug}"]`))

      // Connect condition -> independent steps inside IF (chained or fanned)
      if (indepCards.length > 0) {
        const firstIndep = getBox(indepCards[0]!)
        drawGuide(condBox.right, condBox.cy, firstIndep.left, firstIndep.cy, {
          notRun: branchStopped || firstIndep.notRun,
          isBreak: firstIndep.isBreak,
        })
        for (let k = 0; k < indepCards.length - 1; k++) {
          const a = getBox(indepCards[k]!)
          const b = getBox(indepCards[k + 1]!)
          drawGuide(a.right, a.cy, b.left, b.cy, {
            notRun: branchStopped || a.notRun || b.notRun,
            isBreak: b.isBreak,
          })
        }
      }

      // Connect condition -> sub-stage 0 -> sub-stage 1 -> ...
      const subStages = new Map<number, HTMLElement[]>()
      const hasSubStages = childGroups.some((cg) => cg.hasAttribute('data-if-substage'))
      for (const c of depCards) {
        const ss = parseInt(c.getAttribute('data-rel-col') || '0', 10)
        if (!subStages.has(ss)) subStages.set(ss, [])
        subStages.get(ss)!.push(c)
      }
      if (hasSubStages) {
        for (const cg of childGroups) {
          const ss = parseInt(cg.getAttribute('data-if-substage') || '0', 10)
          const cgid = cg.getAttribute('data-if-group') || ''
          const childCond = cgid
            ? transformLayer.querySelector<HTMLElement>(`.vs-graph-card[data-if-member="${cgid}"][data-if-role="condition"]`)
            : null
          if (childCond) {
            if (!subStages.has(ss)) subStages.set(ss, [])
            subStages.get(ss)!.push(childCond)
          }
        }
      }

      const sortedSS = Array.from(subStages.keys()).sort((a, b) => a - b)
      if (sortedSS.length > 0) {
        const firstTargets = subStages.get(sortedSS[0]!)!
        for (const t of firstTargets) {
          const tb = getBox(t)
          drawGuide(condBox.right, condBox.cy, tb.left, tb.cy, {
            notRun: branchStopped || tb.notRun,
            isBreak: tb.isBreak,
          })
        }
        for (let sIdx = 0; sIdx < sortedSS.length - 1; sIdx++) {
          const curItems = subStages.get(sortedSS[sIdx]!)!
          const nextItems = subStages.get(sortedSS[sIdx + 1]!)!
          const curPrimary = curItems.find((el) => !el.classList.contains('vs-graph-card-not-run') && !el.classList.contains('vs-graph-card-break')) || curItems[0]
          if (!curPrimary) continue
          const sb = getBox(curPrimary)
          if (sb.isBreak) continue
          const curSlug = curPrimary.getAttribute('data-node-id')
          for (const nt of nextItems) {
            const tb = getBox(nt)
            const edgeNotRun = branchStopped || sb.notRun || tb.notRun
            drawGuide(sb.right, sb.cy, tb.left, tb.cy, {
              notRun: edgeNotRun,
              isBreak: tb.isBreak,
              isAbsent: !edgeNotRun && isEdgeValueAbsent(curSlug, nt.getAttribute('data-node-id')),
            })
          }
        }
      } else if (!hasSubStages && childGroups.length > 0) {
        for (const cg of childGroups) {
          const cgid = cg.getAttribute('data-if-group') || ''
          const childCond = cgid
            ? transformLayer.querySelector<HTMLElement>(`.vs-graph-card[data-if-member="${cgid}"][data-if-role="condition"]`)
            : null
          if (childCond) {
            const tb = getBox(childCond)
            drawGuide(condBox.right, condBox.cy, tb.left, tb.cy, {
              notRun: branchStopped || tb.notRun,
            })
          }
        }
      }
    }
  }

  function renderConnections(): void {
    if (!currentGraphData || !overlayEl) return
    const svg = overlayEl.querySelector('#vs-graph-svg') as SVGElement | null
    const transformLayer = overlayEl.querySelector('#vs-graph-transform-layer') as HTMLElement | null
    if (!svg || !transformLayer) return

    svg.innerHTML = ''
    if (zoom < OVERVIEW_ZOOM_THRESHOLD) {
      renderOverviewFlowGuides(svg, transformLayer)
      return
    }
    const layerRect = transformLayer.getBoundingClientRect()
    const allCards = Array.from(transformLayer.querySelectorAll<HTMLElement>('.vs-graph-card'))

    let minFlowCardTop = Infinity
    let maxFlowCardBottom = 320
    const cardBoxes: Array<{ id: string; left: number; right: number; top: number; bottom: number }> = []
    for (const card of allCards) {
      if (card.closest('.vs-graph-independent-lane')) continue
      const cTop = parseFloat(card.style.top) || 80
      const cLeft = parseFloat(card.style.left) || 0
      const cWidth = card.offsetWidth || 360
      const cHeight = card.offsetHeight || 180
      if (cTop > 1400) continue
      minFlowCardTop = Math.min(minFlowCardTop, cTop)
      maxFlowCardBottom = Math.max(maxFlowCardBottom, cTop + cHeight)
      const nodeId = card.getAttribute('data-node-id') || ''
      cardBoxes.push({ id: nodeId, left: cLeft, right: cLeft + cWidth, top: cTop, bottom: cTop + cHeight })
    }
    if (!Number.isFinite(minFlowCardTop)) minFlowCardTop = 80
    const flowMidY = (minFlowCardTop + maxFlowCardBottom) / 2

    const calculatedConns: CalculatedConnection[] = []

    for (const conn of currentGraphData.connections) {
      const escFromPort = window.CSS.escape(conn.fromPortId)
      const escToPort = window.CSS.escape(conn.toPortId)
      let fromEl = (transformLayer.querySelector(`.port-out[data-port-id="${escFromPort}"]`) ||
        transformLayer.querySelector(`.vs-graph-row[data-port-id="${escFromPort}"]`) ||
        transformLayer.querySelector(`.vs-graph-nested-row[data-port-id="${escFromPort}"]`)) as HTMLElement | null
      let toEl = (transformLayer.querySelector(`.port-in[data-port-id="${escToPort}"]`) ||
        transformLayer.querySelector(`.vs-graph-row[data-port-id="${escToPort}"]`) ||
        transformLayer.querySelector(`.vs-graph-nested-row[data-port-id="${escToPort}"]`)) as HTMLElement | null

      if (!fromEl && conn.fromSlug) {
        fromEl = transformLayer.querySelector(`.vs-graph-card[data-node-id="${conn.fromSlug}"]`) as HTMLElement | null
      }
      if (!toEl && conn.toSlug) {
        toEl = transformLayer.querySelector(`.vs-graph-card[data-node-id="${conn.toSlug}"]`) as HTMLElement | null
      }

      if (!fromEl || !toEl) continue

      let fromTargetEl: HTMLElement = fromEl
      let toTargetEl: HTMLElement = toEl

      const fromCollapsed = fromEl.offsetParent === null
      const toCollapsed = toEl.offsetParent === null

      if (fromCollapsed) {
        const fromCard = fromEl.closest('.vs-graph-card')
        const outHeader = (fromCard?.querySelector('.output-section .vs-graph-section-header') || fromCard) as HTMLElement | null
        if (outHeader) fromTargetEl = outHeader
      }

      if (toCollapsed) {
        const toCard = toEl.closest('.vs-graph-card')
        const inHeader = (toCard?.querySelector('.vs-graph-section:not(.output-section) .vs-graph-section-header') || toCard) as HTMLElement | null
        if (inHeader) toTargetEl = inHeader
      }

      const fromRect = fromTargetEl.getBoundingClientRect()
      const toRect = toTargetEl.getBoundingClientRect()

      const isFromDot = !fromCollapsed && fromTargetEl.classList.contains('vs-graph-port-dot')
      const isToDot = !toCollapsed && toTargetEl.classList.contains('vs-graph-port-dot')
      const isFromCard = fromTargetEl.classList.contains('vs-graph-card')
      const isToCard = toTargetEl.classList.contains('vs-graph-card')
      const isFromCenteredShape =
        isFromCard &&
        (fromTargetEl.classList.contains('vs-graph-card-rhombus') ||
          fromTargetEl.classList.contains('vs-graph-card-circle') ||
          fromTargetEl.classList.contains('vs-graph-card-break'))
      const isToCenteredShape =
        isToCard &&
        (toTargetEl.classList.contains('vs-graph-card-rhombus') ||
          toTargetEl.classList.contains('vs-graph-card-circle') ||
          toTargetEl.classList.contains('vs-graph-card-break'))

      const fromCardEl = fromTargetEl.closest('.vs-graph-card') as HTMLElement | null
      const toCardEl = toTargetEl.closest('.vs-graph-card') as HTMLElement | null
      const fromColAttr = fromCardEl?.getAttribute('data-col')
      const toColAttr = toCardEl?.getAttribute('data-col')
      const fromCardRect = fromCardEl?.getBoundingClientRect()
      const toCardRect = toCardEl?.getBoundingClientRect()

      const isVerticalSameCol =
        Boolean(
          fromColAttr &&
            toColAttr &&
            fromColAttr === toColAttr &&
            fromCardRect &&
            toCardRect &&
            toCardRect.top > fromCardRect.bottom - 10 &&
            (conn.expression === 'if-branch' || conn.expression === 'break-flow' || (!isFromDot && !isToDot))
        )

      const fromX = isVerticalSameCol && fromCardRect
        ? fromCardRect.left + fromCardRect.width / 2 - layerRect.left
        : isFromDot
          ? fromRect.left + fromRect.width / 2 - layerRect.left
          : fromRect.right - layerRect.left
      const toX = isVerticalSameCol && toCardRect
        ? toCardRect.left + toCardRect.width / 2 - layerRect.left
        : isToDot
          ? toRect.left + toRect.width / 2 - layerRect.left
          : toRect.left - layerRect.left

      const x1 = fromX / zoom
      const y1 = (
        isVerticalSameCol && fromCardRect
          ? fromCardRect.bottom - layerRect.top
          : isFromCard && !isFromCenteredShape
            ? fromRect.top + 28 - layerRect.top
            : fromRect.top + fromRect.height / 2 - layerRect.top
      ) / zoom
      const x2 = toX / zoom
      const y2 = (
        isVerticalSameCol && toCardRect
          ? toCardRect.top - layerRect.top
          : isToCard && !isToCenteredShape
            ? toRect.top + 28 - layerRect.top
            : toRect.top + toRect.height / 2 - layerRect.top
      ) / zoom

      const isSequentialConn = conn.expression === 'sequential'
      const fromNode = conn.fromSlug === 'trigger' ? currentGraphData.trigger : currentGraphData.steps.find((s) => s.slugName === conn.fromSlug)
      const toNode = currentGraphData.steps.find((s) => s.slugName === conn.toSlug)
      const isReverse = !isVerticalSameCol && x2 < x1 - 20
      const minX = Math.min(x1, x2)
      const maxX = Math.max(x1, x2)
      const minY = Math.min(y1, y2)
      const maxY = Math.max(y1, y2)
      const crossesIntermediateCard =
        !isSequentialConn &&
        !isVerticalSameCol &&
        cardBoxes.some(
          (box) =>
            box.id !== conn.fromSlug &&
            box.id !== conn.toSlug &&
            box.right > minX + 12 &&
            box.left < maxX - 12 &&
            box.bottom > minY - 14 &&
            box.top < maxY + 14
        )
      const fromDepth = fromNode?.depth ?? 0
      const toDepth = toNode?.depth ?? 1
      const isDelaySkip =
        !isSequentialConn &&
        !isVerticalSameCol &&
        currentGraphData.connections.some((c) => c.expression === 'sequential') &&
        Math.abs(toDepth - fromDepth) > 1
      const isMultiSpan = isReverse || crossesIntermediateCard || isDelaySkip

      calculatedConns.push({
        conn,
        x1,
        y1,
        x2,
        y2,
        isSequentialConn,
        isMultiSpan,
        isReverse,
        isVerticalSameCol,
      })
    }

    // Allocate wide-spread outward top & bottom lanes for reverse and card-crossing/delay-skip connections
    const multiSpanConns = calculatedConns.filter((c) => c.isMultiSpan)
    multiSpanConns.sort((a, b) => (a.x1 - b.x1) || (a.x2 - b.x2) || (a.y1 - b.y1))

    const topLaneOccupiedUntil: number[] = []
    const bottomLaneOccupiedUntil: number[] = []
    let balanceCounter = 0

    for (const item of multiSpanConns) {
      const spanStart = Math.min(item.x1, item.x2)
      const spanEnd = Math.max(item.x1, item.x2)
      const avgY = (item.y1 + item.y2) / 2
      const preferTop = !item.isReverse && (avgY < flowMidY - 15 || (Math.abs(avgY - flowMidY) <= 15 && balanceCounter % 2 === 0))
      balanceCounter++

      const targetLanes = preferTop ? topLaneOccupiedUntil : bottomLaneOccupiedUntil
      item.laneSide = preferTop ? 'top' : 'bottom'

      let assigned = -1
      for (let l = 0; l < targetLanes.length; l++) {
        const occ = targetLanes[l]
        if (occ !== undefined && occ < spanStart - 36) {
          assigned = l
          targetLanes[l] = spanEnd + 36
          break
        }
      }
      if (assigned === -1) {
        assigned = targetLanes.length
        targetLanes.push(spanEnd + 36)
      }
      item.laneIndex = assigned
    }

    const topBaseLaneY = minFlowCardTop - 36
    const bottomBaseLaneY = Math.max(340, maxFlowCardBottom + 36)

    for (let idx = 0; idx < calculatedConns.length; idx++) {
      const item = calculatedConns[idx]!
      let pathD: string
      if (item.isVerticalSameCol) {
        const dy = Math.max(24, (item.y2 - item.y1) * 0.45)
        pathD = `M ${item.x1} ${item.y1} C ${item.x1} ${item.y1 + dy}, ${item.x2} ${item.y2 - dy}, ${item.x2} ${item.y2}`
      } else if (item.isMultiSpan && item.laneIndex !== undefined) {
        const laneY =
          item.laneSide === 'top'
            ? topBaseLaneY - item.laneIndex * 28
            : bottomBaseLaneY + item.laneIndex * 28
        if (item.isReverse) {
          const corner = 64
          pathD = `M ${item.x1} ${item.y1} C ${item.x1 + corner} ${item.y1}, ${item.x1 + corner} ${laneY}, ${item.x1} ${laneY} L ${item.x2} ${laneY} C ${item.x2 - corner} ${laneY}, ${item.x2 - corner} ${item.y2}, ${item.x2} ${item.y2}`
        } else {
          const span = Math.max(80, item.x2 - item.x1)
          const lead = Math.min(90, span * 0.22)
          const ctrlX = Math.min(55, lead * 0.65)
          pathD = `M ${item.x1} ${item.y1} C ${item.x1 + ctrlX} ${item.y1}, ${item.x1 + ctrlX} ${laneY}, ${item.x1 + lead} ${laneY} L ${item.x2 - lead} ${laneY} C ${item.x2 - ctrlX} ${laneY}, ${item.x2 - ctrlX} ${item.y2}, ${item.x2} ${item.y2}`
        }
      } else {
        const dx = Math.max(50, (item.x2 - item.x1) * 0.45)
        pathD = `M ${item.x1} ${item.y1} C ${item.x1 + dx} ${item.y1}, ${item.x2 - dx} ${item.y2}, ${item.x2} ${item.y2}`
      }

      const isLocked = lockedState?.conns.some((c) => c.id === item.conn.id) ?? false
      const isNotRunConn = item.conn.hasRun === false

      // Invisible fat hit-area path for smooth, reliable hover tracking
      const hitPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      hitPath.setAttribute('d', pathD)
      hitPath.setAttribute('class', 'vs-graph-path-hitarea')
      hitPath.setAttribute('data-conn-id', item.conn.id)
      hitPath.setAttribute('data-from-port', item.conn.fromPortId)
      hitPath.setAttribute('data-to-port', item.conn.toPortId)
      if (isNotRunConn) {
        hitPath.setAttribute('data-execution', 'not-run')
      }

      const isIfBranchConn = item.conn.expression === 'if-branch'
      const isBreakConn = item.conn.expression === 'break-flow'

      let pathClass = item.isSequentialConn
        ? isLocked
          ? 'vs-graph-path sequential highlighted locked'
          : 'vs-graph-path sequential'
        : isIfBranchConn
          ? isLocked
            ? 'vs-graph-path if-branch highlighted locked'
            : 'vs-graph-path if-branch'
          : isBreakConn
            ? isLocked
              ? 'vs-graph-path break-flow highlighted locked'
              : 'vs-graph-path break-flow'
            : isLocked
              ? 'vs-graph-path highlighted locked'
              : 'vs-graph-path'

      if (isLocked) {
        if (lockedState?.inConnIds?.includes(item.conn.id)) pathClass += ' highlighted-input locked-input'
        if (lockedState?.outConnIds?.includes(item.conn.id)) pathClass += ' highlighted-output locked-output'
      }

      if (isNotRunConn) {
        pathClass += ' not-run'
      } else if (!item.isSequentialConn && !isIfBranchConn && !isBreakConn) {
        const vp = (item.conn.valuePreview ?? '').trim()
        if (vp === '' || vp === 'undefined' || vp === 'null' || vp === '""' || vp === "''") {
          pathClass += ' absent-value'
        }
      }

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', pathD)
      path.setAttribute('class', pathClass)
      path.setAttribute('data-conn-id', item.conn.id)
      path.setAttribute('data-from-port', item.conn.fromPortId)
      path.setAttribute('data-to-port', item.conn.toPortId)
      if (isNotRunConn) {
        path.setAttribute('data-execution', 'not-run')
      }

      const onWireEnter = (e: MouseEvent) => {
        hoveredConn = item.conn
        hoveredKeyInfo = null
        const tip = item.isSequentialConn
          ? `Sequential Order: ${item.conn.fromSlug} ➔ ${item.conn.toSlug}`
          : `${item.conn.fromSlug}.${item.conn.fromField} ➔ ${item.conn.toSlug}.${item.conn.toField}`
        const isThisLocked = lockedState?.conns.some((c) => c.id === item.conn.id)
        const shortcut = isThisLocked ? 'Space: Unlock' : 'Space: Lock path • Click for details'
        let detail = item.isSequentialConn
          ? 'Sequential execution flow'
          : (item.conn.expression ? `${item.conn.expression} = ${item.conn.valuePreview}` : `Value: ${item.conn.valuePreview}`)
        if (item.conn.hasRun === false) {
          detail = `${detail} • (Not executed in this log)`
        }
        showTooltip(e.clientX, e.clientY, tip, shortcut, detail)
        if (lockedState) return
        highlightActivePath(item.conn)
      }

      const onWireMove = (e: MouseEvent) => {
        const tip = item.isSequentialConn
          ? `Sequential Order: ${item.conn.fromSlug} ➔ ${item.conn.toSlug}`
          : `${item.conn.fromSlug}.${item.conn.fromField} ➔ ${item.conn.toSlug}.${item.conn.toField}`
        const isThisLocked = lockedState?.conns.some((c) => c.id === item.conn.id)
        const shortcut = isThisLocked ? 'Space: Unlock' : 'Space: Lock path • Click for details'
        let detail = item.isSequentialConn
          ? 'Sequential execution flow'
          : (item.conn.expression ? `${item.conn.expression} = ${item.conn.valuePreview}` : `Value: ${item.conn.valuePreview}`)
        if (item.conn.hasRun === false) {
          detail = `${detail} • (Not executed in this log)`
        }
        showTooltip(e.clientX, e.clientY, tip, shortcut, detail)
      }

      const onWireLeave = () => {
        hoveredConn = null
        hideTooltip()
        if (lockedState) return
        clearHighlights()
      }

      const onWireClick = () => {
        showDetailsModal(`Connection: ${item.conn.fromSlug}.${item.conn.fromField} ➔ ${item.conn.toSlug}.${item.conn.toField}`, {
          fromStep: item.conn.fromSlug,
          fromField: item.conn.fromField,
          toStep: item.conn.toSlug,
          toField: item.conn.toField,
          expression: item.conn.expression,
          runtimeValue: item.conn.valuePreview,
        })
      }

      hitPath.addEventListener('mouseenter', onWireEnter)
      hitPath.addEventListener('mousemove', onWireMove)
      hitPath.addEventListener('mouseleave', onWireLeave)
      hitPath.addEventListener('click', onWireClick)

      path.addEventListener('mouseenter', onWireEnter)
      path.addEventListener('mousemove', onWireMove)
      path.addEventListener('mouseleave', onWireLeave)
      path.addEventListener('click', onWireClick)

      svg.appendChild(hitPath)
      svg.appendChild(path)
    }

    if (lockedState) {
      overlayEl.classList.add('has-debug-hover')
      svg.classList.add('has-active-connection')
      const inSet = new Set(lockedState.inConnIds || [])
      const outSet = new Set(lockedState.outConnIds || [])
      for (const c of lockedState.conns) {
        highlightConnectedPorts(c.fromPortId, c.toPortId)
        if (lockedState.stepSlug) {
          if (inSet.has(c.id)) highlightConnectedCards(c.fromSlug, undefined)
          if (outSet.has(c.id)) highlightConnectedCards(undefined, c.toSlug)
        } else {
          highlightConnectedCards(c.fromSlug, c.toSlug)
        }
      }
      if (lockedState.stepSlug) {
        const selfCard = overlayEl.querySelector(`.vs-graph-card[data-node-id="${lockedState.stepSlug}"]`)
        selfCard?.classList.remove('card-connected-highlight', 'card-source-highlight', 'card-target-highlight')
        selfCard?.classList.add('card-step-hovered')
      }
      showLockPill(lockedState.title, lockedState.subtitle)
    } else if (hoveredStepInfo && graphViewMode === 'debug') {
      highlightStepConnections(hoveredStepInfo.node)
    } else if (hoveredKeyInfo && hoveredKeyInfo.conns.length > 0) {
      highlightPortAndCurves(hoveredKeyInfo.portId, hoveredKeyInfo.type, hoveredKeyInfo.keyName, hoveredKeyInfo.stepTitle)
    } else if (hoveredConn) {
      highlightActivePath(hoveredConn)
    } else {
      svg.classList.remove('has-active-connection')
      overlayEl.classList.remove('has-debug-hover')
    }
  }

  function highlightPortAndCurves(portId: string, type: 'input' | 'output', keyName?: string, stepTitle?: string): void {
    if (!overlayEl) return
    const svg = overlayEl.querySelector('#vs-graph-svg') as SVGElement | null
    if (!svg) return

    clearHighlights()

    const matchingConns = currentGraphData?.connections.filter((c) =>
      type === 'output' ? c.fromPortId === portId : c.toPortId === portId
    ) || []

    if (matchingConns.length === 0) {
      hoveredKeyInfo = null
      return
    }

    if (keyName && stepTitle) {
      hoveredKeyInfo = {
        portId,
        type,
        keyName,
        stepTitle,
        conns: matchingConns,
      }
      hoveredConn = null
    }

    overlayEl.classList.add('has-debug-hover')
    svg.classList.add('has-active-connection')
    const paths = Array.from(overlayEl.querySelectorAll<SVGPathElement>('.vs-graph-path'))

    for (const p of paths) {
      const fromPort = p.getAttribute('data-from-port')
      const toPort = p.getAttribute('data-to-port')

      if ((type === 'output' && fromPort === portId) || (type === 'input' && toPort === portId)) {
        p.classList.add('highlighted', type === 'input' ? 'highlighted-input' : 'highlighted-output', 'pulse-anim')
        if (fromPort) {
          const escFrom = window.CSS.escape(fromPort)
          const fromRow = overlayEl.querySelector(`.vs-graph-row[data-port-id="${escFrom}"], .vs-graph-nested-row[data-port-id="${escFrom}"]`)
          fromRow?.classList.add('highlighted-source')
          fromRow?.querySelector('.port-out')?.classList.add('highlighted')
        }
        if (toPort) {
          const escTo = window.CSS.escape(toPort)
          const toRow = overlayEl.querySelector(`.vs-graph-row[data-port-id="${escTo}"], .vs-graph-nested-row[data-port-id="${escTo}"]`)
          toRow?.classList.add('highlighted')
          toRow?.querySelector('.port-in')?.classList.add('highlighted')
        }
      }
    }

    for (const c of matchingConns) {
      highlightConnectedCards(c.fromSlug, c.toSlug)
    }
  }

  function highlightConnectedPorts(fromPortId: string, toPortId: string): void {
    if (!overlayEl) return
    const escFrom = window.CSS.escape(fromPortId)
    const escTo = window.CSS.escape(toPortId)
    const fromRow = overlayEl.querySelector(`.vs-graph-row[data-port-id="${escFrom}"], .vs-graph-nested-row[data-port-id="${escFrom}"]`)
    fromRow?.classList.add('highlighted-source')
    fromRow?.querySelector('.port-out')?.classList.add('highlighted')

    const toRow = overlayEl.querySelector(`.vs-graph-row[data-port-id="${escTo}"], .vs-graph-nested-row[data-port-id="${escTo}"]`)
    toRow?.classList.add('highlighted')
    toRow?.querySelector('.port-in')?.classList.add('highlighted')
  }

  function clearHighlights(): void {
    if (!overlayEl || lockedState) return
    const svg = overlayEl.querySelector('#vs-graph-svg')
    svg?.classList.remove('has-active-connection')
    svg?.querySelectorAll('.vs-graph-debug-overview-path').forEach((p) => p.remove())
    overlayEl.classList.remove('has-debug-hover')
    overlayEl.querySelectorAll('.vs-graph-path').forEach((p) => p.classList.remove('highlighted', 'highlighted-input', 'highlighted-output', 'pulse-anim', 'locked', 'locked-input', 'locked-output'))
    overlayEl.querySelectorAll('.vs-graph-row, .vs-graph-nested-row').forEach((r) => r.classList.remove('highlighted', 'highlighted-source'))
    overlayEl.querySelectorAll('.vs-graph-port-dot').forEach((d) => d.classList.remove('highlighted'))
    overlayEl.querySelectorAll('.vs-graph-card').forEach((c) => c.classList.remove('card-connected-highlight', 'card-source-highlight', 'card-target-highlight', 'card-step-hovered'))
  }

  const onDocClick = (e: MouseEvent): void => {
    if (!isGraphActive) return
    const target = e.target as HTMLElement | null

    const zoomInBtn = target?.closest('[data-testid="zoom-in-button"]')
    if (zoomInBtn) {
      e.preventDefault()
      e.stopPropagation()
      setZoom(zoom * 1.15)
      return
    }

    const zoomOutBtn = target?.closest('[data-testid="zoom-out-button"]')
    if (zoomOutBtn) {
      e.preventDefault()
      e.stopPropagation()
      setZoom(zoom / 1.15)
      return
    }

    const zoomFitBtn = target?.closest('[data-testid="zoom-fit-button"]')
    if (zoomFitBtn) {
      e.preventDefault()
      e.stopPropagation()
      fitView(true)
      return
    }

    if (
      target?.closest('[data-testid="logs-data-time-chip"]') ||
      target?.closest('[data-testid="workflow-navbar-logs-time-chip-container"]') ||
      target?.closest('.vs-graph-run-chip')
    ) {
      setTimeout(() => {
        if (isGraphActive) fitView(true)
      }, 150)
      setTimeout(() => {
        if (isGraphActive) fitView(true)
      }, 350)
    }

    const actionBtn = target?.closest('button')
    if (actionBtn) {
      const text = actionBtn.textContent?.trim().toLowerCase() || ''
      if (text === 'save' || text === 'update' || text.includes('save &') || text === 'dry run') {
        setTimeout(() => {
          if (isGraphActive) void refresh()
        }, 300)
        setTimeout(() => {
          if (isGraphActive) void refresh()
        }, 700)
        setTimeout(() => {
          if (isGraphActive) void refresh()
        }, 1400)
      }
    }
  }
  document.addEventListener('click', onDocClick, true)

  function updateFilterCounts(): void {
    if (!overlayEl || !currentGraphData) return
    const { summary } = currentGraphData
    const allBtn = overlayEl.querySelector('.vs-graph-filter-btn[data-filter="all"]')
    if (allBtn) allBtn.textContent = `All (${summary.totalSteps})`
    const depBtn = overlayEl.querySelector('.vs-graph-filter-btn[data-filter="dependent"]')
    if (depBtn) depBtn.textContent = `Dependent (${summary.dependentSteps})`
    const indBtn = overlayEl.querySelector('.vs-graph-filter-btn[data-filter="independent"]') as HTMLElement | null
    if (indBtn) {
      indBtn.textContent = `Independent (${summary.independentSteps})`
      indBtn.style.display = summary.independentSteps > 0 ? '' : 'none'
    }
  }

  let isRefreshing = false
  async function refresh(): Promise<void> {
    if (!isGraphActive || isRefreshing) return
    isRefreshing = true
    try {
      const data = await bridge.getFlowGraphData()
      if (data && isGraphActive) {
        currentGraphData = data
        updateFilterCounts()
        layoutAndRenderNodes()
        void hydrateMissingSampleOutputs(data)
      }
    } finally {
      isRefreshing = false
    }
  }

  const onStepPasted = (): void => {
    if (isGraphActive) {
      void refresh()
      setTimeout(() => {
        if (isGraphActive) void refresh()
      }, 350)
      setTimeout(() => {
        if (isGraphActive) void refresh()
      }, 800)
    }
  }
  const onStepDeleted = (): void => {
    if (isGraphActive) {
      void refresh()
      setTimeout(() => {
        if (isGraphActive) void refresh()
      }, 350)
    }
  }
  window.addEventListener('vs-step-pasted', onStepPasted)
  window.addEventListener('vs-step-deleted', onStepDeleted)

  const unsubscribeFlowChanged = bridge.onFlowGraphChanged(() => {
    if (isGraphActive) {
      void refresh()
    }
  })

  const interval = setInterval(() => {
    ensureTabButton()

    if (isGraphActive) {
      ensureLogsDrawerZIndex()
      const drawer = getLogsHistoryDrawer()
      const isDrawerOpen = !!drawer
      if (isDrawerOpen !== lastDrawerOpen) {
        lastDrawerOpen = isDrawerOpen
        fitView(true)
      }

      const currentFlowHitId = new URLSearchParams(window.location.search).get('flowhitid') || ''
      if (currentFlowHitId !== lastFlowHitId) {
        lastFlowHitId = currentFlowHitId
        bridge.getFlowGraphData().then((data) => {
          if (data && isGraphActive) {
            currentGraphData = data
            renderView()
            requestAnimationFrame(() => fitView(true))
          }
        })
      }

      const currentTimestamp = new URLSearchParams(window.location.search).get('timestamp') || ''
      if (currentTimestamp !== lastTimestamp) {
        lastTimestamp = currentTimestamp
        void refresh()
      }
    }
  }, 350)

  const onPopState = (): void => {
    hideTabTooltip()
    if (isGraphActive) {
      if (window.location.pathname.includes('/workflow/') && window.location.pathname.endsWith('/draft')) {
        const currentFlowHitId = new URLSearchParams(window.location.search).get('flowhitid') || ''
        if (currentFlowHitId !== lastFlowHitId) {
          lastFlowHitId = currentFlowHitId
          bridge.getFlowGraphData().then((data) => {
            if (data && isGraphActive) {
              currentGraphData = data
              renderView()
              requestAnimationFrame(() => fitView(true))
            }
          })
        }
        const currentTimestamp = new URLSearchParams(window.location.search).get('timestamp') || ''
        if (currentTimestamp !== lastTimestamp) {
          lastTimestamp = currentTimestamp
          void refresh()
        }
      } else {
        close()
      }
    }
    ensureTabButton()
  }
  window.addEventListener('popstate', onPopState)

  const onResize = (): void => {
    if (isGraphActive) {
      renderConnections()
    }
  }
  window.addEventListener('resize', onResize)

  const onWindowClick = (): void => {
    if (isGraphActive) {
      setTimeout(ensureLogsDrawerZIndex, 50)
    }
  }
  window.addEventListener('click', onWindowClick, { passive: true })

  const onGraphKeyDown = (e: KeyboardEvent): void => {
    if (!isGraphActive) return

    const activeEl = document.activeElement as HTMLElement | null
    if (
      activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.isContentEditable ||
        activeEl.closest('.MuiInputBase-root'))
    ) {
      return
    }

    if (e.code === 'Space') {
      e.preventDefault()
      e.stopPropagation()

      if (lockedState) {
        unlockActivePaths(true)
      } else if (hoveredKeyInfo && hoveredKeyInfo.conns.length > 0) {
        const count = hoveredKeyInfo.conns.length
        const title = `Key Locked: ${hoveredKeyInfo.stepTitle}.${hoveredKeyInfo.keyName}`
        const subtitle = count === 1 ? '(1 path locked)' : `(${count} paths locked)`
        lockActivePaths(hoveredKeyInfo.conns, title, subtitle, true)
        hideTooltip()
      } else if (hoveredConn) {
        const title = `${hoveredConn.fromSlug}.${hoveredConn.fromField} ➔ ${hoveredConn.toSlug}.${hoveredConn.toField}`
        const subtitle = hoveredConn.valuePreview ? `(${hoveredConn.valuePreview})` : ''
        lockActivePaths([hoveredConn], title, subtitle, false)
        hideTooltip()
      } else if (hoveredStepInfo) {
        const { node, inConns, outConns } = hoveredStepInfo
        const allConns = [...inConns, ...outConns]
        if (allConns.length > 0) {
          const title = `Step Locked: ${node.title}`
          const subtitle = `(${inConns.length} in • ${outConns.length} out)`
          lockActivePaths(allConns, title, subtitle, false, {
            stepSlug: node.slugName,
            inConns,
            outConns,
          })
          hideTooltip()
        }
      }
      return
    }

    if (e.code === 'Escape' && lockedState) {
      e.preventDefault()
      unlockActivePaths(true)
    }
  }
  window.addEventListener('keydown', onGraphKeyDown, true)

  return {
    open,
    focusStep,
    close,
    refresh,
    destroy() {
      themeObserver.disconnect()
      clearInterval(interval)
      document.removeEventListener('click', onDocClick, true)
      document.removeEventListener('click', onFlowMenuTriggerClick, true)
      window.removeEventListener('click', onWindowClick)
      window.removeEventListener('keydown', onGraphKeyDown, true)
      document.body.classList.remove('vs-graph-active')
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('vs-step-pasted', onStepPasted)
      window.removeEventListener('vs-step-deleted', onStepDeleted)
      unsubscribeFlowChanged()
      flowHighlightCleanup?.()
      hideTabTooltip()
      close()
      overlayEl?.remove()
      overlayEl = null
      tooltipEl?.remove()
      tooltipEl = null
      document.getElementById(STYLE_ID)?.remove()
      document.querySelector(`[data-testid="${TAB_BUTTON_TESTID}"]`)?.parentElement?.remove()
    },
  }
}
