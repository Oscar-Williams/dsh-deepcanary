/**
 * Pure DSH 0.3.0 design-platform token stylesheet.
 * Delivered through module metadata (`meta().stylesheets`) for host-managed `@scope` isolation.
 */
export const deepcanaryCss = `
.dc-root {
  --dc-bg: var(--dsw-alias-bg-base, #ffffff);
  --dc-surface: var(--dsw-alias-bg-layer-1, #ffffff);
  --dc-surface-elevated: var(--dsw-alias-bg-layer-2, #f8f9fb);
  --dc-surface-subtle: var(--dsw-alias-card-fill, rgba(127, 130, 135, 0.06));
  --dc-border: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));
  --dc-border-strong: var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14));
  --dc-hover: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));
  --dc-active: var(--dsw-alias-interactive-bg-active, rgba(38, 49, 72, 0.1));
  --dc-text: var(--dsw-alias-label-primary, #182238);
  --dc-text-2: var(--dsw-alias-label-secondary, #5a6475);
  --dc-text-3: var(--dsw-alias-label-tertiary, #7f8794);
  --dc-accent: var(--dsw-alias-button-info-fill, #4176e6);
  --dc-accent-hover: var(--dsw-alias-button-info-hover, #5686fe);
  --dc-c3: var(--dsw-alias-state-error-primary, #dc2626);
  --dc-c2: var(--dsw-alias-state-warn-primary, #d97706);
  --dc-ok: var(--dsw-alias-state-success-primary, #16a34a);
  --dc-font: var(--dsh-font-family-text, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif);
  --dc-mono: var(--dsh-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  --dc-fs: var(--dsh-content-font-size, 14px);
  font-family: var(--dc-font);
  font-size: var(--dc-fs);
  line-height: 1.45;
  color: var(--dc-text);
  background: var(--dc-bg);
  box-sizing: border-box;
}
.dc-root *, .dc-root *::before, .dc-root *::after { box-sizing: border-box; }

/* Native main panel container */
.dc-main-shell {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--dc-bg);
}

/* Bottom-left anchored floating Quick-Peek popover (clears native Desktop titlebar) */
.dc-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 35;
  pointer-events: none;
}
.dc-drawer {
  position: fixed;
  left: 12px;
  bottom: 76px;
  width: min(376px, calc(100vw - 24px));
  max-width: calc(100vw - 24px);
  max-height: min(520px, calc(100dvh - var(--dsh-frame-top-clearance, var(--dsh-windows-titlebar-height, 0px)) - 96px));
  z-index: 36;
  pointer-events: auto;
  display: flex;
  flex-direction: column;
  background: var(--dc-surface-elevated);
  border: 1px solid var(--dc-border-strong);
  border-radius: 12px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: dc-peek-in 140ms cubic-bezier(0.2, 0, 0, 1);
}
body[data-ds-dark-theme] .dc-drawer {
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.56);
}
@keyframes dc-peek-in {
  from { opacity: 0; transform: translateY(6px) scale(0.985); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .dc-drawer { animation: none; }
}

/* Header & Toolbar */
.dc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--dc-border);
  flex-shrink: 0;
  background: var(--dc-surface);
}
.dc-peek-header {
  padding: 10px 12px 10px 14px;
}
.dc-header-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.dc-header-title h1, .dc-header-title h2 {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--dc-text);
  white-space: nowrap;
}
.dc-header-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}
.dc-header-divider {
  width: 1px;
  height: 16px;
  margin: 0 3px;
  background: var(--dc-border);
  flex-shrink: 0;
}
.dc-inline-alert {
  margin: 8px 16px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.dc-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding: 8px 16px;
  border-bottom: 1px solid var(--dc-border);
  background: var(--dc-surface);
  flex-shrink: 0;
}
.dc-tabs {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 8px;
  background: var(--dc-surface-subtle);
  border: 1px solid var(--dc-border);
}
.dc-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dc-text-2);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.dc-tab:hover { color: var(--dc-text); background: var(--dc-hover); }
.dc-tab[aria-selected="true"] {
  background: var(--dc-surface);
  color: var(--dc-text);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}
.dc-tab-count {
  font-size: 11px;
  font-weight: 600;
  padding: 0 5px;
  min-width: 18px;
  height: 18px;
  line-height: 18px;
  text-align: center;
  border-radius: 999px;
  background: var(--dc-hover);
  color: var(--dc-text-2);
}
.dc-tab-count.is-c3 {
  background: color-mix(in srgb, var(--dc-c3) 14%, transparent);
  color: var(--dc-c3);
}

.dc-toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  justify-content: flex-end;
  min-width: 180px;
}
.dc-search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 240px;
  min-width: 120px;
}
.dc-search-icon {
  position: absolute;
  left: 9px;
  color: var(--dc-text-3);
  pointer-events: none;
  display: inline-flex;
}
.dc-search input {
  width: 100%;
  height: 30px;
  padding: 0 10px 0 30px;
  border-radius: 7px;
  border: 1px solid var(--dc-border);
  background: var(--dc-bg);
  color: var(--dc-text);
  font-size: 12.5px;
  outline: none;
}
.dc-search input:focus {
  border-color: var(--dc-accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dc-accent) 18%, transparent);
}

.dc-chips {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.dc-chip {
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid var(--dc-border);
  background: transparent;
  color: var(--dc-text-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;
}
.dc-chip:hover { background: var(--dc-hover); color: var(--dc-text); }
.dc-chip[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--dc-accent) 45%, transparent);
  background: color-mix(in srgb, var(--dc-accent) 12%, transparent);
  color: var(--dc-accent);
}

/* Split body & unified empty body */
.dc-body {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  container-type: inline-size;
}
.dc-body-empty {
  align-items: center;
  justify-content: center;
  background: var(--dc-bg);
}
.dc-list-pane {
  width: 340px;
  min-width: 260px;
  max-width: 420px;
  border-right: 1px solid var(--dc-border);
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  background: var(--dc-surface);
}
.dc-detail-pane {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 24px;
  background: var(--dc-bg);
}
.dc-body.is-single .dc-list-pane {
  width: 100%;
  max-width: none;
  border-right: 0;
}
.dc-body.is-single .dc-detail-pane {
  width: 100%;
  padding: 16px;
}

/* Group & Row */
.dc-group-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px 4px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dc-text-3);
  letter-spacing: 0.01em;
}
.dc-row {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 10px 14px;
  border: 0;
  border-bottom: 1px solid var(--dc-border);
  background: transparent;
  text-align: left;
  cursor: pointer;
  color: var(--dc-text);
  transition: background-color 110ms ease;
}
.dc-row.is-grouped { padding-left: 24px; }
.dc-row:hover { background: var(--dc-hover); }
.dc-row[aria-selected="true"] {
  background: var(--dc-active);
}
.dc-row[aria-selected="true"]::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--dc-accent);
}
.dc-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  margin-top: 6px;
  flex-shrink: 0;
}
.dc-dot.is-C3 { background: var(--dc-c3); }
.dc-dot.is-C2 { background: var(--dc-c2); }
.dc-dot.is-C1 { background: var(--dc-text-3); }
.dc-dot.is-ok { background: var(--dc-ok); }

.dc-row-main {
  flex: 1;
  min-width: 0;
}
.dc-row-top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}
.dc-row-title {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--dc-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dc-row-time {
  font-size: 11.5px;
  color: var(--dc-text-3);
  white-space: nowrap;
  flex-shrink: 0;
}
.dc-row-time.is-urgent { color: var(--dc-c3); font-weight: 500; }
.dc-row-sub {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 3px;
  font-size: 12px;
  color: var(--dc-text-2);
  overflow: hidden;
}
.dc-row-session {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dc-source-tag {
  font-size: 11px;
  padding: 0 5px;
  border-radius: 4px;
  background: var(--dc-surface-subtle);
  border: 1px solid var(--dc-border);
  color: var(--dc-text-2);
  white-space: nowrap;
  flex-shrink: 0;
}
.dc-row-quick {
  display: none;
  align-items: center;
  gap: 2px;
  margin-left: 4px;
  flex-shrink: 0;
}
.dc-row:hover .dc-row-quick, .dc-row:focus-within .dc-row-quick {
  display: inline-flex;
}

/* Detail View */
.dc-detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}
.dc-level-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}
.dc-level-badge.is-C3 {
  background: color-mix(in srgb, var(--dc-c3) 12%, transparent);
  color: var(--dc-c3);
  border: 1px solid color-mix(in srgb, var(--dc-c3) 28%, transparent);
}
.dc-level-badge.is-C2 {
  background: color-mix(in srgb, var(--dc-c2) 12%, transparent);
  color: var(--dc-c2);
  border: 1px solid color-mix(in srgb, var(--dc-c2) 28%, transparent);
}
.dc-level-badge.is-C1 {
  background: var(--dc-surface-subtle);
  color: var(--dc-text-2);
  border: 1px solid var(--dc-border);
}

.dc-breadcrumb {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  font-size: 12.5px;
  color: var(--dc-text-2);
  flex-wrap: wrap;
}
.dc-breadcrumb-btn {
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--dc-accent);
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 500;
}
.dc-breadcrumb-btn:hover { text-decoration: underline; }

.dc-detail-title {
  margin: 8px 0 6px;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
  color: var(--dc-text);
}
.dc-detail-suggestion {
  margin: 0 0 16px;
  font-size: 13.5px;
  color: var(--dc-text-2);
}

.dc-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid var(--dc-border);
  background: var(--dc-surface-subtle);
  margin-bottom: 16px;
}
.dc-meta-cell {
  min-width: 0;
}
.dc-meta-label {
  font-size: 11.5px;
  color: var(--dc-text-3);
  margin-bottom: 2px;
}
.dc-meta-value {
  font-size: 13px;
  font-weight: 500;
  color: var(--dc-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dc-mono { font-family: var(--dc-mono); font-size: 12px; }

.dc-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 20px;
}
.dc-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 7px;
  border: 1px solid var(--dc-border-strong);
  background: var(--dc-surface);
  color: var(--dc-text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 110ms ease, border-color 110ms ease;
}
.dc-btn:hover:not(:disabled) { background: var(--dc-hover); }
.dc-btn:disabled { opacity: 0.45; cursor: not-allowed; }
.dc-btn.is-primary {
  border-color: transparent;
  background: var(--dc-accent);
  color: #ffffff;
}
.dc-btn.is-primary:hover:not(:disabled) { background: var(--dc-accent-hover); }
.dc-btn.is-ghost {
  border-color: transparent;
  background: transparent;
  color: var(--dc-text-2);
}
.dc-btn.is-ghost:hover:not(:disabled) { background: var(--dc-hover); color: var(--dc-text); }
.dc-btn.is-sm {
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
}
.dc-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 6px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dc-text-2);
  cursor: pointer;
  transition: background-color 110ms ease, color 110ms ease;
}
.dc-icon-btn:hover { background: var(--dc-hover); color: var(--dc-text); }

/* Popovers & Shortcuts */
.dc-menu-wrap { position: relative; display: inline-flex; }
.dc-popover {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 40;
  min-width: 170px;
  padding: 4px;
  border-radius: 9px;
  border: 1px solid var(--dc-border-strong);
  background: var(--dc-surface-elevated);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
}
.dc-popover.is-right { left: auto; right: 0; }
.dc-popover-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dc-text);
  font-size: 12.5px;
  cursor: pointer;
  text-align: left;
}
.dc-popover-item:hover { background: var(--dc-hover); }

.dc-shortcuts-panel {
  width: 224px;
  padding: 10px 12px;
  display: grid;
  gap: 7px;
  font-size: 12px;
}
.dc-shortcuts-title {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--dc-text-3);
  margin-bottom: 2px;
}
.dc-shortcut-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--dc-text-2);
}
.dc-kbd-group {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
.dc-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 4px;
  border: 1px solid var(--dc-border-strong);
  background: var(--dc-surface-subtle);
  color: var(--dc-text);
  font-family: var(--dc-mono);
  font-size: 11px;
  line-height: 1;
}

/* Timeline & Disclosure */
.dc-section-title {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--dc-text-3);
  letter-spacing: 0.01em;
}
.dc-timeline {
  list-style: none;
  margin: 0 0 18px;
  padding: 0;
  border-left: 1.5px solid var(--dc-border);
  margin-left: 4px;
}
.dc-timeline li {
  position: relative;
  padding: 0 0 10px 14px;
  font-size: 12.5px;
  color: var(--dc-text-2);
}
.dc-timeline li:last-child { padding-bottom: 0; }
.dc-timeline li::before {
  content: '';
  position: absolute;
  left: -4px;
  top: 5px;
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--dc-border-strong);
}
.dc-timeline-time {
  font-family: var(--dc-mono);
  font-size: 11px;
  color: var(--dc-text-3);
  margin-right: 8px;
}

.dc-disclosure {
  border-top: 1px solid var(--dc-border);
  padding-top: 12px;
}
.dc-disclosure summary {
  cursor: pointer;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--dc-text-2);
  list-style: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.dc-disclosure summary::-webkit-details-marker { display: none; }
.dc-disclosure-body {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--dc-surface-subtle);
  border: 1px solid var(--dc-border);
  font-size: 12px;
  color: var(--dc-text-2);
  display: grid;
  gap: 6px;
}

/* Empty states */
.dc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 36px 24px;
  color: var(--dc-text-2);
  gap: 6px;
  max-width: 360px;
}
.dc-peek-empty {
  padding: 28px 20px;
  margin: 0 auto;
}
.dc-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  margin-bottom: 4px;
  background: var(--dc-surface-subtle);
  border: 1px solid var(--dc-border);
  color: var(--dc-text-3);
}
.dc-empty h3 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--dc-text);
}
.dc-empty p {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--dc-text-3);
}

.dc-health-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--dc-border);
  background: transparent;
  color: var(--dc-text-2);
  font-size: 12px;
  cursor: pointer;
  transition: background-color 110ms ease, color 110ms ease;
}
.dc-health-pill:hover { background: var(--dc-hover); color: var(--dc-text); }
.dc-health-panel {
  width: 264px;
  padding: 12px;
  display: grid;
  gap: 8px;
  font-size: 12px;
}
.dc-health-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: var(--dc-text-2);
}
.dc-health-row strong { color: var(--dc-text); font-weight: 500; }

/* Ambient sidebar indicators */
.dc-sidebar-trigger {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 8px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6475);
  cursor: pointer;
  font-size: 12.5px;
}
.dc-sidebar-trigger:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));
  color: var(--dsw-alias-label-primary, #182238);
}
.dc-badge-mini {
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 16px;
  text-align: center;
  background: var(--dsw-alias-button-info-fill, #4176e6);
  color: #ffffff;
}
.dc-badge-mini.is-C3 { background: var(--dsw-alias-state-error-primary, #dc2626); }
.dc-badge-mini.is-C2 { background: var(--dsw-alias-state-warn-primary, #d97706); }

.dc-row-dot-ambient {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  flex-shrink: 0;
}
.dc-row-dot-ambient.is-C3 { background: var(--dsw-alias-state-error-primary, #dc2626); }
.dc-row-dot-ambient.is-C2 { background: var(--dsw-alias-state-warn-primary, #d97706); }

.dc-row-trailing-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  pointer-events: none;
}
.dc-row-trailing-icon.is-C3 { color: var(--dsw-alias-state-error-primary, #dc2626); }
.dc-row-trailing-icon.is-C2 { color: var(--dsw-alias-state-warn-primary, #d97706); }

.dc-panel-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #5a6475);
  cursor: pointer;
}
.dc-panel-action-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.08));
  color: var(--dsw-alias-label-primary, #182238);
}

/* Streamlined Cross-Session Quick-Peek Popover */
.dc-peek-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11.5px;
  color: var(--dc-text-3);
  padding: 0 4px;
}
.dc-peek-summary-bar {
  padding: 6px 14px;
  border-bottom: 1px solid var(--dc-border);
  background: var(--dc-surface-subtle);
  font-size: 12px;
  color: var(--dc-text-2);
  flex-shrink: 0;
}
.dc-peek-list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: var(--dc-bg);
}
.dc-peek-card {
  border: 1px solid var(--dc-border);
  border-radius: 9px;
  padding: 10px 12px;
  background: var(--dc-surface);
  display: grid;
  gap: 6px;
}
.dc-peek-card-top {
  display: flex;
  align-items: center;
  gap: 6px;
}
.dc-peek-card-top .dc-row-time {
  margin-left: auto;
}
.dc-peek-card-reason {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--dc-text);
  line-height: 1.35;
}
.dc-peek-card-origin {
  font-size: 12px;
  color: var(--dc-text-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dc-peek-card-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  flex-wrap: wrap;
}
.dc-peek-footer {
  padding: 6px 10px;
  border-top: 1px solid var(--dc-border);
  background: var(--dc-surface);
  flex-shrink: 0;
}
.dc-peek-open-all {
  width: 100%;
  color: var(--dc-text-2);
}

.dc-hover-line {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 11.5px;
}

/* Settings Page */
.dc-settings {
  max-width: 680px;
  display: grid;
  gap: 16px;
  padding: 4px 0 28px;
  color: var(--dc-text);
  background: transparent;
}
.dc-settings-head h2 {
  margin: 0 0 4px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.dc-settings-head p {
  margin: 0;
  font-size: 13px;
  color: var(--dc-text-2);
}
.dc-presets {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}
@media (max-width: 560px) {
  .dc-presets { grid-template-columns: 1fr; }
}
.dc-preset-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  padding: 12px 13px;
  border-radius: 10px;
  border: 1px solid var(--dc-border);
  background: var(--dc-bg);
  color: var(--dc-text);
  cursor: pointer;
  text-align: left;
  transition: border-color 120ms ease, background-color 120ms ease;
}
.dc-preset-card:hover:not(:disabled) { background: var(--dc-hover); }
.dc-preset-card[aria-pressed="true"] {
  border-color: var(--dc-accent);
  background: color-mix(in srgb, var(--dc-accent) 9%, transparent);
}
.dc-preset-card strong {
  font-size: 13.5px;
  font-weight: 600;
}
.dc-preset-card span {
  font-size: 12px;
  line-height: 1.45;
  color: var(--dc-text-2);
}

.dc-card {
  border: 1px solid var(--dc-border);
  border-radius: 10px;
  padding: 16px;
  background: var(--dc-surface);
  display: grid;
  gap: 14px;
}
.dc-card-title {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--dc-text);
}
.dc-card-desc {
  margin: -8px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--dc-text-2);
}
.dc-divider {
  height: 1px;
  background: var(--dc-border);
  margin: 2px 0;
}
.dc-subfields {
  display: grid;
  gap: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--dc-border);
}

.dc-field {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.dc-field-stack {
  display: grid;
  gap: 5px;
  align-content: start;
}
.dc-field label, .dc-field-stack label {
  font-size: 13px;
  font-weight: 500;
  color: var(--dc-text);
}
.dc-field-hint {
  font-size: 12px;
  line-height: 1.4;
  color: var(--dc-text-3);
}

/* Native-feeling Toggle Switch Row */
.dc-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.dc-toggle-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.dc-toggle-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--dc-text);
  cursor: pointer;
}
.dc-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  cursor: pointer;
}
.dc-switch.is-disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.dc-switch-input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
}
.dc-switch-track {
  position: relative;
  display: inline-flex;
  align-items: center;
  width: 34px;
  height: 20px;
  border-radius: 999px;
  background: var(--dc-border-strong);
  transition: background-color 150ms ease;
}
.dc-switch-thumb {
  width: 14px;
  height: 14px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
  transform: translateX(3px);
  transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
}
.dc-switch.is-checked .dc-switch-track {
  background: var(--dc-accent);
}
.dc-switch.is-checked .dc-switch-thumb {
  transform: translateX(17px);
}
.dc-switch-input:focus-visible + .dc-switch-track {
  outline: 2px solid var(--dc-accent);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .dc-switch-track, .dc-switch-thumb { transition: none; }
}

.dc-input, .dc-select {
  height: 32px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--dc-border-strong);
  background: var(--dc-bg);
  color: var(--dc-text);
  font-size: 13px;
  font-family: inherit;
}
.dc-input:focus, .dc-select:focus {
  outline: none;
  border-color: var(--dc-accent);
}
.dc-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 14px;
  align-items: start;
}
@media (max-width: 520px) {
  .dc-grid-2 { grid-template-columns: 1fr; }
}

/* Refined collapsible details card */
.dc-details-card {
  gap: 0;
  padding: 0;
  overflow: hidden;
}
.dc-details-summary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 16px;
  cursor: pointer;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--dc-text);
  list-style: none;
  user-select: none;
  transition: background-color 110ms ease;
}
.dc-details-summary::-webkit-details-marker { display: none; }
.dc-details-summary:hover { background: var(--dc-hover); }
.dc-details-chevron {
  color: var(--dc-text-3);
  transition: transform 150ms ease;
  flex-shrink: 0;
}
.dc-details-card[open] .dc-details-chevron {
  transform: rotate(90deg);
}
.dc-details-body {
  padding: 14px 16px 16px;
  border-top: 1px solid var(--dc-border);
}

.dc-settings-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  padding-top: 2px;
}
.dc-settings-actions-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dc-banner {
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 12.5px;
  border: 1px solid var(--dc-border-strong);
  background: var(--dc-surface-subtle);
}
.dc-banner.is-warn {
  border-color: color-mix(in srgb, var(--dc-c2) 40%, transparent);
  background: color-mix(in srgb, var(--dc-c2) 10%, transparent);
  color: var(--dc-c2);
}
.dc-banner.is-ok {
  border-color: color-mix(in srgb, var(--dc-ok) 40%, transparent);
  background: color-mix(in srgb, var(--dc-ok) 10%, transparent);
  color: var(--dc-ok);
}
.dc-banner.is-error {
  border-color: color-mix(in srgb, var(--dc-c3) 40%, transparent);
  background: color-mix(in srgb, var(--dc-c3) 10%, transparent);
  color: var(--dc-c3);
}

.dc-ws-select {
  height: 28px;
  max-width: 160px;
  padding: 0 8px;
  border-radius: 7px;
  border: 1px solid var(--dc-border-strong);
  background: var(--dc-surface);
  color: var(--dc-text);
  font-size: 12px;
  font-family: inherit;
}
.dc-briefing-strip {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

@media (max-width: 520px) {
  .dc-actions .dc-btn {
    min-height: 38px;
    padding: 0 12px;
  }
  .dc-peek-card-actions .dc-btn {
    min-height: 34px;
    flex: 1 1 auto;
    justify-content: center;
  }
}

@media (forced-colors: active) {
  .dc-root, .dc-drawer, .dc-card, .dc-btn, .dc-row, .dc-peek-card, .dc-switch-track {
    border-color: CanvasText;
  }
  .dc-switch-track {
    border: 1px solid CanvasText;
  }
  .dc-switch.is-checked .dc-switch-track,
  .dc-row[aria-selected="true"]::before {
    background: Highlight;
  }
  .dc-switch-thumb {
    background: CanvasText;
  }
}
`
