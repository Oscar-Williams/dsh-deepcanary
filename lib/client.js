(() => {
  const __dcStylesCss = "\n.dc-root {\n  --dc-bg: var(--dsw-alias-bg-base, #ffffff);\n  --dc-surface: var(--dsw-alias-bg-layer-1, #ffffff);\n  --dc-surface-elevated: var(--dsw-alias-bg-layer-2, #f8f9fb);\n  --dc-surface-subtle: var(--dsw-alias-card-fill, rgba(127, 130, 135, 0.06));\n  --dc-border: var(--dsw-alias-border-l2, rgba(0, 0, 0, 0.1));\n  --dc-border-strong: var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.14));\n  --dc-hover: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n  --dc-active: var(--dsw-alias-interactive-bg-active, rgba(38, 49, 72, 0.1));\n  --dc-text: var(--dsw-alias-label-primary, #182238);\n  --dc-text-2: var(--dsw-alias-label-secondary, #5a6475);\n  --dc-text-3: var(--dsw-alias-label-tertiary, #7f8794);\n  --dc-accent: var(--dsw-alias-button-info-fill, #4176e6);\n  --dc-accent-hover: var(--dsw-alias-button-info-hover, #5686fe);\n  --dc-c3: var(--dsw-alias-state-error-primary, #dc2626);\n  --dc-c2: var(--dsw-alias-state-warn-primary, #d97706);\n  --dc-ok: var(--dsw-alias-state-success-primary, #16a34a);\n  --dc-font: var(--dsh-font-family-text, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif);\n  --dc-mono: var(--dsh-font-family-code, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);\n  --dc-fs: var(--dsh-content-font-size, 14px);\n  font-family: var(--dc-font);\n  font-size: var(--dc-fs);\n  line-height: 1.45;\n  color: var(--dc-text);\n  background: var(--dc-bg);\n  box-sizing: border-box;\n}\n.dc-root *, .dc-root *::before, .dc-root *::after { box-sizing: border-box; }\n\n/* Native main panel container */\n.dc-main-shell {\n  display: flex;\n  flex-direction: column;\n  height: 100%;\n  width: 100%;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--dc-bg);\n}\n\n/* Bottom-left anchored floating Quick-Peek popover (clears native Desktop titlebar) */\n.dc-drawer-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 35;\n  pointer-events: none;\n}\n.dc-drawer {\n  position: fixed;\n  left: 12px;\n  bottom: 76px;\n  width: min(376px, calc(100vw - 24px));\n  max-width: calc(100vw - 24px);\n  max-height: min(520px, calc(100dvh - var(--dsh-frame-top-clearance, var(--dsh-windows-titlebar-height, 0px)) - 96px));\n  z-index: 36;\n  pointer-events: auto;\n  display: flex;\n  flex-direction: column;\n  background: var(--dc-surface-elevated);\n  border: 1px solid var(--dc-border-strong);\n  border-radius: 12px;\n  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.2);\n  overflow: hidden;\n  animation: dc-peek-in 140ms cubic-bezier(0.2, 0, 0, 1);\n}\nbody[data-ds-dark-theme] .dc-drawer {\n  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.56);\n}\n@keyframes dc-peek-in {\n  from { opacity: 0; transform: translateY(6px) scale(0.985); }\n  to { opacity: 1; transform: translateY(0) scale(1); }\n}\n@media (prefers-reduced-motion: reduce) {\n  .dc-drawer { animation: none; }\n}\n\n/* Header & Toolbar */\n.dc-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 12px 16px;\n  border-bottom: 1px solid var(--dc-border);\n  flex-shrink: 0;\n  background: var(--dc-surface);\n}\n.dc-peek-header {\n  padding: 10px 12px 10px 14px;\n}\n.dc-header-title {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n.dc-header-title h1, .dc-header-title h2 {\n  margin: 0;\n  font-size: 14.5px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n  color: var(--dc-text);\n  white-space: nowrap;\n}\n.dc-header-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex-shrink: 0;\n}\n.dc-header-divider {\n  width: 1px;\n  height: 16px;\n  margin: 0 3px;\n  background: var(--dc-border);\n  flex-shrink: 0;\n}\n.dc-inline-alert {\n  margin: 8px 16px 0;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n}\n\n.dc-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 8px 12px;\n  padding: 8px 16px;\n  border-bottom: 1px solid var(--dc-border);\n  background: var(--dc-surface);\n  flex-shrink: 0;\n}\n.dc-tabs {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 2px;\n  border-radius: 8px;\n  background: var(--dc-surface-subtle);\n  border: 1px solid var(--dc-border);\n}\n.dc-tab {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 4px 10px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dc-text-2);\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease;\n}\n.dc-tab:hover { color: var(--dc-text); background: var(--dc-hover); }\n.dc-tab[aria-selected=\"true\"] {\n  background: var(--dc-surface);\n  color: var(--dc-text);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);\n}\n.dc-tab-count {\n  font-size: 11px;\n  font-weight: 600;\n  padding: 0 5px;\n  min-width: 18px;\n  height: 18px;\n  line-height: 18px;\n  text-align: center;\n  border-radius: 999px;\n  background: var(--dc-hover);\n  color: var(--dc-text-2);\n}\n.dc-tab-count.is-c3 {\n  background: color-mix(in srgb, var(--dc-c3) 14%, transparent);\n  color: var(--dc-c3);\n}\n\n.dc-toolbar-right {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: 1;\n  justify-content: flex-end;\n  min-width: 180px;\n}\n.dc-search {\n  position: relative;\n  display: flex;\n  align-items: center;\n  flex: 1;\n  max-width: 240px;\n  min-width: 120px;\n}\n.dc-search-icon {\n  position: absolute;\n  left: 9px;\n  color: var(--dc-text-3);\n  pointer-events: none;\n  display: inline-flex;\n}\n.dc-search input {\n  width: 100%;\n  height: 30px;\n  padding: 0 10px 0 30px;\n  border-radius: 7px;\n  border: 1px solid var(--dc-border);\n  background: var(--dc-bg);\n  color: var(--dc-text);\n  font-size: 12.5px;\n  outline: none;\n}\n.dc-search input:focus {\n  border-color: var(--dc-accent);\n  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dc-accent) 18%, transparent);\n}\n\n.dc-chips {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n.dc-chip {\n  height: 26px;\n  padding: 0 10px;\n  border-radius: 999px;\n  border: 1px solid var(--dc-border);\n  background: transparent;\n  color: var(--dc-text-2);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 120ms ease, color 120ms ease, border-color 120ms ease;\n}\n.dc-chip:hover { background: var(--dc-hover); color: var(--dc-text); }\n.dc-chip[aria-pressed=\"true\"] {\n  border-color: color-mix(in srgb, var(--dc-accent) 45%, transparent);\n  background: color-mix(in srgb, var(--dc-accent) 12%, transparent);\n  color: var(--dc-accent);\n}\n\n/* Split body & unified empty body */\n.dc-body {\n  display: flex;\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n  container-type: inline-size;\n}\n.dc-body-empty {\n  align-items: center;\n  justify-content: center;\n  background: var(--dc-bg);\n}\n.dc-list-pane {\n  width: 340px;\n  min-width: 260px;\n  max-width: 420px;\n  border-right: 1px solid var(--dc-border);\n  display: flex;\n  flex-direction: column;\n  min-height: 0;\n  overflow-y: auto;\n  background: var(--dc-surface);\n}\n.dc-detail-pane {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 20px 24px;\n  background: var(--dc-bg);\n}\n.dc-body.is-single .dc-list-pane {\n  width: 100%;\n  max-width: none;\n  border-right: 0;\n}\n.dc-body.is-single .dc-detail-pane {\n  width: 100%;\n  padding: 16px;\n}\n\n/* Group & Row */\n.dc-group-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 8px 14px 4px;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--dc-text-3);\n  letter-spacing: 0.01em;\n}\n.dc-row {\n  position: relative;\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  width: 100%;\n  padding: 10px 14px;\n  border: 0;\n  border-bottom: 1px solid var(--dc-border);\n  background: transparent;\n  text-align: left;\n  cursor: pointer;\n  color: var(--dc-text);\n  transition: background-color 110ms ease;\n}\n.dc-row.is-grouped { padding-left: 24px; }\n.dc-row:hover { background: var(--dc-hover); }\n.dc-row[aria-selected=\"true\"] {\n  background: var(--dc-active);\n}\n.dc-row[aria-selected=\"true\"]::before {\n  content: '';\n  position: absolute;\n  left: 0;\n  top: 0;\n  bottom: 0;\n  width: 3px;\n  background: var(--dc-accent);\n}\n.dc-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 999px;\n  margin-top: 6px;\n  flex-shrink: 0;\n}\n.dc-dot.is-C3 { background: var(--dc-c3); }\n.dc-dot.is-C2 { background: var(--dc-c2); }\n.dc-dot.is-C1 { background: var(--dc-text-3); }\n.dc-dot.is-ok { background: var(--dc-ok); }\n\n.dc-row-main {\n  flex: 1;\n  min-width: 0;\n}\n.dc-row-top {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: 8px;\n}\n.dc-row-title {\n  font-size: 13.5px;\n  font-weight: 500;\n  color: var(--dc-text);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.dc-row-time {\n  font-size: 11.5px;\n  color: var(--dc-text-3);\n  white-space: nowrap;\n  flex-shrink: 0;\n}\n.dc-row-time.is-urgent { color: var(--dc-c3); font-weight: 500; }\n.dc-row-sub {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-top: 3px;\n  font-size: 12px;\n  color: var(--dc-text-2);\n  overflow: hidden;\n}\n.dc-row-session {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.dc-source-tag {\n  font-size: 11px;\n  padding: 0 5px;\n  border-radius: 4px;\n  background: var(--dc-surface-subtle);\n  border: 1px solid var(--dc-border);\n  color: var(--dc-text-2);\n  white-space: nowrap;\n  flex-shrink: 0;\n}\n.dc-row-quick {\n  display: none;\n  align-items: center;\n  gap: 2px;\n  margin-left: 4px;\n  flex-shrink: 0;\n}\n.dc-row:hover .dc-row-quick, .dc-row:focus-within .dc-row-quick {\n  display: inline-flex;\n}\n\n/* Detail View */\n.dc-detail-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.dc-level-badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 8px;\n  border-radius: 6px;\n  font-size: 12px;\n  font-weight: 600;\n}\n.dc-level-badge.is-C3 {\n  background: color-mix(in srgb, var(--dc-c3) 12%, transparent);\n  color: var(--dc-c3);\n  border: 1px solid color-mix(in srgb, var(--dc-c3) 28%, transparent);\n}\n.dc-level-badge.is-C2 {\n  background: color-mix(in srgb, var(--dc-c2) 12%, transparent);\n  color: var(--dc-c2);\n  border: 1px solid color-mix(in srgb, var(--dc-c2) 28%, transparent);\n}\n.dc-level-badge.is-C1 {\n  background: var(--dc-surface-subtle);\n  color: var(--dc-text-2);\n  border: 1px solid var(--dc-border);\n}\n\n.dc-breadcrumb {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-top: 10px;\n  font-size: 12.5px;\n  color: var(--dc-text-2);\n  flex-wrap: wrap;\n}\n.dc-breadcrumb-btn {\n  border: 0;\n  padding: 0;\n  background: transparent;\n  color: var(--dc-accent);\n  cursor: pointer;\n  font-size: 12.5px;\n  font-weight: 500;\n}\n.dc-breadcrumb-btn:hover { text-decoration: underline; }\n\n.dc-detail-title {\n  margin: 8px 0 6px;\n  font-size: 18px;\n  font-weight: 600;\n  line-height: 1.35;\n  color: var(--dc-text);\n}\n.dc-detail-suggestion {\n  margin: 0 0 16px;\n  font-size: 13.5px;\n  color: var(--dc-text-2);\n}\n\n.dc-meta-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n  padding: 12px;\n  border-radius: 10px;\n  border: 1px solid var(--dc-border);\n  background: var(--dc-surface-subtle);\n  margin-bottom: 16px;\n}\n.dc-meta-cell {\n  min-width: 0;\n}\n.dc-meta-label {\n  font-size: 11.5px;\n  color: var(--dc-text-3);\n  margin-bottom: 2px;\n}\n.dc-meta-value {\n  font-size: 13px;\n  font-weight: 500;\n  color: var(--dc-text);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.dc-mono { font-family: var(--dc-mono); font-size: 12px; }\n\n.dc-actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n  margin-bottom: 20px;\n}\n.dc-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 32px;\n  padding: 0 12px;\n  border-radius: 7px;\n  border: 1px solid var(--dc-border-strong);\n  background: var(--dc-surface);\n  color: var(--dc-text);\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background-color 110ms ease, border-color 110ms ease;\n}\n.dc-btn:hover:not(:disabled) { background: var(--dc-hover); }\n.dc-btn:disabled { opacity: 0.45; cursor: not-allowed; }\n.dc-btn.is-primary {\n  border-color: transparent;\n  background: var(--dc-accent);\n  color: #ffffff;\n}\n.dc-btn.is-primary:hover:not(:disabled) { background: var(--dc-accent-hover); }\n.dc-btn.is-ghost {\n  border-color: transparent;\n  background: transparent;\n  color: var(--dc-text-2);\n}\n.dc-btn.is-ghost:hover:not(:disabled) { background: var(--dc-hover); color: var(--dc-text); }\n.dc-btn.is-sm {\n  height: 28px;\n  padding: 0 10px;\n  font-size: 12px;\n}\n.dc-icon-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border-radius: 6px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--dc-text-2);\n  cursor: pointer;\n  transition: background-color 110ms ease, color 110ms ease;\n}\n.dc-icon-btn:hover { background: var(--dc-hover); color: var(--dc-text); }\n\n/* Popovers & Shortcuts */\n.dc-menu-wrap { position: relative; display: inline-flex; }\n.dc-popover {\n  position: absolute;\n  top: calc(100% + 6px);\n  left: 0;\n  z-index: 40;\n  min-width: 170px;\n  padding: 4px;\n  border-radius: 9px;\n  border: 1px solid var(--dc-border-strong);\n  background: var(--dc-surface-elevated);\n  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);\n}\n.dc-popover.is-right { left: auto; right: 0; }\n.dc-popover-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  width: 100%;\n  padding: 6px 10px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dc-text);\n  font-size: 12.5px;\n  cursor: pointer;\n  text-align: left;\n}\n.dc-popover-item:hover { background: var(--dc-hover); }\n\n.dc-shortcuts-panel {\n  width: 224px;\n  padding: 10px 12px;\n  display: grid;\n  gap: 7px;\n  font-size: 12px;\n}\n.dc-shortcuts-title {\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--dc-text-3);\n  margin-bottom: 2px;\n}\n.dc-shortcut-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--dc-text-2);\n}\n.dc-kbd-group {\n  display: inline-flex;\n  align-items: center;\n  gap: 3px;\n}\n.dc-kbd {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 20px;\n  height: 20px;\n  padding: 0 5px;\n  border-radius: 4px;\n  border: 1px solid var(--dc-border-strong);\n  background: var(--dc-surface-subtle);\n  color: var(--dc-text);\n  font-family: var(--dc-mono);\n  font-size: 11px;\n  line-height: 1;\n}\n\n/* Timeline & Disclosure */\n.dc-section-title {\n  margin: 0 0 10px;\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--dc-text-3);\n  letter-spacing: 0.01em;\n}\n.dc-timeline {\n  list-style: none;\n  margin: 0 0 18px;\n  padding: 0;\n  border-left: 1.5px solid var(--dc-border);\n  margin-left: 4px;\n}\n.dc-timeline li {\n  position: relative;\n  padding: 0 0 10px 14px;\n  font-size: 12.5px;\n  color: var(--dc-text-2);\n}\n.dc-timeline li:last-child { padding-bottom: 0; }\n.dc-timeline li::before {\n  content: '';\n  position: absolute;\n  left: -4px;\n  top: 5px;\n  width: 6px;\n  height: 6px;\n  border-radius: 999px;\n  background: var(--dc-border-strong);\n}\n.dc-timeline-time {\n  font-family: var(--dc-mono);\n  font-size: 11px;\n  color: var(--dc-text-3);\n  margin-right: 8px;\n}\n\n.dc-disclosure {\n  border-top: 1px solid var(--dc-border);\n  padding-top: 12px;\n}\n.dc-disclosure summary {\n  cursor: pointer;\n  font-size: 12.5px;\n  font-weight: 500;\n  color: var(--dc-text-2);\n  list-style: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.dc-disclosure summary::-webkit-details-marker { display: none; }\n.dc-disclosure-body {\n  margin-top: 10px;\n  padding: 10px 12px;\n  border-radius: 8px;\n  background: var(--dc-surface-subtle);\n  border: 1px solid var(--dc-border);\n  font-size: 12px;\n  color: var(--dc-text-2);\n  display: grid;\n  gap: 6px;\n}\n\n/* Empty states */\n.dc-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  text-align: center;\n  padding: 36px 24px;\n  color: var(--dc-text-2);\n  gap: 6px;\n  max-width: 360px;\n}\n.dc-peek-empty {\n  padding: 28px 20px;\n  margin: 0 auto;\n}\n.dc-empty-icon {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 36px;\n  height: 36px;\n  border-radius: 999px;\n  margin-bottom: 4px;\n  background: var(--dc-surface-subtle);\n  border: 1px solid var(--dc-border);\n  color: var(--dc-text-3);\n}\n.dc-empty h3 {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--dc-text);\n}\n.dc-empty p {\n  margin: 0;\n  font-size: 12.5px;\n  line-height: 1.5;\n  color: var(--dc-text-3);\n}\n\n.dc-health-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 26px;\n  padding: 0 9px;\n  border-radius: 999px;\n  border: 1px solid var(--dc-border);\n  background: transparent;\n  color: var(--dc-text-2);\n  font-size: 12px;\n  cursor: pointer;\n  transition: background-color 110ms ease, color 110ms ease;\n}\n.dc-health-pill:hover { background: var(--dc-hover); color: var(--dc-text); }\n.dc-health-panel {\n  width: 264px;\n  padding: 12px;\n  display: grid;\n  gap: 8px;\n  font-size: 12px;\n}\n.dc-health-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  color: var(--dc-text-2);\n}\n.dc-health-row strong { color: var(--dc-text); font-weight: 500; }\n\n/* Ambient sidebar indicators */\n.dc-sidebar-trigger {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 30px;\n  padding: 0 8px;\n  border: 0;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6475);\n  cursor: pointer;\n  font-size: 12.5px;\n}\n.dc-sidebar-trigger:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.06));\n  color: var(--dsw-alias-label-primary, #182238);\n}\n.dc-badge-mini {\n  min-width: 16px;\n  height: 16px;\n  padding: 0 4px;\n  border-radius: 999px;\n  font-size: 10.5px;\n  font-weight: 600;\n  line-height: 16px;\n  text-align: center;\n  background: var(--dsw-alias-button-info-fill, #4176e6);\n  color: #ffffff;\n}\n.dc-badge-mini.is-C3 { background: var(--dsw-alias-state-error-primary, #dc2626); }\n.dc-badge-mini.is-C2 { background: var(--dsw-alias-state-warn-primary, #d97706); }\n\n.dc-row-dot-ambient {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  border-radius: 999px;\n  flex-shrink: 0;\n}\n.dc-row-dot-ambient.is-C3 { background: var(--dsw-alias-state-error-primary, #dc2626); }\n.dc-row-dot-ambient.is-C2 { background: var(--dsw-alias-state-warn-primary, #d97706); }\n\n.dc-row-trailing-icon {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 14px;\n  height: 14px;\n  flex-shrink: 0;\n  pointer-events: none;\n}\n.dc-row-trailing-icon.is-C3 { color: var(--dsw-alias-state-error-primary, #dc2626); }\n.dc-row-trailing-icon.is-C2 { color: var(--dsw-alias-state-warn-primary, #d97706); }\n\n.dc-panel-action-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 24px;\n  height: 24px;\n  padding: 0;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, #5a6475);\n  cursor: pointer;\n}\n.dc-panel-action-btn:hover {\n  background: var(--dsw-alias-interactive-bg-hover, rgba(38, 49, 72, 0.08));\n  color: var(--dsw-alias-label-primary, #182238);\n}\n\n/* Streamlined Cross-Session Quick-Peek Popover */\n.dc-peek-status {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 11.5px;\n  color: var(--dc-text-3);\n  padding: 0 4px;\n}\n.dc-peek-summary-bar {\n  padding: 6px 14px;\n  border-bottom: 1px solid var(--dc-border);\n  background: var(--dc-surface-subtle);\n  font-size: 12px;\n  color: var(--dc-text-2);\n  flex-shrink: 0;\n}\n.dc-peek-list {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow-y: auto;\n  padding: 10px 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  background: var(--dc-bg);\n}\n.dc-peek-card {\n  border: 1px solid var(--dc-border);\n  border-radius: 9px;\n  padding: 10px 12px;\n  background: var(--dc-surface);\n  display: grid;\n  gap: 6px;\n}\n.dc-peek-card-top {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.dc-peek-card-top .dc-row-time {\n  margin-left: auto;\n}\n.dc-peek-card-reason {\n  font-size: 13.5px;\n  font-weight: 500;\n  color: var(--dc-text);\n  line-height: 1.35;\n}\n.dc-peek-card-origin {\n  font-size: 12px;\n  color: var(--dc-text-2);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.dc-peek-card-actions {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-top: 2px;\n  flex-wrap: wrap;\n}\n.dc-peek-footer {\n  padding: 6px 10px;\n  border-top: 1px solid var(--dc-border);\n  background: var(--dc-surface);\n  flex-shrink: 0;\n}\n.dc-peek-open-all {\n  width: 100%;\n  color: var(--dc-text-2);\n}\n\n.dc-hover-line {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-top: 6px;\n  padding-top: 6px;\n  border-top: 1px solid rgba(255, 255, 255, 0.12);\n  font-size: 11.5px;\n}\n\n/* Settings Page */\n.dc-settings {\n  max-width: 680px;\n  display: grid;\n  gap: 16px;\n  padding: 4px 0 28px;\n  color: var(--dc-text);\n  background: transparent;\n}\n.dc-settings-head h2 {\n  margin: 0 0 4px;\n  font-size: 18px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n}\n.dc-settings-head p {\n  margin: 0;\n  font-size: 13px;\n  color: var(--dc-text-2);\n}\n.dc-presets {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 10px;\n}\n@media (max-width: 560px) {\n  .dc-presets { grid-template-columns: 1fr; }\n}\n.dc-preset-card {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 4px;\n  padding: 12px 13px;\n  border-radius: 10px;\n  border: 1px solid var(--dc-border);\n  background: var(--dc-bg);\n  color: var(--dc-text);\n  cursor: pointer;\n  text-align: left;\n  transition: border-color 120ms ease, background-color 120ms ease;\n}\n.dc-preset-card:hover:not(:disabled) { background: var(--dc-hover); }\n.dc-preset-card[aria-pressed=\"true\"] {\n  border-color: var(--dc-accent);\n  background: color-mix(in srgb, var(--dc-accent) 9%, transparent);\n}\n.dc-preset-card strong {\n  font-size: 13.5px;\n  font-weight: 600;\n}\n.dc-preset-card span {\n  font-size: 12px;\n  line-height: 1.45;\n  color: var(--dc-text-2);\n}\n\n.dc-card {\n  border: 1px solid var(--dc-border);\n  border-radius: 10px;\n  padding: 16px;\n  background: var(--dc-surface);\n  display: grid;\n  gap: 14px;\n}\n.dc-card-title {\n  margin: 0;\n  font-size: 13.5px;\n  font-weight: 600;\n  color: var(--dc-text);\n}\n.dc-card-desc {\n  margin: -8px 0 0;\n  font-size: 12.5px;\n  line-height: 1.5;\n  color: var(--dc-text-2);\n}\n.dc-divider {\n  height: 1px;\n  background: var(--dc-border);\n  margin: 2px 0;\n}\n.dc-subfields {\n  display: grid;\n  gap: 14px;\n  padding-top: 12px;\n  border-top: 1px solid var(--dc-border);\n}\n\n.dc-field {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n}\n.dc-field-stack {\n  display: grid;\n  gap: 5px;\n  align-content: start;\n}\n.dc-field label, .dc-field-stack label {\n  font-size: 13px;\n  font-weight: 500;\n  color: var(--dc-text);\n}\n.dc-field-hint {\n  font-size: 12px;\n  line-height: 1.4;\n  color: var(--dc-text-3);\n}\n\n/* Native-feeling Toggle Switch Row */\n.dc-toggle-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}\n.dc-toggle-copy {\n  display: grid;\n  gap: 2px;\n  min-width: 0;\n}\n.dc-toggle-label {\n  font-size: 13px;\n  font-weight: 500;\n  color: var(--dc-text);\n  cursor: pointer;\n}\n.dc-switch {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  flex-shrink: 0;\n  cursor: pointer;\n}\n.dc-switch.is-disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n.dc-switch-input {\n  position: absolute;\n  opacity: 0;\n  width: 1px;\n  height: 1px;\n  margin: 0;\n}\n.dc-switch-track {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  width: 34px;\n  height: 20px;\n  border-radius: 999px;\n  background: var(--dc-border-strong);\n  transition: background-color 150ms ease;\n}\n.dc-switch-thumb {\n  width: 14px;\n  height: 14px;\n  border-radius: 999px;\n  background: #ffffff;\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);\n  transform: translateX(3px);\n  transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);\n}\n.dc-switch.is-checked .dc-switch-track {\n  background: var(--dc-accent);\n}\n.dc-switch.is-checked .dc-switch-thumb {\n  transform: translateX(17px);\n}\n.dc-switch-input:focus-visible + .dc-switch-track {\n  outline: 2px solid var(--dc-accent);\n  outline-offset: 2px;\n}\n@media (prefers-reduced-motion: reduce) {\n  .dc-switch-track, .dc-switch-thumb { transition: none; }\n}\n\n.dc-input, .dc-select {\n  height: 32px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--dc-border-strong);\n  background: var(--dc-bg);\n  color: var(--dc-text);\n  font-size: 13px;\n  font-family: inherit;\n}\n.dc-input:focus, .dc-select:focus {\n  outline: none;\n  border-color: var(--dc-accent);\n}\n.dc-grid-2 {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 12px 14px;\n  align-items: start;\n}\n@media (max-width: 520px) {\n  .dc-grid-2 { grid-template-columns: 1fr; }\n}\n\n/* Refined collapsible details card */\n.dc-details-card {\n  gap: 0;\n  padding: 0;\n  overflow: hidden;\n}\n.dc-details-summary {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 13px 16px;\n  cursor: pointer;\n  font-size: 13.5px;\n  font-weight: 600;\n  color: var(--dc-text);\n  list-style: none;\n  user-select: none;\n  transition: background-color 110ms ease;\n}\n.dc-details-summary::-webkit-details-marker { display: none; }\n.dc-details-summary:hover { background: var(--dc-hover); }\n.dc-details-chevron {\n  color: var(--dc-text-3);\n  transition: transform 150ms ease;\n  flex-shrink: 0;\n}\n.dc-details-card[open] .dc-details-chevron {\n  transform: rotate(90deg);\n}\n.dc-details-body {\n  padding: 14px 16px 16px;\n  border-top: 1px solid var(--dc-border);\n}\n\n.dc-settings-actions {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  padding-top: 2px;\n}\n.dc-settings-actions-left {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.dc-banner {\n  padding: 10px 12px;\n  border-radius: 8px;\n  font-size: 12.5px;\n  border: 1px solid var(--dc-border-strong);\n  background: var(--dc-surface-subtle);\n}\n.dc-banner.is-warn {\n  border-color: color-mix(in srgb, var(--dc-c2) 40%, transparent);\n  background: color-mix(in srgb, var(--dc-c2) 10%, transparent);\n  color: var(--dc-c2);\n}\n.dc-banner.is-ok {\n  border-color: color-mix(in srgb, var(--dc-ok) 40%, transparent);\n  background: color-mix(in srgb, var(--dc-ok) 10%, transparent);\n  color: var(--dc-ok);\n}\n.dc-banner.is-error {\n  border-color: color-mix(in srgb, var(--dc-c3) 40%, transparent);\n  background: color-mix(in srgb, var(--dc-c3) 10%, transparent);\n  color: var(--dc-c3);\n}\n\n.dc-ws-select {\n  height: 28px;\n  max-width: 160px;\n  padding: 0 8px;\n  border-radius: 7px;\n  border: 1px solid var(--dc-border-strong);\n  background: var(--dc-surface);\n  color: var(--dc-text);\n  font-size: 12px;\n  font-family: inherit;\n}\n.dc-briefing-strip {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n  margin-bottom: 10px;\n}\n\n@media (max-width: 520px) {\n  .dc-actions .dc-btn {\n    min-height: 38px;\n    padding: 0 12px;\n  }\n  .dc-peek-card-actions .dc-btn {\n    min-height: 34px;\n    flex: 1 1 auto;\n    justify-content: center;\n  }\n}\n\n@media (forced-colors: active) {\n  .dc-root, .dc-drawer, .dc-card, .dc-btn, .dc-row, .dc-peek-card, .dc-switch-track {\n    border-color: CanvasText;\n  }\n  .dc-switch-track {\n    border: 1px solid CanvasText;\n  }\n  .dc-switch.is-checked .dc-switch-track,\n  .dc-row[aria-selected=\"true\"]::before {\n    background: Highlight;\n  }\n  .dc-switch-thumb {\n    background: CanvasText;\n  }\n}\n";
  window.__ModuleLoader__.load({
    id: "dsh-deepcanary",
    meta: () => ({
      stylesheets: {
        "inbox.css": {
          text: (_context) => __dcStylesCss
        }
      }
    }),
    factory: (require) => {
      var module = { exports: {} };
      var exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf, __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: !0 });
}, __copyProps = (to, from, except, desc) => {
  if (from && typeof from == "object" || typeof from == "function")
    for (let key of __getOwnPropNames(from))
      !__hasOwnProp.call(to, key) && key !== except && __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: !0 }) : target,
  mod
)), __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: !0 }), mod);

// src/client/index.tsx
var client_exports = {};
__export(client_exports, {
  CanaryController: () => CanaryController,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var import_react9 = __toESM(require("react"), 1);

// src/protocol.ts
var DEFAULT_SETTINGS_NAMESPACE = "deepcanary";
var API_BASE_PATH = "/api/dsh-deepcanary", API_ROUTES = [
  "state",
  "events",
  "settings",
  "health",
  "action",
  "explain",
  "dry-run",
  "webhook/test"
];

// src/core/reminders.ts
function notificationGeneration(item) {
  return item.notificationGeneration ?? 0;
}
function notificationKey(item) {
  let generation = notificationGeneration(item);
  return generation === 0 ? item.id : `${item.id}:reminder:${generation}`;
}

// src/client/capabilities.ts
var allowedPaths = new Set(API_ROUTES.map((route) => `${API_BASE_PATH}/${route}`));
function detectBrowserCapabilities() {
  let hasWindow = typeof window < "u", hasNotification = hasWindow && "Notification" in window, desktopAppOrigin = (hasWindow ? window.location?.protocol ?? "" : "") === "dsh-app:", secureContext = hasWindow && (window.isSecureContext === !0 || desktopAppOrigin);
  return {
    notificationApi: hasNotification,
    notificationPermission: hasNotification ? window.Notification.permission : "unsupported",
    secureContext,
    desktopAppOrigin,
    focusWindow: hasWindow && typeof window.focus == "function",
    eventStream: typeof ReadableStream < "u" && typeof fetch == "function",
    allowedEndpoints: API_ROUTES
  };
}

// src/client/foreground-dedupe.ts
var approvalInteractionPattern = /approval|permission|confirm/i, questionInteractionPattern = /question|ask|clarif/i;
function matchesHumanInteraction(item, pending, concurrentC3Count) {
  if (pending === void 0 || pending.sessionId !== void 0 && item.sessionId !== void 0 && pending.sessionId !== item.sessionId) return !1;
  let kind = pending.kind ?? "";
  return (item.reasonCode === "HUMAN_APPROVAL_REQUIRED" ? approvalInteractionPattern.test(kind) : item.reasonCode === "HUMAN_QUESTION_PENDING" ? questionInteractionPattern.test(kind) : !1) ? pending.humanActionRef !== void 0 && item.task?.humanActionRef !== void 0 ? pending.humanActionRef === item.task.humanActionRef : !(concurrentC3Count > 1) : !1;
}
function shouldSuppressLocalPopup(item, fg) {
  if (!item.sessionId) return !1;
  let localFocusedOnSession = fg.visibilityState === "visible" && fg.hasFocus && fg.activePanelId === null && fg.isMainViewSession(item.sessionId), peerFocusedOnSession = !localFocusedOnSession && fg.isFocusedInOtherTab?.(item.sessionId) === !0;
  if (!localFocusedOnSession && !peerFocusedOnSession) return !1;
  if (item.reasonCode === "HUMAN_APPROVAL_REQUIRED" || item.reasonCode === "HUMAN_QUESTION_PENDING") {
    let concurrentC3Count = fg.activeC3CountForSession?.(item.sessionId) ?? 1;
    return peerFocusedOnSession && concurrentC3Count > 1 ? !1 : matchesHumanInteraction(item, fg.getPendingInteraction(item.sessionId), concurrentC3Count);
  }
  return item.level === "C2";
}

// src/client/local-reach.ts
var TITLE_PREFIX_PATTERN = /^\(\d+\+?\)\s+/, TabTitleBadge = class {
  lastManagedTitle;
  lastManagedPrefix;
  /** Strip a DeepCanary count prefix only when stripping a managed title. */
  static stripPrefix(title) {
    return title.replace(TITLE_PREFIX_PATTERN, "");
  }
  update(urgentCount, enabled, doc = typeof document < "u" ? document : void 0) {
    if (!doc || typeof doc.title != "string") return;
    let ownsCurrentPrefix = this.lastManagedPrefix !== void 0 && doc.title.startsWith(this.lastManagedPrefix), baseTitle = ownsCurrentPrefix ? doc.title.slice(this.lastManagedPrefix.length) : doc.title;
    if (!enabled || urgentCount <= 0) {
      (this.lastManagedTitle !== void 0 && doc.title === this.lastManagedTitle || ownsCurrentPrefix) && (doc.title = baseTitle), this.lastManagedTitle = void 0, this.lastManagedPrefix = void 0;
      return;
    }
    let nextPrefix = `(${urgentCount > 99 ? "99+" : String(urgentCount)}) `, nextTitle = `${nextPrefix}${baseTitle}`;
    doc.title !== nextTitle && (doc.title = nextTitle), this.lastManagedPrefix = nextPrefix, this.lastManagedTitle = nextTitle;
  }
  restore(doc = typeof document < "u" ? document : void 0) {
    this.update(0, !1, doc);
  }
};
function playSubtleChime(level, createAudioContext) {
  let audioCtx;
  try {
    if (createAudioContext)
      audioCtx = createAudioContext();
    else if (typeof window < "u") {
      let Ctor = window.AudioContext ?? window.webkitAudioContext;
      Ctor && (audioCtx = new Ctor());
    }
    if (!audioCtx) return !1;
    audioCtx.state === "suspended" && audioCtx.resume?.().catch(() => {
    });
    let notes = level === "C3" ? [
      { freq: 659.25, offset: 0, duration: 0.14, peak: 0.08 },
      { freq: 880, offset: 0.16, duration: 0.18, peak: 0.09 }
    ] : level === "C2" ? [{ freq: 523.25, offset: 0, duration: 0.18, peak: 0.07 }] : [
      { freq: 523.25, offset: 0, duration: 0.1, peak: 0.05 },
      { freq: 659.25, offset: 0.11, duration: 0.14, peak: 0.05 }
    ], start = audioCtx.currentTime;
    for (let note of notes) {
      let osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
      osc.type = "sine", osc.frequency.setValueAtTime(note.freq, start + note.offset), gain.gain.setValueAtTime(1e-4, start + note.offset), gain.gain.exponentialRampToValueAtTime(note.peak, start + note.offset + 0.02), gain.gain.exponentialRampToValueAtTime(1e-4, start + note.offset + note.duration), osc.connect(gain), gain.connect(audioCtx.destination), osc.start(start + note.offset), osc.stop(start + note.offset + note.duration + 0.02);
    }
    let totalMs = Math.ceil((notes[notes.length - 1].offset + notes[notes.length - 1].duration + 0.1) * 1e3), closeTimer = setTimeout(() => {
      audioCtx?.close?.().catch(() => {
      });
    }, totalMs);
    return typeof closeTimer == "object" && "unref" in closeTimer && typeof closeTimer.unref == "function" && closeTimer.unref(), !0;
  } catch {
    return !1;
  }
}

// src/client/notification-dispatch.ts
async function* claimNotificationBatch(items, attempted, claim, now = Date.now()) {
  let candidates = items.filter((item) => (item.action === "INTERRUPT" || item.action === "ESCALATE") && (item.status === "open" || item.status === "seen") && item.notificationEligible !== !1 && (item.mutedUntil === void 0 || !Number.isFinite(Date.parse(item.mutedUntil)) || Date.parse(item.mutedUntil) <= now) && !attempted.has(notificationKey(item))).sort((left, right) => Number(right.level.slice(1)) - Number(left.level.slice(1)) || Date.parse(right.lastReminderAt ?? right.occurredAt) - Date.parse(left.lastReminderAt ?? left.occurredAt)), granted = 0;
  for (let item of candidates.slice(0, 12)) {
    let outcome = await claim(item);
    if ((outcome === "already-complete" || outcome === "exhausted") && attempted.add(notificationKey(item)), outcome === "granted" && (yield item, ++granted >= 3))
      break;
  }
}

// src/client/attention-navigation.ts
function handleNotificationClick(notification, id, focus, open, openSession, navigate, url, sessionId, onSessionOpened) {
  focus();
  let hasNativeSessionTarget = sessionId !== void 0 && openSession !== void 0;
  (hasNativeSessionTarget ? openSession(sessionId) : !1) ? onSessionOpened?.(id) : (open(id), !hasNativeSessionTarget && navigate !== void 0 && url !== void 0 && navigate(url)), notification.close();
}

// src/client/session-navigation.ts
function hasCatalogSession(ctx, sessionId) {
  try {
    let snapshot = ctx.sessions.list?.getSnapshot?.();
    return snapshot?.phase === "ready" && snapshot.ids.includes(sessionId);
  } catch {
    return !1;
  }
}
function openAttentionSession(ctx, sessionId) {
  if (!sessionId.trim() || ctx.sessions.list?.getSnapshot !== void 0 && !hasCatalogSession(ctx, sessionId)) return !1;
  try {
    let workspace = typeof ctx.get == "function" ? ctx.get("uiWorkspace") : ctx.uiWorkspace;
    return workspace !== null && typeof workspace == "object" && "openSession" in workspace && typeof workspace.openSession == "function" ? (workspace.openSession(sessionId), !0) : typeof ctx.sessions.open != "function" ? !1 : (ctx.sessions.open(sessionId), !0);
  } catch {
    return !1;
  }
}

// src/client/tab-presence.ts
var TAB_PRESENCE_CHANNEL = "dsh-deepcanary:presence";
var TabPresenceCoordinator = class {
  constructor(tabId, createChannel) {
    this.tabId = tabId;
    try {
      this.channel = createChannel ? createChannel() : typeof BroadcastChannel < "u" ? new BroadcastChannel(TAB_PRESENCE_CHANNEL) : void 0, this.channel && (this.channel.onmessage = (event) => {
        this.handleMessage(event.data);
      });
    } catch {
      this.channel = void 0;
    }
  }
  peers = /* @__PURE__ */ new Map();
  announcedMilestones = /* @__PURE__ */ new Set();
  channel;
  disposed = !1;
  publish(state, now = Date.now()) {
    if (this.disposed || !this.channel) return;
    let message = {
      type: "presence",
      tabId: this.tabId,
      focused: state.focused,
      activePanelId: state.activePanelId,
      sessionId: state.sessionId,
      at: now
    };
    try {
      this.channel.postMessage(message);
    } catch {
    }
  }
  handleMessage(raw) {
    if (this.disposed || raw === null || typeof raw != "object") return;
    let msg = raw;
    if (!(typeof msg.tabId != "string" || msg.tabId === this.tabId)) {
      if (msg.type === "leave") {
        this.peers.delete(msg.tabId);
        return;
      }
      if (msg.type === "milestone-chime" && typeof msg.itemId == "string" && msg.itemId.length > 0) {
        if (this.announcedMilestones.size >= 256) {
          let oldest = this.announcedMilestones.values().next().value;
          oldest !== void 0 && this.announcedMilestones.delete(oldest);
        }
        this.announcedMilestones.add(msg.itemId);
        return;
      }
      msg.type !== "presence" || typeof msg.at != "number" || !Number.isFinite(msg.at) || this.peers.set(msg.tabId, {
        focused: msg.focused === !0,
        activePanelId: msg.activePanelId,
        sessionId: typeof msg.sessionId == "string" && msg.sessionId.length > 0 ? msg.sessionId : void 0,
        at: msg.at
      });
    }
  }
  /** Whether another same-origin tab is actively viewing this session's Conversation view right now. */
  isSessionFocusedElsewhere(sessionId, now = Date.now()) {
    if (!sessionId) return !1;
    for (let [peerId, entry] of this.peers) {
      if (now - entry.at > 6e3) {
        this.peers.delete(peerId);
        continue;
      }
      if (entry.focused && entry.activePanelId === null && entry.sessionId === sessionId)
        return !0;
    }
    return !1;
  }
  /** Claim/broadcast a milestone chime across same-origin tabs so only one tab plays it. */
  claimMilestoneChime(itemId) {
    if (!itemId || this.announcedMilestones.has(itemId)) return !1;
    if (this.announcedMilestones.size >= 256) {
      let oldest = this.announcedMilestones.values().next().value;
      oldest !== void 0 && this.announcedMilestones.delete(oldest);
    }
    if (this.announcedMilestones.add(itemId), !this.disposed && this.channel)
      try {
        this.channel.postMessage({
          type: "milestone-chime",
          tabId: this.tabId,
          focused: !1,
          activePanelId: void 0,
          sessionId: void 0,
          itemId,
          at: Date.now()
        });
      } catch {
      }
    return !0;
  }
  dispose() {
    if (!this.disposed) {
      if (this.disposed = !0, this.channel) {
        try {
          this.channel.postMessage({
            type: "leave",
            tabId: this.tabId,
            focused: !1,
            activePanelId: void 0,
            sessionId: void 0,
            at: Date.now()
          });
        } catch {
        }
        try {
          this.channel.close();
        } catch {
        }
      }
      this.peers.clear();
    }
  }
};

// src/client/message-text.ts
function formatMessageText(template, params) {
  return params ? template.replace(/\{(\w+)\}/g, (match, key) => {
    let value = params[key];
    return value === void 0 ? match : String(value);
  }) : template;
}

// src/client/locales/zh.ts
var zh = {
  "brand.name": "DeepCanary",
  "brand.subtitle": "\u4F1A\u8BDD\u63D0\u9192",
  "nav.panelLabel": "DeepCanary",
  "nav.quickPeek": "\u6253\u5F00\u5F85\u5904\u7406\u901F\u89C8",
  "nav.openMainPanel": "\u5728\u4E3B\u9762\u677F\u6253\u5F00",
  "nav.closeDrawer": "\u5173\u95ED",
  "nav.closePanel": "\u8FD4\u56DE\u4F1A\u8BDD (Esc)",
  "nav.openSettings": "\u8BBE\u7F6E",
  "nav.shortcuts": "\u5FEB\u6377\u952E",
  "peek.title": "\u5F85\u5904\u7406",
  "peek.summaryBoth": "{c3} \u9879\u9700\u786E\u8BA4 \xB7 {c2} \u9879\u5F02\u5E38",
  "peek.summaryC3Only": "{c3} \u9879\u9700\u786E\u8BA4",
  "peek.summaryC2Only": "{c2} \u9879\u5F02\u5E38",
  "peek.openAll": "\u6253\u5F00\u5B8C\u6574\u89C6\u56FE",
  "peek.emptyTitle": "\u6682\u65E0\u5F85\u5904\u7406\u4E8B\u9879",
  "peek.emptyBody": "\u4F1A\u8BDD\u9700\u8981\u4F60\u786E\u8BA4\u6216\u9047\u5230\u5F02\u5E38\u65F6\u4F1A\u663E\u793A\u5728\u8FD9\u91CC\u3002",
  "panel.mutedPrefix": "\u5DF2\u9759\u9ED8",
  "row.indicatorC3": "\u7B49\u5F85\u786E\u8BA4\uFF1A{reason}",
  "row.indicatorC2": "\u8FD0\u884C\u5F02\u5E38\uFF1A{reason}",
  "tabs.pending": "\u5F85\u5904\u7406",
  "tabs.scheduled": "\u7A0D\u540E",
  "tabs.activity": "\u8BB0\u5F55",
  "filter.all": "\u5168\u90E8",
  "filter.c3": "\u9700\u786E\u8BA4",
  "filter.c2": "\u5F02\u5E38",
  "filter.allWorkspaces": "\u5168\u90E8\u5DE5\u4F5C\u533A",
  "filter.searchPlaceholder": "\u641C\u7D22\u2026",
  "filter.clearActivity": "\u6E05\u7A7A\u8BB0\u5F55",
  "filter.clearFilters": "\u6E05\u7A7A\u7B5B\u9009",
  "level.C3": "\u9700\u786E\u8BA4",
  "level.C2": "\u5F02\u5E38",
  "level.C1": "\u8BB0\u5F55",
  "level.C0": "\u9759\u9ED8",
  "source.session": "\u4E3B\u4F1A\u8BDD",
  "source.subagent": "\u5B50\u4EE3\u7406",
  "source.fork": "\u5206\u652F\u4F1A\u8BDD",
  "source.job": "\u540E\u53F0\u4EFB\u52A1",
  "source.automation": "\u5B9A\u65F6\u4EFB\u52A1",
  "time.justNow": "\u521A\u521A",
  "time.minutesAgo": "{n} \u5206\u949F\u524D",
  "time.hoursAgo": "{n} \u5C0F\u65F6\u524D",
  "time.daysAgo": "{n} \u5929\u524D",
  "time.waitingMinutes": "\u5DF2\u7B49\u5F85 {n} \u5206\u949F",
  "time.waitingHours": "\u5DF2\u7B49\u5F85 {n} \u5C0F\u65F6",
  "time.snoozedUntil": "{time} \u63D0\u9192",
  "action.answerQuestion": "\u524D\u5F80\u56DE\u7B54",
  "action.handleApproval": "\u524D\u5F80\u5BA1\u6279",
  "action.inspectFailure": "\u67E5\u770B\u8BE6\u60C5",
  "action.viewResult": "\u67E5\u770B\u7ED3\u679C",
  "action.openSession": "\u6253\u5F00\u4F1A\u8BDD",
  "action.backToParent": "\u56DE\u5230\u4E3B\u4F1A\u8BDD",
  "action.acknowledge": "\u6807\u4E3A\u5DF2\u5904\u7406",
  "action.snooze": "\u7A0D\u540E\u63D0\u9192",
  "action.unsnooze": "\u7ACB\u5373\u6062\u590D",
  "action.mute1h": "\u9759\u9ED8 1 \u5C0F\u65F6",
  "action.unmute": "\u53D6\u6D88\u9759\u9ED8",
  "action.suppressType": "\u4E0D\u518D\u63D0\u9192\u6B64\u7C7B\u8BB0\u5F55",
  "action.refresh": "\u5237\u65B0\u72B6\u6001",
  "action.enableBrowserNotif": "\u5F00\u542F\u7CFB\u7EDF\u901A\u77E5",
  "action.targetUnavailable": "\u539F\u4F1A\u8BDD\u5DF2\u5173\u95ED\uFF0C\u4EC5\u4FDD\u7559\u8BB0\u5F55\u6458\u8981",
  "snooze.5m": "5 \u5206\u949F\u540E",
  "snooze.15m": "15 \u5206\u949F\u540E",
  "snooze.30m": "30 \u5206\u949F\u540E",
  "snooze.60m": "1 \u5C0F\u65F6\u540E",
  "snooze.tomorrow": "\u660E\u5929 09:00",
  "detail.emptyTitle": "\u9009\u62E9\u4E00\u6761\u4E8B\u9879",
  "detail.emptyBody": "\u70B9\u51FB\u5DE6\u4FA7\u5217\u8868\u67E5\u770B\u8BE6\u60C5\u4E0E\u5FEB\u6377\u64CD\u4F5C\u3002",
  "detail.metaSource": "\u6765\u6E90",
  "detail.metaState": "\u72B6\u6001",
  "detail.metaTool": "\u5173\u8054\u5DE5\u5177",
  "detail.metaTime": "\u66F4\u65B0\u65F6\u95F4",
  "detail.timelineTitle": "\u72B6\u6001\u8BB0\u5F55",
  "detail.evidenceDisclosure": "\u6280\u672F\u8BE6\u60C5",
  "detail.evidenceLevel": "\u63D0\u9192\u7EA7\u522B",
  "detail.evidenceRule": "\u89E6\u53D1\u89C4\u5219",
  "detail.evidenceAuthority": "\u4FE1\u53F7\u6765\u6E90",
  "detail.evidenceDelivery": "\u5904\u7406\u65B9\u5F0F",
  "detail.noToolDetail": "\u2014",
  "detail.bundleCount": "\u5408\u5E76\u4E86 {n} \u6761\u540C\u7C7B\u63D0\u9192",
  "detail.briefingParentRollup": "\u5DF2\u6298\u53E0\u540C\u4E00\u4E3B\u4F1A\u8BDD\u4E0B\u7684\u5B50\u4EE3\u7406\u5F02\u5E38",
  "detail.briefingMilestone": "\u957F\u4EFB\u52A1\u5B8C\u6210",
  "detail.shortcutsTitle": "\u952E\u76D8\u5FEB\u6377\u952E",
  "detail.shortcutNav": "\u5207\u6362\u4E8B\u9879",
  "detail.shortcutOpen": "\u6253\u5F00\u539F\u4F1A\u8BDD",
  "detail.shortcutAck": "\u6807\u4E3A\u5DF2\u5904\u7406",
  "detail.shortcutSnooze": "\u7A0D\u540E\u63D0\u9192",
  "detail.shortcutMute": "\u9759\u9ED8 1 \u5C0F\u65F6",
  "detail.shortcutSearch": "\u641C\u7D22",
  "detail.shortcutClose": "\u8FD4\u56DE\u4F1A\u8BDD",
  "state.open": "\u5F85\u5904\u7406",
  "state.seen": "\u5DF2\u67E5\u770B",
  "state.acknowledged": "\u5DF2\u5904\u7406",
  "state.snoozed": "\u7A0D\u540E\u63D0\u9192",
  "state.muted": "\u5DF2\u9759\u9ED8",
  "state.recovered": "\u5DF2\u6062\u590D",
  "state.expired": "\u5DF2\u8FC7\u671F",
  "empty.pendingTitle": "\u6682\u65E0\u5F85\u5904\u7406\u4E8B\u9879",
  "empty.pendingBody": "\u4F1A\u8BDD\u9700\u8981\u5BA1\u6279\u3001\u56DE\u7B54\u6216\u9047\u5230\u5F02\u5E38\u65F6\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002",
  "empty.filteredTitle": "\u5F53\u524D\u7B5B\u9009\u4E0B\u6CA1\u6709\u4E8B\u9879",
  "empty.filteredBody": "\u5207\u6362\u5230\u201C\u5168\u90E8\u201D\u6216\u6E05\u7A7A\u7B5B\u9009\u67E5\u770B\u5176\u4ED6\u4E8B\u9879\u3002",
  "empty.scheduledTitle": "\u6682\u65E0\u7A0D\u540E\u63D0\u9192",
  "empty.scheduledBody": "\u5EF6\u540E\u7684\u4E8B\u9879\u5230\u671F\u540E\u4F1A\u91CD\u65B0\u51FA\u73B0\u5728\u5F85\u5904\u7406\u5217\u8868\u4E2D\u3002",
  "empty.activityTitle": "\u6682\u65E0\u8BB0\u5F55",
  "empty.activityBody": "\u4EFB\u52A1\u5B8C\u6210\u3001\u624B\u52A8\u505C\u6B62\u4E0E\u4E0A\u4E0B\u6587\u538B\u7F29\u8BB0\u5F55\u4F1A\u4FDD\u7559\u5728\u8FD9\u91CC\u3002",
  "empty.searchTitle": "\u6CA1\u6709\u5339\u914D\u7ED3\u679C",
  "empty.searchBody": "\u8BD5\u8BD5\u5176\u4ED6\u5173\u952E\u8BCD\uFF0C\u6216\u6E05\u7A7A\u7B5B\u9009\u6761\u4EF6\u3002",
  "health.ok": "\u8FD0\u884C\u4E2D",
  "health.polling": "\u540C\u6B65\u4E2D",
  "health.degraded": "\u8FDE\u63A5\u5F02\u5E38",
  "health.writeFailed": "\u5199\u5165\u5F02\u5E38",
  "health.sessionsCount": "{n} \u4E2A\u4F1A\u8BDD",
  "health.sseLabel": "\u540C\u6B65\u65B9\u5F0F",
  "health.sseLive": "\u5B9E\u65F6\u63A8\u9001",
  "health.sseFallback": "\u5B9A\u65F6\u540C\u6B65",
  "health.notifLabel": "\u7CFB\u7EDF\u901A\u77E5",
  "health.notifGranted": "\u5DF2\u5F00\u542F",
  "health.notifDefault": "\u672A\u5F00\u542F",
  "health.notifDenied": "\u5DF2\u88AB\u7CFB\u7EDF\u62E6\u622A",
  "health.notifInsecure": "\u5F53\u524D\u73AF\u5883\u4E0D\u53EF\u7528",
  "health.webhookLabel": "\u79BB\u684C\u63A8\u9001",
  "health.webhookOn": "\u5DF2\u5F00\u542F",
  "health.webhookOff": "\u672A\u5F00\u542F",
  "health.webhookError": "\u6700\u8FD1\u4E00\u6B21\u79BB\u684C\u63A8\u9001\u5931\u8D25\uFF08{error}\uFF09",
  "health.versionLabel": "\u7248\u672C",
  "health.budgetLabel": "\u672C\u5C0F\u65F6\u5F02\u5E38\u63D0\u9192\u4F59\u91CF",
  "item.reason.HUMAN_APPROVAL_REQUIRED": "\u7B49\u5F85\u4F60\u7684\u5BA1\u6279",
  "item.reason.HUMAN_QUESTION_PENDING": "\u7B49\u5F85\u4F60\u56DE\u7B54\u95EE\u9898",
  "item.reason.HUMAN_QUESTION_CONTINUED": "\u63D0\u95EE\u5DF2\u8D85\u65F6\uFF0C\u4ECD\u53EF\u8865\u5145\u56DE\u7B54",
  "item.reason.HOST_UNREACHABLE": "\u4E0E\u672C\u5730\u670D\u52A1\u65AD\u5F00\u8FDE\u63A5",
  "item.reason.HOST_SUSPECTED_STALL": "\u5DF2 {idleMinutes} \u5206\u949F\u65E0\u8FDB\u5C55",
  "item.reason.TOOL_FAILURE_LOOP": "{toolName} \u8FDE\u7EED\u5931\u8D25 {failureCount} \u6B21",
  "item.reason.TOOL_SPIN_LOOP": "{toolName} \u8FDE\u7EED\u91CD\u590D\u8C03\u7528 {cycleLength} \u6B21",
  "item.reason.COMPACTION_CHURN": "10 \u5206\u949F\u5185\u538B\u7F29\u4E0A\u4E0B\u6587 {contextCompactions} \u6B21",
  "item.reason.NO_MEANINGFUL_PROGRESS": "\u4EFB\u52A1\u957F\u65F6\u95F4\u65E0\u660E\u663E\u8FDB\u5C55",
  "item.reason.SUBAGENT_PRESSURE": "\u5F53\u524D\u6709 {activeSubagents} \u4E2A\u5B50\u4EE3\u7406\u540C\u65F6\u8FD0\u884C",
  "item.reason.CONTEXT_PRESSURE": "\u4F1A\u8BDD\u4E0A\u4E0B\u6587\u63A5\u8FD1\u4E0A\u9650",
  "item.reason.COMPACTION_OCCURRED": "\u5DF2\u81EA\u52A8\u538B\u7F29\u4E0A\u4E0B\u6587",
  "item.reason.TASK_COMPLETED": "\u4EFB\u52A1\u5DF2\u5B8C\u6210",
  "item.reason.LONG_TASK_COMPLETED": "\u957F\u4EFB\u52A1\u5DF2\u5B8C\u6210\uFF08\u8017\u65F6 {runMinutes} \u5206\u949F\uFF09",
  "item.reason.TURN_COMPLETED_BACKGROUND": "\u4E3B\u4F1A\u8BDD\u5DF2\u5B8C\u6210\uFF0C\u4ECD\u6709 {backgroundJobs} \u4E2A\u540E\u53F0\u4EFB\u52A1\u8FD0\u884C",
  "item.reason.SUBTASK_COMPLETED": "\u5B50\u4EFB\u52A1\u5DF2\u5B8C\u6210",
  "item.reason.BACKGROUND_TASK_COMPLETED": "\u540E\u53F0\u4EFB\u52A1\u5DF2\u5B8C\u6210",
  "item.reason.BACKGROUND_TASK_COMPLETED_CATCHUP": "\u79BB\u7EBF\u671F\u95F4\u7684\u540E\u53F0\u4EFB\u52A1\u5DF2\u5B8C\u6210",
  "item.reason.BACKGROUND_TASK_FAILED": "\u540E\u53F0\u4EFB\u52A1\u5931\u8D25",
  "item.reason.BACKGROUND_TASK_FAILED_CATCHUP": "\u79BB\u7EBF\u671F\u95F4\u7684\u540E\u53F0\u4EFB\u52A1\u5931\u8D25",
  "item.reason.TASK_FAILED": "\u4EFB\u52A1\u6267\u884C\u5931\u8D25",
  "item.reason.TASK_ABORTED": "\u4EFB\u52A1\u5F02\u5E38\u4E2D\u6B62",
  "item.reason.TASK_CANCELLED_BY_USER": "\u5DF2\u624B\u52A8\u505C\u6B62",
  "item.reason.COMPLETION_SUSPICIOUS": "\u4EFB\u52A1\u7ED3\u675F\uFF0C\u4F46\u4ECD\u6709\u672A\u786E\u8BA4\u9879",
  "item.reason.HOST_STALL_RECOVERED": "\u4EFB\u52A1\u5DF2\u6062\u590D\u8FD0\u884C",
  "item.suggestion.HUMAN_APPROVAL_REQUIRED": "\u6253\u5F00\u4F1A\u8BDD\u67E5\u770B\u5F85\u6267\u884C\u64CD\u4F5C\uFF0C\u786E\u8BA4\u6279\u51C6\u6216\u62D2\u7EDD\u3002",
  "item.suggestion.HUMAN_QUESTION_PENDING": "\u6253\u5F00\u4F1A\u8BDD\u8865\u5145\u4F60\u7684\u9009\u62E9\u6216\u56DE\u7B54\uFF0C\u4EFB\u52A1\u5C06\u7EE7\u7EED\u63A8\u8FDB\u3002",
  "item.suggestion.HOST_UNREACHABLE": "\u68C0\u67E5\u672C\u5730 DSH \u670D\u52A1\u662F\u5426\u8FD0\u884C\u6B63\u5E38\uFF0C\u7136\u540E\u70B9\u51FB\u5237\u65B0\u3002",
  "item.suggestion.HOST_SUSPECTED_STALL": "\u6253\u5F00\u4F1A\u8BDD\u67E5\u770B\u5361\u4F4F\u7684\u6B65\u9AA4\uFF0C\u51B3\u5B9A\u7EE7\u7EED\u7B49\u5F85\u6216\u8C03\u6574\u6307\u4EE4\u3002",
  "item.suggestion.TOOL_FAILURE_LOOP": "\u6253\u5F00\u4F1A\u8BDD\u68C0\u67E5\u53CD\u590D\u62A5\u9519\u7684\u5DE5\u5177\u4E0E\u73AF\u5883\u6761\u4EF6\u3002",
  "item.suggestion.TOOL_SPIN_LOOP": "\u6253\u5F00\u4F1A\u8BDD\u786E\u8BA4\u662F\u5426\u9677\u5165\u91CD\u590D\u64CD\u4F5C\uFF0C\u5FC5\u8981\u65F6\u7ED9\u51FA\u66F4\u660E\u786E\u7684\u9650\u5236\u3002",
  "item.suggestion.COMPACTION_CHURN": "\u4E0A\u4E0B\u6587\u9891\u7E41\u538B\u7F29\u5F80\u5F80\u8BF4\u660E\u4EFB\u52A1\u53D1\u6563\uFF0C\u5EFA\u8BAE\u6C47\u603B\u9636\u6BB5\u7ED3\u8BBA\u540E\u65B0\u5F00\u4F1A\u8BDD\u3002",
  "item.suggestion.NO_MEANINGFUL_PROGRESS": "\u6253\u5F00\u4F1A\u8BDD\u68C0\u67E5\u5F53\u524D\u6B65\u9AA4\uFF0C\u5FC5\u8981\u65F6\u8865\u5145\u7EA6\u675F\u6216\u62C6\u5206\u4EFB\u52A1\u3002",
  "item.suggestion.SUBAGENT_PRESSURE": "\u53EF\u5728\u4F1A\u8BDD\u4E2D\u786E\u8BA4\u5E76\u884C\u5B50\u4EE3\u7406\u662F\u5426\u6309\u9884\u671F\u6536\u655B\u3002",
  "item.suggestion.CONTEXT_PRESSURE": "\u5EFA\u8BAE\u6574\u7406\u5F53\u524D\u8FDB\u5C55\uFF0C\u6216\u5F00\u542F\u65B0\u4F1A\u8BDD\u7EE7\u7EED\u3002",
  "item.suggestion.COMPLETION_SUSPICIOUS": "\u5EFA\u8BAE\u590D\u6838\u6700\u7EC8\u7ED3\u679C\u4E0E\u672A\u786E\u8BA4\u9879\u3002",
  "item.suggestion.TASK_FAILED": "\u6253\u5F00\u4F1A\u8BDD\u67E5\u770B\u5177\u4F53\u62A5\u9519\u540E\u51B3\u5B9A\u662F\u5426\u91CD\u8BD5\u3002",
  "item.suggestion.TASK_ABORTED": "\u6253\u5F00\u4F1A\u8BDD\u786E\u8BA4\u4E2D\u6B62\u539F\u56E0\u3002",
  "item.suggestion.HOST_STALL_RECOVERED": "\u4F1A\u8BDD\u5DF2\u6062\u590D\u8F93\u51FA\uFF0C\u53EF\u6309\u9700\u56DE\u770B\u671F\u95F4\u8FDB\u5C55\u3002",
  "notification.title.HUMAN_APPROVAL_REQUIRED": "DeepCanary \xB7 \u7B49\u5F85\u5BA1\u6279",
  "notification.title.HUMAN_QUESTION_PENDING": "DeepCanary \xB7 \u7B49\u5F85\u56DE\u7B54",
  "notification.title.HOST_UNREACHABLE": "DeepCanary \xB7 \u670D\u52A1\u65AD\u5F00",
  "notification.title.HOST_SUSPECTED_STALL": "DeepCanary \xB7 \u4EFB\u52A1\u505C\u6EDE",
  "notification.title.TOOL_FAILURE_LOOP": "DeepCanary \xB7 \u5DE5\u5177\u8FDE\u7EED\u5931\u8D25",
  "notification.title.TOOL_SPIN_LOOP": "DeepCanary \xB7 \u7591\u4F3C\u5FAA\u73AF",
  "notification.title.COMPACTION_CHURN": "DeepCanary \xB7 \u9891\u7E41\u538B\u7F29\u4E0A\u4E0B\u6587",
  "notification.title.NO_MEANINGFUL_PROGRESS": "DeepCanary \xB7 \u4EFB\u52A1\u65E0\u8FDB\u5C55",
  "notification.title.SUBAGENT_PRESSURE": "DeepCanary \xB7 \u5B50\u4EE3\u7406\u5E76\u53D1\u504F\u9AD8",
  "notification.title.CONTEXT_PRESSURE": "DeepCanary \xB7 \u4E0A\u4E0B\u6587\u63A5\u8FD1\u4E0A\u9650",
  "notification.title.TASK_FAILED": "DeepCanary \xB7 \u4EFB\u52A1\u5931\u8D25",
  "notification.title.TASK_ABORTED": "DeepCanary \xB7 \u4EFB\u52A1\u4E2D\u6B62",
  "notification.title.COMPLETION_SUSPICIOUS": "DeepCanary \xB7 \u5EFA\u8BAE\u590D\u6838\u7ED3\u679C",
  "contextMenu.openInbox": "\u5728 DeepCanary \u4E2D\u67E5\u770B",
  "settings.title": "DeepCanary",
  "settings.subtitle": "\u7BA1\u7406\u4F1A\u8BDD\u63D0\u9192\u3001\u514D\u6253\u6270\u65F6\u6BB5\u4E0E\u79BB\u5F00\u7535\u8111\u540E\u7684\u6D88\u606F\u63A8\u9001\u3002",
  "settings.presetsTitle": "\u63D0\u9192\u6A21\u5F0F",
  "settings.presetFocus": "\u4E13\u6CE8",
  "settings.presetFocusDesc": "\u4EC5\u5728\u9700\u8981\u5BA1\u6279\u6216\u56DE\u7B54\u65F6\u63D0\u9192",
  "settings.presetBalanced": "\u5E73\u8861",
  "settings.presetBalancedDesc": "\u8986\u76D6\u5BA1\u6279\u3001\u63D0\u95EE\u4E0E\u8FDE\u7EED\u5931\u8D25",
  "settings.presetWatch": "\u503C\u5B88",
  "settings.presetWatchDesc": "\u66F4\u5FEB\u68C0\u6D4B\u5361\u987F\u5E76\u5F00\u542F\u79BB\u684C\u63A8\u9001",
  "settings.localGroup": "\u672C\u673A\u63D0\u9192",
  "settings.notificationLevel": "\u63D0\u9192\u8303\u56F4",
  "settings.levelC3": "\u4EC5\u9700\u8981\u6211\u786E\u8BA4\u7684\u4E8B\u9879",
  "settings.levelC2": "\u9700\u8981\u786E\u8BA4\u4E0E\u8FD0\u884C\u5F02\u5E38\uFF08\u63A8\u8350\uFF09",
  "settings.levelC1": "\u5168\u90E8\uFF0C\u542B\u4EFB\u52A1\u5B8C\u6210\u8BB0\u5F55",
  "settings.maxInterruptsPerHour": "\u6BCF\u5C0F\u65F6\u5F02\u5E38\u63D0\u9192\u4E0A\u9650",
  "settings.maxInterruptsHint": "\u8D85\u51FA\u540E\u81EA\u52A8\u6536\u7EB3\uFF0C\u907F\u514D\u9891\u7E41\u6253\u65AD",
  "settings.longRunThreshold": "\u4EFB\u52A1\u505C\u6EDE\u68C0\u6D4B\uFF08\u5206\u949F\uFF09",
  "settings.longRunHint": "\u8D85\u8FC7\u6B64\u65F6\u957F\u65E0\u8FDB\u5C55\u5219\u63D0\u9192",
  "settings.openOnCritical": "\u9700\u8981\u786E\u8BA4\u65F6\u81EA\u52A8\u6253\u5F00\u9762\u677F",
  "settings.openOnCriticalHint": "\u6709\u65B0\u7684\u5BA1\u6279\u6216\u63D0\u95EE\u65F6\u81EA\u52A8\u5207\u5230 DeepCanary",
  "settings.soundEnabled": "\u63D0\u793A\u97F3",
  "settings.soundEnabledHint": "\u6536\u5230\u63D0\u9192\u65F6\u64AD\u653E\u8F7B\u63D0\u793A\u97F3\uFF0C\u514D\u6253\u6270\u65F6\u6BB5\u81EA\u52A8\u9759\u97F3",
  "settings.tabTitleBadge": "\u5728\u7A97\u53E3\u6807\u9898\u663E\u793A\u5F85\u5904\u7406\u6570\u91CF",
  "settings.milestoneCompletion": "\u957F\u4EFB\u52A1\u5B8C\u6210\u63D0\u9192\uFF08\u5206\u949F\uFF09",
  "settings.milestoneCompletionHint": "\u8FD0\u884C\u8D85\u8FC7\u6B64\u65F6\u957F\u4E14\u5B8C\u6210\u540E\u63D0\u9192\uFF0C0 \u4E3A\u5173\u95ED",
  "settings.quietGroup": "\u514D\u6253\u6270\u65F6\u6BB5",
  "settings.quietEnabled": "\u5F00\u542F\u514D\u6253\u6270",
  "settings.quietEnabledHint": "\u6682\u505C\u5E38\u89C4\u5F02\u5E38\u63D0\u9192\uFF0C\u9700\u8981\u4F60\u786E\u8BA4\u7684\u5BA1\u6279\u548C\u63D0\u95EE\u4ECD\u4F1A\u63D0\u9192",
  "settings.quietStart": "\u5F00\u59CB\u65F6\u95F4",
  "settings.quietEnd": "\u7ED3\u675F\u65F6\u95F4",
  "settings.quietTimeZone": "\u65F6\u533A",
  "settings.quietTimeZoneHint": "\u7559\u7A7A\u5219\u8DDF\u968F\u7CFB\u7EDF\u65F6\u533A",
  "settings.webhookGroup": "\u79BB\u684C\u63A8\u9001",
  "settings.webhookDesc": "\u79BB\u5F00\u7535\u8111\u540E\u901A\u8FC7 Webhook \u8F6C\u53D1\u63D0\u9192\u3002\u4EC5\u53D1\u9001\u72B6\u6001\u4E0E\u7B49\u5F85\u65F6\u957F\uFF0C\u4E0D\u542B\u5BF9\u8BDD\u5185\u5BB9\u6216\u51ED\u636E\u3002",
  "settings.webhookEnabled": "\u5F00\u542F\u79BB\u684C\u63A8\u9001",
  "settings.webhookConfiguredHint": "\u5DF2\u4FDD\u5B58\u63A8\u9001\u5730\u5740\uFF0C\u5F00\u542F\u540E\u5373\u53EF\u751F\u6548",
  "settings.webhookFormat": "\u63A8\u9001\u901A\u9053",
  "settings.webhookFormatGeneric": "\u901A\u7528 JSON",
  "settings.webhookFormatFeishu": "\u98DE\u4E66 / Lark",
  "settings.webhookFormatDingtalk": "\u9489\u9489",
  "settings.webhookFormatWecom": "\u4F01\u4E1A\u5FAE\u4FE1",
  "settings.webhookFormatBark": "Bark",
  "settings.webhookFormatNtfy": "ntfy",
  "settings.webhookFormatSlack": "Slack",
  "settings.webhookFormatDiscord": "Discord",
  "settings.webhookFormatTelegram": "Telegram",
  "settings.webhookFormatPushover": "Pushover",
  "settings.webhookUrl": "Webhook \u5730\u5740",
  "settings.webhookUrlHint": "\u4EC5\u652F\u6301 https:// \u94FE\u63A5",
  "settings.webhookSecret": "\u7B7E\u540D\u5BC6\u94A5\uFF08\u53EF\u9009\uFF09",
  "settings.webhookSecretHint": "\u7528\u4E8E HMAC-SHA256 \u8BF7\u6C42\u9A8C\u7B7E",
  "settings.webhookDelay": "\u5EF6\u8FDF\u63A8\u9001\uFF08\u5206\u949F\uFF09",
  "settings.webhookDelayHint": "\u672A\u5904\u7406\u8D85\u8FC7\u6B64\u65F6\u957F\u540E\u63A8\u9001\uFF0C0 \u4E3A\u7ACB\u5373\u53D1\u9001",
  "settings.webhookSecondDelay": "\u518D\u6B21\u63D0\u9192\u95F4\u9694\uFF08\u5206\u949F\uFF09",
  "settings.webhookSecondDelayHint": "\u4ECD\u672A\u5904\u7406\u65F6\u6700\u591A\u8865\u53D1 2 \u6B21\uFF0C0 \u4E3A\u4E0D\u8865\u53D1",
  "settings.webhookIncludeWorkspace": "\u9644\u5E26\u5DE5\u4F5C\u533A\u522B\u540D",
  "settings.webhookIncludeWorkspaceHint": "\u4EC5\u53D1\u9001\u4F60\u624B\u52A8\u8BBE\u7F6E\u7684\u5DE5\u4F5C\u533A\u522B\u540D\uFF0C\u4E0D\u53D1\u9001\u672C\u5730\u8DEF\u5F84",
  "settings.webhookLevels": "\u63A8\u9001\u8303\u56F4",
  "settings.webhookLevelsC3": "\u4EC5\u9700\u8981\u786E\u8BA4\u7684\u4E8B\u9879",
  "settings.webhookLevelsC2": "\u9700\u8981\u786E\u8BA4\u4E0E\u8FD0\u884C\u5F02\u5E38",
  "settings.webhookTest": "\u53D1\u9001\u6D4B\u8BD5\u6D88\u606F",
  "settings.webhookTesting": "\u53D1\u9001\u4E2D\u2026",
  "settings.webhookTestOk": "\u6D4B\u8BD5\u6D88\u606F\u5DF2\u9001\u8FBE",
  "settings.webhookTestFail": "\u53D1\u9001\u5931\u8D25\uFF1A{error}",
  "settings.advancedGroup": "\u9AD8\u7EA7\u9009\u9879",
  "settings.dedupeWindow": "\u91CD\u590D\u63D0\u9192\u53BB\u91CD\uFF08\u5206\u949F\uFF09",
  "settings.bundleWindow": "\u76F8\u8FD1\u63D0\u9192\u5408\u5E76\uFF08\u79D2\uFF09",
  "settings.subagentPressure": "\u5B50\u4EE3\u7406\u5E76\u53D1\u63D0\u9192",
  "settings.subagentRelaxed": "\u5BBD\u677E",
  "settings.subagentStandard": "\u6807\u51C6",
  "settings.subagentStrict": "\u4E25\u683C",
  "settings.maxInboxItems": "\u5386\u53F2\u4FDD\u7559\u6761\u6570",
  "settings.save": "\u4FDD\u5B58\u66F4\u6539",
  "settings.saving": "\u4FDD\u5B58\u4E2D\u2026",
  "settings.saved": "\u5DF2\u4FDD\u5B58\u5E76\u751F\u6548",
  "settings.discard": "\u653E\u5F03\u4FEE\u6539",
  "settings.reset": "\u6062\u590D\u9ED8\u8BA4",
  "settings.conflict": "\u914D\u7F6E\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u88AB\u4FEE\u6539\uFF0C\u5F53\u524D\u4FEE\u6539\u5DF2\u4FDD\u7559\u3002\u8BF7\u786E\u8BA4\u540E\u91CD\u65B0\u4FDD\u5B58\u6216\u653E\u5F03\u4FEE\u6539\u3002",
  "settings.transportError": "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u672C\u5730\u670D\u52A1\u6B63\u5E38\u540E\u91CD\u8BD5\u3002",
  "settings.readOnly": "\u5F53\u524D\u914D\u7F6E\u4E3A\u53EA\u8BFB\u72B6\u6001\u3002"
};

// src/client/locales/en.ts
var en = {
  "brand.name": "DeepCanary",
  "brand.subtitle": "Session Alerts",
  "nav.panelLabel": "DeepCanary",
  "nav.quickPeek": "Open pending alerts",
  "nav.openMainPanel": "Open Full View",
  "nav.closeDrawer": "Close",
  "nav.closePanel": "Return to Conversation (Esc)",
  "nav.openSettings": "Settings",
  "nav.shortcuts": "Keyboard Shortcuts",
  "peek.title": "Pending",
  "peek.summaryBoth": "{c3} needs input \xB7 {c2} issues",
  "peek.summaryC3Only": "{c3} needs input",
  "peek.summaryC2Only": "{c2} issues",
  "peek.openAll": "Open Full View",
  "peek.emptyTitle": "All caught up",
  "peek.emptyBody": "Approvals, questions, and issues appear here.",
  "panel.mutedPrefix": "Muted",
  "row.indicatorC3": "Needs input: {reason}",
  "row.indicatorC2": "Issue: {reason}",
  "tabs.pending": "Pending",
  "tabs.scheduled": "Snoozed",
  "tabs.activity": "History",
  "filter.all": "All",
  "filter.c3": "Needs Input",
  "filter.c2": "Issues",
  "filter.allWorkspaces": "All Workspaces",
  "filter.searchPlaceholder": "Search\u2026",
  "filter.clearActivity": "Clear History",
  "filter.clearFilters": "Clear Filters",
  "level.C3": "Needs Input",
  "level.C2": "Issue",
  "level.C1": "Notice",
  "level.C0": "Silent",
  "source.session": "Session",
  "source.subagent": "Subagent",
  "source.fork": "Fork",
  "source.job": "Background Job",
  "source.automation": "Schedule",
  "time.justNow": "Just now",
  "time.minutesAgo": "{n}m ago",
  "time.hoursAgo": "{n}h ago",
  "time.daysAgo": "{n}d ago",
  "time.waitingMinutes": "Waiting {n}m",
  "time.waitingHours": "Waiting {n}h",
  "time.snoozedUntil": "At {time}",
  "action.answerQuestion": "Answer",
  "action.handleApproval": "Review",
  "action.inspectFailure": "Inspect",
  "action.viewResult": "View Result",
  "action.openSession": "Open Session",
  "action.backToParent": "Main Session",
  "action.acknowledge": "Mark Done",
  "action.snooze": "Snooze",
  "action.unsnooze": "Resume",
  "action.mute1h": "Mute 1h",
  "action.unmute": "Unmute",
  "action.suppressType": "Hide this type",
  "action.refresh": "Refresh",
  "action.enableBrowserNotif": "Enable System Notifications",
  "action.targetUnavailable": "Original session is closed; summary kept for reference",
  "snooze.5m": "In 5 minutes",
  "snooze.15m": "In 15 minutes",
  "snooze.30m": "In 30 minutes",
  "snooze.60m": "In 1 hour",
  "snooze.tomorrow": "Tomorrow 09:00",
  "detail.emptyTitle": "Select an item",
  "detail.emptyBody": "Choose an item from the list to inspect details.",
  "detail.metaSource": "Source",
  "detail.metaState": "Status",
  "detail.metaTool": "Tool",
  "detail.metaTime": "Updated",
  "detail.timelineTitle": "History",
  "detail.evidenceDisclosure": "Technical details",
  "detail.evidenceLevel": "Alert level",
  "detail.evidenceRule": "Matched rule",
  "detail.evidenceAuthority": "Signal source",
  "detail.evidenceDelivery": "Action",
  "detail.noToolDetail": "\u2014",
  "detail.bundleCount": "{n} similar alerts grouped",
  "detail.briefingParentRollup": "Subagent issues grouped under parent session",
  "detail.briefingMilestone": "Long task finished",
  "detail.shortcutsTitle": "Keyboard Shortcuts",
  "detail.shortcutNav": "Navigate list",
  "detail.shortcutOpen": "Open session",
  "detail.shortcutAck": "Mark done",
  "detail.shortcutSnooze": "Snooze",
  "detail.shortcutMute": "Mute 1h",
  "detail.shortcutSearch": "Search",
  "detail.shortcutClose": "Return to chat",
  "state.open": "Pending",
  "state.seen": "Viewed",
  "state.acknowledged": "Done",
  "state.snoozed": "Snoozed",
  "state.muted": "Muted",
  "state.recovered": "Recovered",
  "state.expired": "Expired",
  "empty.pendingTitle": "All caught up",
  "empty.pendingBody": "Approvals, questions, and stalled runs will appear here.",
  "empty.filteredTitle": "No items match this filter",
  "empty.filteredBody": "Switch to All or clear filters to see other items.",
  "empty.scheduledTitle": "Nothing snoozed",
  "empty.scheduledBody": "Snoozed items will return to Pending when due.",
  "empty.activityTitle": "No history yet",
  "empty.activityBody": "Completed tasks, manual stops, and context compactions appear here.",
  "empty.searchTitle": "No matching items",
  "empty.searchBody": "Try a different keyword or clear the active filter.",
  "health.ok": "Running",
  "health.polling": "Syncing",
  "health.degraded": "Disconnected",
  "health.writeFailed": "Save error",
  "health.sessionsCount": "{n} sessions",
  "health.sseLabel": "Sync",
  "health.sseLive": "Real-time",
  "health.sseFallback": "Periodic",
  "health.notifLabel": "System Alerts",
  "health.notifGranted": "Enabled",
  "health.notifDefault": "Off",
  "health.notifDenied": "Blocked",
  "health.notifInsecure": "Unavailable here",
  "health.webhookLabel": "Away Push",
  "health.webhookOn": "On",
  "health.webhookOff": "Off",
  "health.webhookError": "Last away push failed ({error})",
  "health.versionLabel": "Version",
  "health.budgetLabel": "Hourly issue budget",
  "item.reason.HUMAN_APPROVAL_REQUIRED": "Approval required",
  "item.reason.HUMAN_QUESTION_PENDING": "Waiting for your answer",
  "item.reason.HUMAN_QUESTION_CONTINUED": "Timed question expired, still answerable",
  "item.reason.HOST_UNREACHABLE": "Lost connection to local host",
  "item.reason.HOST_SUSPECTED_STALL": "No progress for {idleMinutes}m",
  "item.reason.TOOL_FAILURE_LOOP": "{toolName} failed {failureCount} times in a row",
  "item.reason.TOOL_SPIN_LOOP": "{toolName} repeated {cycleLength} times",
  "item.reason.COMPACTION_CHURN": "Context compacted {contextCompactions} times in 10m",
  "item.reason.NO_MEANINGFUL_PROGRESS": "Task stalled without progress",
  "item.reason.SUBAGENT_PRESSURE": "{activeSubagents} subagents running concurrently",
  "item.reason.CONTEXT_PRESSURE": "Context usage is near its limit",
  "item.reason.COMPACTION_OCCURRED": "Context compacted automatically",
  "item.reason.TASK_COMPLETED": "Task completed",
  "item.reason.LONG_TASK_COMPLETED": "Long task completed ({runMinutes}m)",
  "item.reason.TURN_COMPLETED_BACKGROUND": "Turn finished with {backgroundJobs} background jobs running",
  "item.reason.SUBTASK_COMPLETED": "Subtask completed",
  "item.reason.BACKGROUND_TASK_COMPLETED": "Background job completed",
  "item.reason.BACKGROUND_TASK_COMPLETED_CATCHUP": "Background job completed while away",
  "item.reason.BACKGROUND_TASK_FAILED": "Background job failed",
  "item.reason.BACKGROUND_TASK_FAILED_CATCHUP": "Background job failed while away",
  "item.reason.TASK_FAILED": "Task failed",
  "item.reason.TASK_ABORTED": "Task stopped unexpectedly",
  "item.reason.TASK_CANCELLED_BY_USER": "Stopped by you",
  "item.reason.COMPLETION_SUSPICIOUS": "Completed with unresolved items",
  "item.reason.HOST_STALL_RECOVERED": "Task resumed",
  "item.suggestion.HUMAN_APPROVAL_REQUIRED": "Open the session to approve or reject the pending action.",
  "item.suggestion.HUMAN_QUESTION_PENDING": "Open the session to answer so the run can continue.",
  "item.suggestion.HOST_UNREACHABLE": "Check that the local DSH host is running, then refresh.",
  "item.suggestion.HOST_SUSPECTED_STALL": "Open the session to see where it paused and decide next steps.",
  "item.suggestion.TOOL_FAILURE_LOOP": "Open the session to inspect the failing tool and environment.",
  "item.suggestion.TOOL_SPIN_LOOP": "Open the session to check if the run is repeating without progress.",
  "item.suggestion.COMPACTION_CHURN": "Frequent compactions often mean a sprawling run; consider starting a fresh session.",
  "item.suggestion.NO_MEANINGFUL_PROGRESS": "Check the current step and add clearer constraints if needed.",
  "item.suggestion.SUBAGENT_PRESSURE": "Check the session to make sure parallel subagents are converging.",
  "item.suggestion.CONTEXT_PRESSURE": "Consider summarizing key decisions or continuing in a fresh session.",
  "item.suggestion.COMPLETION_SUSPICIOUS": "Review the final output and open items before accepting.",
  "item.suggestion.TASK_FAILED": "Open the session to review the error before retrying.",
  "item.suggestion.TASK_ABORTED": "Open the session to see why the turn stopped.",
  "item.suggestion.HOST_STALL_RECOVERED": "Output has resumed; review progress if needed.",
  "notification.title.HUMAN_APPROVAL_REQUIRED": "DeepCanary \xB7 Approval Required",
  "notification.title.HUMAN_QUESTION_PENDING": "DeepCanary \xB7 Answer Needed",
  "notification.title.HOST_UNREACHABLE": "DeepCanary \xB7 Host Disconnected",
  "notification.title.HOST_SUSPECTED_STALL": "DeepCanary \xB7 Task Stalled",
  "notification.title.TOOL_FAILURE_LOOP": "DeepCanary \xB7 Repeated Failure",
  "notification.title.TOOL_SPIN_LOOP": "DeepCanary \xB7 Possible Loop",
  "notification.title.COMPACTION_CHURN": "DeepCanary \xB7 Frequent Compaction",
  "notification.title.NO_MEANINGFUL_PROGRESS": "DeepCanary \xB7 No Progress",
  "notification.title.SUBAGENT_PRESSURE": "DeepCanary \xB7 High Subagent Load",
  "notification.title.CONTEXT_PRESSURE": "DeepCanary \xB7 Context Near Limit",
  "notification.title.TASK_FAILED": "DeepCanary \xB7 Task Failed",
  "notification.title.TASK_ABORTED": "DeepCanary \xB7 Task Stopped",
  "notification.title.COMPLETION_SUSPICIOUS": "DeepCanary \xB7 Review Result",
  "contextMenu.openInbox": "View in DeepCanary",
  "settings.title": "DeepCanary",
  "settings.subtitle": "Configure session alerts, quiet hours, and away-from-desk notifications.",
  "settings.presetsTitle": "Alert Mode",
  "settings.presetFocus": "Focus",
  "settings.presetFocusDesc": "Approvals and questions only",
  "settings.presetBalanced": "Balanced",
  "settings.presetBalancedDesc": "Approvals, questions, and failures",
  "settings.presetWatch": "Unattended",
  "settings.presetWatchDesc": "Faster stall checks with away push",
  "settings.localGroup": "Local Alerts",
  "settings.notificationLevel": "Alert scope",
  "settings.levelC3": "Only items needing my input",
  "settings.levelC2": "Input needed and issues (Recommended)",
  "settings.levelC1": "All, including task completions",
  "settings.maxInterruptsPerHour": "Max issue alerts per hour",
  "settings.maxInterruptsHint": "Extra alerts are collected quietly",
  "settings.longRunThreshold": "Stall check (minutes)",
  "settings.longRunHint": "Alert after no progress for this long",
  "settings.openOnCritical": "Auto-open panel when input is needed",
  "settings.openOnCriticalHint": "Switch to DeepCanary on new approvals or questions",
  "settings.soundEnabled": "Alert chime",
  "settings.soundEnabledHint": "Play a soft chime on alerts; muted during quiet hours",
  "settings.tabTitleBadge": "Show pending count in window title",
  "settings.milestoneCompletion": "Long-task completion alert (minutes)",
  "settings.milestoneCompletionHint": "Notify when a run longer than this finishes; 0 disables",
  "settings.quietGroup": "Quiet Hours",
  "settings.quietEnabled": "Enable quiet hours",
  "settings.quietEnabledHint": "Pauses routine issue alerts while keeping approvals and questions active",
  "settings.quietStart": "Start time",
  "settings.quietEnd": "End time",
  "settings.quietTimeZone": "Time zone",
  "settings.quietTimeZoneHint": "Leave blank to use system time zone",
  "settings.webhookGroup": "Away-from-Desk Push",
  "settings.webhookDesc": "Forward alerts via webhook when away. Sends status and wait time only\u2014never chat text or secrets.",
  "settings.webhookEnabled": "Enable webhook push",
  "settings.webhookConfiguredHint": "Endpoint saved; enable to resume forwarding",
  "settings.webhookFormat": "Channel",
  "settings.webhookFormatGeneric": "Generic JSON",
  "settings.webhookFormatFeishu": "Feishu / Lark",
  "settings.webhookFormatDingtalk": "DingTalk",
  "settings.webhookFormatWecom": "WeCom",
  "settings.webhookFormatBark": "Bark",
  "settings.webhookFormatNtfy": "ntfy",
  "settings.webhookFormatSlack": "Slack",
  "settings.webhookFormatDiscord": "Discord",
  "settings.webhookFormatTelegram": "Telegram",
  "settings.webhookFormatPushover": "Pushover",
  "settings.webhookUrl": "Webhook URL",
  "settings.webhookUrlHint": "Must use https://",
  "settings.webhookSecret": "Signing secret (optional)",
  "settings.webhookSecretHint": "Used for HMAC-SHA256 verification",
  "settings.webhookDelay": "Delay before push (minutes)",
  "settings.webhookDelayHint": "Wait before forwarding unhandled alerts; 0 sends immediately",
  "settings.webhookSecondDelay": "Follow-up interval (minutes)",
  "settings.webhookSecondDelayHint": "Up to 2 reminders if still unhandled; 0 disables",
  "settings.webhookIncludeWorkspace": "Include workspace alias",
  "settings.webhookIncludeWorkspaceHint": "Only sends your custom alias, never local folder paths",
  "settings.webhookLevels": "Push scope",
  "settings.webhookLevelsC3": "Input needed only",
  "settings.webhookLevelsC2": "Input needed and issues",
  "settings.webhookTest": "Send Test Message",
  "settings.webhookTesting": "Sending\u2026",
  "settings.webhookTestOk": "Test message delivered",
  "settings.webhookTestFail": "Failed: {error}",
  "settings.advancedGroup": "Advanced",
  "settings.dedupeWindow": "Duplicate suppression (minutes)",
  "settings.bundleWindow": "Alert grouping (seconds)",
  "settings.subagentPressure": "Subagent alert threshold",
  "settings.subagentRelaxed": "Relaxed",
  "settings.subagentStandard": "Standard",
  "settings.subagentStrict": "Strict",
  "settings.maxInboxItems": "History limit",
  "settings.save": "Save Changes",
  "settings.saving": "Saving\u2026",
  "settings.saved": "Saved",
  "settings.discard": "Discard",
  "settings.reset": "Reset Defaults",
  "settings.conflict": "Settings changed in another window. Your edits are preserved; review and save or discard.",
  "settings.transportError": "Could not save settings. Check that the local host is running.",
  "settings.readOnly": "Settings are currently read-only."
};

// src/client/store/canary-controller.ts
function shortWorkspaceLabel(cwd) {
  if (!cwd) return;
  let parts = cwd.replace(/\\/g, "/").replace(/\/+$/, "").split("/").filter(Boolean);
  return parts[parts.length - 1];
}
async function sha256Hex16(value) {
  if (typeof crypto < "u" && crypto.subtle) {
    let digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
  }
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1)
    h ^= value.charCodeAt(i), h = Math.imul(h, 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").repeat(2);
}
function randomId() {
  return typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `dc-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}
var MAX_SSE_BUFFER_CHARS = 65536, SSE_FIRST_FRAME_TIMEOUT_MS = 4e3, SSE_READ_STALL_TIMEOUT_MS = 8e3, STATE_FETCH_TIMEOUT_MS = 8e3, MAX_TRACKED_KEYS = 512;
function addBounded(set, value) {
  if (!set.has(value)) {
    if (set.size >= MAX_TRACKED_KEYS) {
      let oldest = set.values().next().value;
      oldest !== void 0 && set.delete(oldest);
    }
    set.add(value);
  }
}
function parseRetryAfterMs(headerValue) {
  if (!headerValue) return;
  let seconds = Number(headerValue.trim());
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(3e4, Math.round(seconds * 1e3));
  let dateMs = Date.parse(headerValue);
  if (Number.isFinite(dateMs)) return Math.max(0, Math.min(3e4, dateMs - Date.now()));
}
var CanaryController = class {
  constructor(ctx) {
    this.ctx = ctx;
    this.tabPresence = new TabPresenceCoordinator(this.clientInstance);
    let initialLocale = this.detectLocale();
    this.state = {
      snapshot: void 0,
      loading: !0,
      error: void 0,
      sseConnected: !1,
      drawerOpen: !1,
      activeTab: "pending",
      levelFilter: "all",
      workspaceFilter: "all",
      search: "",
      selectedId: void 0,
      capabilities: detectBrowserCapabilities(),
      locale: initialLocale,
      sessionMeta: this.readSessionMeta()
    };
  }
  state;
  listeners = /* @__PURE__ */ new Set();
  clientInstance = randomId();
  attemptedNotifications = /* @__PURE__ */ new Set();
  inFlightClaims = /* @__PURE__ */ new Set();
  playedAlertSounds = /* @__PURE__ */ new Set();
  playedMilestoneSounds = /* @__PURE__ */ new Set();
  activeNotifications = /* @__PURE__ */ new Map();
  tabTitleBadge = new TabTitleBadge();
  tabPresence;
  presenceTimer;
  etag;
  pollTimer;
  sseAbort;
  sseReconnectTimer;
  sseBackoffMs = 1500;
  sseEpoch = 0;
  sseStreamActive = !1;
  refreshAbort;
  refreshEpoch = 0;
  fetchInFlight = !1;
  refreshQueued = !1;
  refreshQueuedForce = !1;
  disposed = !1;
  cleanups = [];
  uiSessionRef;
  start() {
    this.syncSessionCatalog();
    let unsubSessions = this.ctx.sessions?.list?.subscribe?.(() => {
      this.syncSessionCatalog();
    });
    typeof unsubSessions == "function" && this.cleanups.push(unsubSessions);
    let unsubLocale = this.ctx.locale?.current?.subscribe?.(() => {
      let next = this.detectLocale();
      next !== this.state.locale && this.patchState({ locale: next });
    });
    typeof unsubLocale == "function" && this.cleanups.push(unsubLocale);
    let unsubReset = this.ctx.on?.("connection/reset", () => {
      this.restartEventStream(), this.refresh(!0);
    });
    if (typeof unsubReset == "function" && this.cleanups.push(unsubReset), typeof document < "u") {
      let onVisibility = () => {
        this.patchState({ capabilities: detectBrowserCapabilities() }), this.publishTabPresence(), document.visibilityState === "visible" && (this.refresh(!1), (this.sseReconnectTimer !== void 0 || !this.sseStreamActive) && this.restartEventStream());
      };
      document.addEventListener("visibilitychange", onVisibility), this.cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));
    }
    if (typeof window < "u") {
      let onFocusChange = () => {
        this.publishTabPresence();
      }, onResumeSignal = () => {
        this.disposed || (this.refresh(!0), this.sseStreamActive || this.restartEventStream());
      };
      window.addEventListener("focus", onFocusChange), window.addEventListener("blur", onFocusChange), window.addEventListener("online", onResumeSignal), window.addEventListener("pageshow", onResumeSignal), this.cleanups.push(() => {
        window.removeEventListener("focus", onFocusChange), window.removeEventListener("blur", onFocusChange), window.removeEventListener("online", onResumeSignal), window.removeEventListener("pageshow", onResumeSignal);
      }), this.publishTabPresence(), this.presenceTimer = setInterval(() => {
        typeof document < "u" && document.visibilityState === "visible" && document.hasFocus?.() && this.publishTabPresence();
      }, 2500);
    }
    this.refresh(!0), this.connectEventStream(), this.scheduleFallbackPoll();
  }
  dispose() {
    this.disposed = !0, this.sseEpoch += 1, this.refreshEpoch += 1, this.sseStreamActive = !1, this.pollTimer !== void 0 && (clearTimeout(this.pollTimer), this.pollTimer = void 0), this.sseReconnectTimer !== void 0 && (clearTimeout(this.sseReconnectTimer), this.sseReconnectTimer = void 0), this.presenceTimer !== void 0 && (clearInterval(this.presenceTimer), this.presenceTimer = void 0), this.sseAbort?.abort(), this.refreshAbort?.abort(), this.tabPresence.dispose(), this.tabTitleBadge.restore();
    for (let cleanup of this.cleanups.splice(0))
      try {
        cleanup();
      } catch {
      }
    for (let entry of this.activeNotifications.values())
      try {
        entry.notification.close();
      } catch {
      }
    this.activeNotifications.clear();
  }
  subscribe = (listener) => (this.listeners.add(listener), () => {
    this.listeners.delete(listener);
  });
  getSnapshot = () => this.state;
  t(key, params) {
    let template = (this.state.locale === "zh" ? zh : en)[key] ?? en[key] ?? key;
    return formatMessageText(template, params);
  }
  formatReason(item) {
    let template = (this.state.locale === "zh" ? zh : en)[item.messageKey];
    return template !== void 0 ? formatMessageText(template, item.messageParams) : item.why.replace(/[。.]$/, "");
  }
  formatSuggestion(item) {
    let dict = this.state.locale === "zh" ? zh : en;
    return item.suggestionKey && dict[item.suggestionKey] ? dict[item.suggestionKey] : item.suggestedAction;
  }
  settingsNamespace() {
    return this.state.snapshot?.settingsNamespace ?? DEFAULT_SETTINGS_NAMESPACE;
  }
  setDrawerOpen(open) {
    this.state.drawerOpen !== open && (this.patchState({ drawerOpen: open }), open && this.refresh(!1));
  }
  toggleDrawer() {
    this.setDrawerOpen(!this.state.drawerOpen);
  }
  openMainPanel(selectId) {
    this.patchState({
      drawerOpen: !1,
      ...selectId === void 0 ? {} : { selectedId: selectId }
    }), this.ctx.layout?.selectPanel?.("deepcanary");
  }
  closeMainPanel() {
    this.patchState({ drawerOpen: !1 });
    try {
      this.ctx.layout?.selectPanel?.(null);
    } catch {
    }
  }
  attachUiSession(uiSession) {
    this.uiSessionRef = uiSession;
  }
  openSettings() {
    if (this.patchState({ drawerOpen: !1 }), typeof document < "u") {
      let selectDeepCanarySection = () => {
        setTimeout(() => {
          let dialog = document.querySelector('[role="dialog"]');
          if (!dialog) return;
          let buttons = dialog.querySelectorAll("button");
          for (let btn of buttons)
            if (btn.textContent?.trim() === "DeepCanary") {
              btn.click();
              return;
            }
        }, 60);
      }, trigger = document.querySelector('[data-settings-trigger], [aria-label="Settings"], [aria-label="\u8BBE\u7F6E"]');
      if (trigger) {
        trigger.click(), selectDeepCanarySection();
        return;
      }
      let isMac = typeof navigator < "u" && /mac/i.test(navigator.platform ?? ""), isDesktop = typeof location < "u" && location.protocol === "dsh-app:";
      window.dispatchEvent(new KeyboardEvent("keydown", {
        key: ",",
        code: "Comma",
        ctrlKey: !isMac,
        metaKey: isMac,
        altKey: !isDesktop,
        bubbles: !0,
        cancelable: !0
      })), selectDeepCanarySection();
    }
  }
  setTab(tab) {
    this.patchState({ activeTab: tab, selectedId: void 0 });
  }
  setLevelFilter(levelFilter) {
    this.patchState({ levelFilter });
  }
  setWorkspaceFilter(workspaceFilter) {
    this.patchState({ workspaceFilter });
  }
  setSearch(search) {
    this.patchState({ search });
  }
  selectItem(id) {
    if (this.patchState({ selectedId: id }), id !== void 0) {
      let found = this.findItem(id);
      found && found.status === "open" && this.performAction(id, "seen");
    }
  }
  canOpenItem(item) {
    return item.sessionId ? item.targetAvailable !== !1 ? !0 : hasCatalogSession(this.ctx, item.sessionId) : !1;
  }
  openSession(sessionId) {
    return openAttentionSession(this.ctx, sessionId);
  }
  openItemInDsh(item) {
    if (item.status === "open" && this.performAction(item.id, "seen"), item.sessionId === void 0) return !1;
    let ok = openAttentionSession(this.ctx, item.sessionId);
    if (ok) {
      this.patchState({ drawerOpen: !1 });
      try {
        this.ctx.layout?.selectPanel?.(null);
      } catch {
      }
    }
    return ok;
  }
  async requestNotificationPermission() {
    if (!(typeof window > "u" || !("Notification" in window)))
      try {
        await window.Notification.requestPermission();
      } finally {
        this.patchState({ capabilities: detectBrowserCapabilities() });
      }
  }
  async refresh(force = !1) {
    if (this.disposed) return;
    if (this.fetchInFlight) {
      this.refreshQueued = !0, force && (this.refreshQueuedForce = !0);
      return;
    }
    this.fetchInFlight = !0;
    let epoch = ++this.refreshEpoch, abort = new AbortController();
    this.refreshAbort = abort;
    let timeout = setTimeout(() => abort.abort(), STATE_FETCH_TIMEOUT_MS);
    try {
      let headers = { accept: "application/json" };
      !force && this.etag && (headers["if-none-match"] = this.etag);
      let response = await fetch(`${API_BASE_PATH}/state`, {
        method: "GET",
        credentials: "same-origin",
        headers,
        signal: abort.signal
      });
      if (this.disposed || epoch !== this.refreshEpoch) return;
      if (response.status === 304) {
        this.patchState({ loading: !1, error: void 0 });
        return;
      }
      if (!response.ok) {
        this.patchState({ loading: !1, error: `HTTP ${response.status}` });
        return;
      }
      let nextEtag = response.headers.get("etag") ?? void 0, snapshot = await response.json();
      if (this.disposed || epoch !== this.refreshEpoch) return;
      this.etag = nextEtag;
      let selectedStillExists = this.state.selectedId !== void 0 && this.allItemsOf(snapshot).some((item) => item.id === this.state.selectedId);
      this.patchState({
        snapshot,
        loading: !1,
        error: void 0,
        capabilities: detectBrowserCapabilities(),
        ...selectedStillExists ? {} : { selectedId: snapshot.inbox[0]?.id }
      }), this.reconcileActiveNotifications(snapshot);
      let urgentCount = snapshot.inbox.filter((item) => (item.level === "C3" || item.level === "C2") && (item.status === "open" || item.status === "seen")).length;
      this.tabTitleBadge.update(urgentCount, snapshot.settings.tabTitleBadge !== !1), this.maybePlayMilestoneSound(snapshot), this.dispatchNotifications(snapshot);
    } catch {
      !this.disposed && epoch === this.refreshEpoch && this.patchState({ loading: !1, error: "network-error" });
    } finally {
      if (clearTimeout(timeout), this.refreshAbort === abort && (this.refreshAbort = void 0), this.fetchInFlight = !1, !this.disposed && this.refreshQueued) {
        let queuedForce = this.refreshQueuedForce;
        this.refreshQueued = !1, this.refreshQueuedForce = !1, this.refresh(queuedForce);
      }
    }
  }
  async performAction(id, action, extra = {}, retried = !1) {
    let revision = this.state.snapshot?.revision, item = id ? this.findItem(id) : void 0, body = {
      schemaVersion: 4,
      requestId: randomId(),
      id,
      action,
      ...revision === void 0 ? {} : { expectedRevision: revision },
      ...item?.task?.executionGeneration && action !== "clear-activity" ? { executionGeneration: item.task.executionGeneration } : {},
      ...extra
    };
    try {
      let response = await fetch(`${API_BASE_PATH}/action`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(body)
      });
      if (response.status === 409) {
        if (await this.refresh(!0), !retried && id && action !== "seen") {
          let fresh = this.findItem(id), sameExecution = fresh !== void 0 && fresh.task?.executionGeneration === item?.task?.executionGeneration, stillApplicable = fresh !== void 0 && ((action === "acknowledge" || action === "snooze" || action === "mute" || action === "unmute") && (fresh.status === "open" || fresh.status === "seen") || action === "unsnooze" && fresh.status === "snoozed");
          if (sameExecution && stillApplicable)
            return this.performAction(id, action, extra, !0);
        }
        return !1;
      }
      return response.ok ? (await this.refresh(!0), !0) : !1;
    } catch {
      return !1;
    }
  }
  async testWebhook(override = {}) {
    try {
      let data = await (await fetch(`${API_BASE_PATH}/webhook/test`, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(override)
      })).json();
      return this.refresh(!0), data;
    } catch {
      return { ok: !1, error: "network-error", testedAt: (/* @__PURE__ */ new Date()).toISOString() };
    }
  }
  highestPendingForSession(sessionId) {
    return (this.state.snapshot?.inbox ?? []).find((item) => item.sessionId === sessionId && (item.level === "C3" || item.level === "C2"));
  }
  findItem(id) {
    return this.allItemsOf(this.state.snapshot).find((item) => item.id === id);
  }
  allItemsOf(snapshot) {
    return snapshot ? [...snapshot.inbox, ...snapshot.scheduled ?? [], ...snapshot.activity ?? []] : [];
  }
  connectEventStream() {
    if (this.disposed || typeof fetch != "function" || typeof ReadableStream > "u") return;
    this.sseReconnectTimer !== void 0 && (clearTimeout(this.sseReconnectTimer), this.sseReconnectTimer = void 0), this.sseAbort?.abort();
    let controller = new AbortController();
    this.sseAbort = controller;
    let epoch = ++this.sseEpoch;
    this.sseStreamActive = !0, (async () => {
      let sawConnected = !1, sawRotate = !1, retryAfterMs, reader, watchdog, resetWatchdog = (ms) => {
        watchdog !== void 0 && clearTimeout(watchdog), watchdog = setTimeout(() => controller.abort(), ms);
      };
      try {
        resetWatchdog(SSE_FIRST_FRAME_TIMEOUT_MS);
        let response = await fetch(`${API_BASE_PATH}/events`, {
          method: "GET",
          credentials: "same-origin",
          headers: { accept: "text/event-stream" },
          signal: controller.signal
        });
        if (response.status === 503)
          throw retryAfterMs = parseRetryAfterMs(response.headers.get("retry-after")), new Error("SSE HTTP 503");
        let contentType = response.headers.get("content-type")?.toLowerCase() ?? "";
        if (!response.ok || !response.body || !contentType.includes("text/event-stream"))
          throw new Error(`SSE HTTP ${response.status}`);
        reader = response.body.getReader();
        let decoder = new TextDecoder(), buffer = "";
        for (; ; ) {
          resetWatchdog(sawConnected ? SSE_READ_STALL_TIMEOUT_MS : SSE_FIRST_FRAME_TIMEOUT_MS);
          let { done, value } = await reader.read();
          if (done || this.disposed || epoch !== this.sseEpoch) break;
          if (buffer += decoder.decode(value, { stream: !0 }), buffer.length > MAX_SSE_BUFFER_CHARS)
            throw new Error("SSE frame buffer limit exceeded");
          let match = /\r?\n\r?\n/.exec(buffer);
          for (; match !== null; ) {
            let frame = buffer.slice(0, match.index);
            buffer = buffer.slice(match.index + match[0].length);
            let kind = this.handleSseFrame(frame);
            kind === "connected" ? (sawConnected = !0, this.sseBackoffMs = 1500, this.state.sseConnected || (this.patchState({ sseConnected: !0 }), this.rescheduleFallbackPoll())) : kind === "rotate" && (sawRotate = !0), match = /\r?\n\r?\n/.exec(buffer);
          }
        }
      } catch {
      } finally {
        if (watchdog !== void 0 && clearTimeout(watchdog), reader !== void 0) {
          try {
            await reader.cancel();
          } catch {
          }
          try {
            reader.releaseLock();
          } catch {
          }
        }
        if (epoch === this.sseEpoch && (this.sseStreamActive = !1), !this.disposed && epoch === this.sseEpoch && this.sseAbort === controller)
          if (sawConnected && sawRotate) {
            let nextDelay = typeof document < "u" && document.visibilityState === "hidden" ? 2e3 : 150;
            this.sseReconnectTimer = setTimeout(() => {
              this.sseReconnectTimer = void 0, this.connectEventStream();
            }, nextDelay);
          } else {
            this.state.sseConnected && (this.patchState({ sseConnected: !1 }), this.rescheduleFallbackPoll());
            let jitter = 0.75 + Math.random() * 0.5, delay = retryAfterMs ?? Math.round(this.sseBackoffMs * jitter);
            this.sseBackoffMs = Math.min(3e4, this.sseBackoffMs * 2), this.sseReconnectTimer = setTimeout(() => {
              this.sseReconnectTimer = void 0, this.connectEventStream();
            }, delay);
          }
      }
    })();
  }
  restartEventStream() {
    this.sseReconnectTimer !== void 0 && (clearTimeout(this.sseReconnectTimer), this.sseReconnectTimer = void 0), this.sseBackoffMs = 1500, this.connectEventStream();
  }
  handleSseFrame(frame) {
    let lines = frame.split(/\r?\n/), eventName = "message", data = "";
    for (let line of lines)
      line.startsWith(":") || (line.startsWith("event:") ? eventName = line.slice(6).trim() : line.startsWith("data:") && (data += line.slice(5).trim()));
    if (!data) return "ignored";
    try {
      let parsed = JSON.parse(data);
      if (eventName === "rotate") return "rotate";
      if ((eventName === "delta" || eventName === "connected") && typeof parsed.revision == "number" && Number.isFinite(parsed.revision)) {
        let currentRev = this.state.snapshot?.revision;
        return currentRev === void 0 || parsed.revision < currentRev ? (this.etag = void 0, this.refresh(!0)) : parsed.revision !== currentRev && this.refresh(!1), eventName;
      }
    } catch {
    }
    return "ignored";
  }
  rescheduleFallbackPoll() {
    this.pollTimer !== void 0 && (clearTimeout(this.pollTimer), this.pollTimer = void 0), this.scheduleFallbackPoll();
  }
  scheduleFallbackPoll() {
    if (this.disposed) return;
    let hidden = typeof document < "u" && document.visibilityState === "hidden", delayMs = this.state.sseConnected ? 6e4 : hidden ? 2e4 : 5e3;
    this.pollTimer = setTimeout(() => {
      this.refresh(!1).finally(() => this.scheduleFallbackPoll());
    }, delayMs);
  }
  reconcileActiveNotifications(snapshot) {
    let activeIds = new Set(
      snapshot.inbox.filter((item) => item.status === "open" || item.status === "seen").map((item) => item.id)
    );
    for (let [key, entry] of this.activeNotifications)
      if (!activeIds.has(entry.itemId)) {
        try {
          entry.notification.close();
        } catch {
        }
        this.activeNotifications.delete(key);
      }
  }
  maybePlayMilestoneSound(snapshot) {
    if (!snapshot.settings.soundEnabled || snapshot.status.delivery.quietHours.active) return;
    let now = Date.now();
    for (let item of snapshot.activity ?? []) {
      if (!item.milestone || item.reasonCode !== "TASK_COMPLETED" || this.playedMilestoneSounds.has(item.id)) continue;
      addBounded(this.playedMilestoneSounds, item.id);
      let occurred = Date.parse(item.occurredAt);
      Number.isFinite(occurred) && now - occurred <= 3e4 && this.tabPresence.claimMilestoneChime(item.id) && playSubtleChime("C1");
    }
  }
  currentMainViewSessionId() {
    let ids = Object.keys(this.state.sessionMeta);
    for (let sid of ids)
      if (this.isMainViewSession(sid)) return sid;
  }
  publishTabPresence() {
    let focused = typeof document < "u" && document.visibilityState === "visible" && typeof document < "u" && typeof document.hasFocus == "function" && document.hasFocus(), activePanelId = this.readActivePanelId(), sessionId = focused && activePanelId === null ? this.currentMainViewSessionId() : void 0;
    this.tabPresence.publish({ focused, activePanelId, sessionId });
  }
  async dispatchNotifications(snapshot) {
    if (typeof window > "u") return;
    let caps = detectBrowserCapabilities(), canPopup = "Notification" in window && window.Notification.permission === "granted" && caps.secureContext, canSound = snapshot.settings.soundEnabled === !0 && !snapshot.status.delivery.quietHours.active;
    if (!canPopup && !canSound) return;
    let claim = async (item) => {
      try {
        let response = await fetch(`${API_BASE_PATH}/action`, {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({
            schemaVersion: 4,
            requestId: randomId(),
            id: item.id,
            action: "notification-claim",
            notificationGeneration: notificationGeneration(item),
            notificationClientInstance: this.clientInstance,
            notificationExpiresAt: new Date(Date.now() + 9e4).toISOString()
          })
        });
        return response.ok ? (await response.json()).result?.outcome ?? "unavailable" : "unavailable";
      } catch {
        return "unavailable";
      }
    }, fg = {
      visibilityState: typeof document < "u" ? document.visibilityState : "hidden",
      hasFocus: typeof document < "u" && typeof document.hasFocus == "function" ? document.hasFocus() : !1,
      activePanelId: this.readActivePanelId(),
      isMainViewSession: (sessionId) => this.isMainViewSession(sessionId),
      getPendingInteraction: (sessionId) => this.readPendingInteraction(sessionId),
      isFocusedInOtherTab: (sessionId) => this.tabPresence.isSessionFocusedElsewhere(sessionId),
      activeC3CountForSession: (sessionId) => snapshot.inbox.filter(
        (candidate) => candidate.sessionId === sessionId && (candidate.reasonCode === "HUMAN_APPROVAL_REQUIRED" || candidate.reasonCode === "HUMAN_QUESTION_PENDING") && (candidate.status === "open" || candidate.status === "seen")
      ).length
    }, eligibleItems = snapshot.inbox.filter((item) => !shouldSuppressLocalPopup(item, fg));
    if (!canPopup) {
      if (canSound)
        for (let item of eligibleItems) {
          if (item.action !== "INTERRUPT" && item.action !== "ESCALATE" || item.notificationEligible === !1 || item.level !== "C3" && item.level !== "C2") continue;
          let key = notificationKey(item);
          this.playedAlertSounds.has(key) || (addBounded(this.playedAlertSounds, key), playSubtleChime(item.level));
        }
      return;
    }
    let guardedClaim = async (item) => {
      let key = notificationKey(item);
      if (this.inFlightClaims.has(key) || this.attemptedNotifications.has(key)) return "already-claimed";
      this.inFlightClaims.add(key);
      try {
        return await claim(item);
      } finally {
        this.inFlightClaims.delete(key);
      }
    };
    for await (let item of claimNotificationBatch(eligibleItems, this.attemptedNotifications, guardedClaim)) {
      if (this.disposed) break;
      let key = notificationKey(item);
      addBounded(this.attemptedNotifications, key);
      let latestItem = this.findItem(item.id);
      if (latestItem !== void 0 && (notificationKey(latestItem) !== key || latestItem.status !== "open" && latestItem.status !== "seen"))
        continue;
      canSound && (item.level === "C3" || item.level === "C2") && !this.playedAlertSounds.has(key) && (addBounded(this.playedAlertSounds, key), playSubtleChime(item.level));
      let attemptId = await sha256Hex16(`${this.clientInstance}:${key}:${Date.now()}`);
      if (this.disposed) break;
      let titleKey = `notification.title.${item.reasonCode}`, title = (this.state.locale === "zh" ? zh : en)[titleKey] ?? `DeepCanary \xB7 ${item.level}`, bodyText = `${item.sessionId ? `#${item.sessionId.slice(0, 8)} \xB7 ` : ""}${this.formatReason(item)}`, tag = `dsh-deepcanary:${key}`, [notificationRef, tagRef, bodyFingerprint] = await Promise.all([
        sha256Hex16(`${key}:notification`),
        sha256Hex16(`${key}:tag`),
        sha256Hex16(bodyText)
      ]), reportStage = (stage) => {
        fetch(`${API_BASE_PATH}/action`, {
          method: "POST",
          credentials: "same-origin",
          headers: { "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({
            schemaVersion: 4,
            requestId: randomId(),
            id: item.id,
            action: "notification-delivery",
            notificationGeneration: notificationGeneration(item),
            notificationStage: stage,
            notificationAttemptId: attemptId,
            notificationRef,
            tagRef,
            titleKey,
            bodyFingerprint,
            observedAt: (/* @__PURE__ */ new Date()).toISOString()
          })
        }).catch(() => {
        });
      };
      try {
        let notif = new window.Notification(title, {
          body: bodyText,
          tag,
          requireInteraction: item.level === "C3"
        });
        this.activeNotifications.set(key, { itemId: item.id, notification: notif }), reportStage("constructed"), notif.onclick = () => {
          reportStage("clicked"), handleNotificationClick(
            notif,
            item.id,
            () => {
              try {
                window.focus();
              } catch {
              }
            },
            (targetId) => {
              this.openMainPanel(targetId);
            },
            item.sessionId ? (sid) => openAttentionSession(this.ctx, sid) : void 0,
            void 0,
            void 0,
            item.sessionId,
            (targetId) => {
              this.patchState({ drawerOpen: !1 });
              try {
                this.ctx.layout?.selectPanel?.(null);
              } catch {
              }
              item.status === "open" && this.performAction(targetId, "seen");
            }
          ), this.activeNotifications.delete(key);
        }, notif.onerror = () => {
          reportStage("error");
        }, notif.onclose = () => {
          this.activeNotifications.delete(key);
        }, item.level === "C3" && snapshot.settings.openOnCritical && this.openMainPanel(item.id);
      } catch {
        reportStage("error");
      }
    }
  }
  readActivePanelId() {
    try {
      let panelInfo = this.ctx.layout?.panelInfo?.getSnapshot?.();
      return panelInfo === void 0 ? void 0 : panelInfo.activePanelId ?? null;
    } catch {
      return;
    }
  }
  isMainViewSession(sessionId) {
    try {
      return (this.ctx.sessions?.retainInfo?.(sessionId)?.getSnapshot?.()?.retainedBy?.mainView ?? 0) > 0;
    } catch {
      return !1;
    }
  }
  readPendingInteraction(sessionId) {
    try {
      let uiSession = this.uiSessionRef ?? (typeof this.ctx.get == "function" ? this.ctx.get("uiSession") : this.ctx.uiSession), fromStatus = uiSession?.sessionStatus?.getSnapshot?.()?.get(sessionId)?.pendingInteraction;
      return fromStatus !== void 0 ? fromStatus : uiSession?.pendingInteractions?.getSnapshot?.()?.get(sessionId);
    } catch {
      return;
    }
  }
  detectLocale() {
    try {
      let current = this.ctx.locale?.current?.getSnapshot?.();
      if (typeof current == "string") return current.toLowerCase().startsWith("zh") ? "zh" : "en";
    } catch {
    }
    return typeof navigator < "u" && navigator.language?.toLowerCase().startsWith("zh") ? "zh" : "en";
  }
  readSessionMeta() {
    let out = {};
    try {
      let snap = this.ctx.sessions?.list?.getSnapshot?.();
      if (!snap?.byId) return out;
      for (let [sid, entry] of Object.entries(snap.byId)) {
        let ws = shortWorkspaceLabel(entry?.cwd ?? entry?.workspacePath);
        out[sid] = {
          ...entry?.title ? { title: entry.title } : {},
          ...ws ? { workspaceLabel: ws } : {}
        };
      }
    } catch {
    }
    return out;
  }
  syncSessionCatalog() {
    let next = this.readSessionMeta();
    this.patchState({ sessionMeta: next });
  }
  patchState(partial) {
    this.state = { ...this.state, ...partial };
    for (let listener of this.listeners) listener();
  }
};

// src/client/components/InboxWorkspace.tsx
var import_react4 = __toESM(require("react"), 1);

// src/client/components/TaskList.tsx
var import_react2 = __toESM(require("react"), 1);

// src/client/components/Icons.tsx
var import_react = __toESM(require("react"), 1);
function CanaryMarkIcon({ size = 16, className }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 20 20", fill: "none", className, "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement(
    "path",
    {
      d: "M10 2.5C6.5 2.5 4 5.2 4 8.7v3.1L2.6 14a.8.8 0 0 0 .68 1.25h13.44a.8.8 0 0 0 .68-1.25L16 11.8V8.7c0-3.5-2.5-6.2-6-6.2Z",
      stroke: "currentColor",
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }
  ), /* @__PURE__ */ import_react.default.createElement("path", { d: "M8.2 15.6a1.8 1.8 0 0 0 3.6 0", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "15.2", cy: "4.8", r: "2.1", fill: "currentColor" }));
}
function SearchIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "7", cy: "7", r: "4.8", stroke: "currentColor", strokeWidth: "1.5" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "m10.8 10.8 3.2 3.2", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }));
}
function CheckIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m3.2 8.4 3.1 3.1 6.5-6.8", stroke: "currentColor", strokeWidth: "1.6", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function ClockIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "8", cy: "8", r: "5.8", stroke: "currentColor", strokeWidth: "1.4" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 4.8V8l2.2 1.4", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function BellOffIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M2.5 2.5 13.5 13.5", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M5.2 5.4A3.8 3.8 0 0 1 12 7.5v2.2l1 1.3H5.5", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function BellIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 2.4A3.6 3.6 0 0 0 4.4 6v2.8L3.2 10.6h9.6l-1.2-1.8V6A3.6 3.6 0 0 0 8 2.4Z", stroke: "currentColor", strokeWidth: "1.4", strokeLinejoin: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.6 12.2a1.4 1.4 0 0 0 2.8 0", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }));
}
function BlockingMarkIcon({ size = 12, className }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 14 14", fill: "none", className, "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 1.2 12.8 7 7 12.8 1.2 7 7 1.2Z", fill: "currentColor" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 4.2v3.1", stroke: "#ffffff", strokeWidth: "1.4", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "7", cy: "9.6", r: "0.8", fill: "#ffffff" }));
}
function AttentionMarkIcon({ size = 12, className }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 14 14", fill: "none", className, "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 1.8 12.5 11.4H1.5L7 1.8Z", stroke: "currentColor", strokeWidth: "1.4", strokeLinejoin: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M7 5.2v2.7", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("circle", { cx: "7", cy: "9.7", r: "0.7", fill: "currentColor" }));
}
function ExternalIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.5 3.5H3.8a1.3 1.3 0 0 0-1.3 1.3v7.4a1.3 1.3 0 0 0 1.3 1.3h7.4a1.3 1.3 0 0 0 1.3-1.3V9.5", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M9.5 2.5h4v4M13.3 2.7 7.6 8.4", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function RefreshIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M13 8a5 5 0 1 1-1.3-3.4M13 2.8v2.6h-2.6", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function CloseIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "m4 4 8 8M12 4l-8 8", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round" }));
}
function ExpandPanelIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("rect", { x: "2.2", y: "2.8", width: "11.6", height: "10.4", rx: "1.8", stroke: "currentColor", strokeWidth: "1.4" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M6.2 3v10", stroke: "currentColor", strokeWidth: "1.4" }));
}
function SettingsIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "8", cy: "8", r: "2.2", stroke: "currentColor", strokeWidth: "1.4" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M8 2.2v1.6M8 12.2v1.6M2.2 8h1.6M12.2 8h1.6M3.9 3.9l1.1 1.1M11 11l1.1 1.1M12.1 3.9 11 5M5 11l-1.1 1.1", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }));
}
function ChevronLeftIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M10 3.5 5.5 8 10 12.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function ChevronRightIcon({ size = 14, className }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", className, "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("path", { d: "M6 3.5 10.5 8 6 12.5", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function KeyboardIcon({ size = 14 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("rect", { x: "1.8", y: "3.5", width: "12.4", height: "9", rx: "1.8", stroke: "currentColor", strokeWidth: "1.4" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "M4.5 6.5h1M7.5 6.5h1M10.5 6.5h1M5.2 9.5h5.6", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }));
}
function CheckCircleIcon({ size = 20 }) {
  return /* @__PURE__ */ import_react.default.createElement("svg", { width: size, height: size, viewBox: "0 0 20 20", fill: "none", "aria-hidden": "true" }, /* @__PURE__ */ import_react.default.createElement("circle", { cx: "10", cy: "10", r: "7.5", stroke: "currentColor", strokeWidth: "1.4" }), /* @__PURE__ */ import_react.default.createElement("path", { d: "m6.8 10.2 2.2 2.2 4.3-4.6", stroke: "currentColor", strokeWidth: "1.5", strokeLinecap: "round", strokeLinejoin: "round" }));
}

// src/client/components/TaskList.tsx
function formatRelativeTime(iso, controller, waitingMode = !1) {
  let ts = Date.parse(iso);
  if (!Number.isFinite(ts)) return "";
  let diffMin = Math.max(0, Math.floor((Date.now() - ts) / 6e4));
  if (diffMin < 1) return controller.t("time.justNow");
  if (diffMin < 60) return controller.t(waitingMode ? "time.waitingMinutes" : "time.minutesAgo", { n: diffMin });
  let diffHours = Math.floor(diffMin / 60);
  return diffHours < 24 ? controller.t(waitingMode ? "time.waitingHours" : "time.hoursAgo", { n: diffHours }) : controller.t("time.daysAgo", { n: Math.floor(diffHours / 24) });
}
function sourceLabel(item, controller) {
  let kind = item.task?.kind ?? "session";
  return kind === "subagent" ? controller.t("source.subagent") : kind === "fork" ? controller.t("source.fork") : kind === "job" ? controller.t("source.job") : kind === "automation" ? controller.t("source.automation") : controller.t("source.session");
}
function buildEntries(items, sessionMeta) {
  let counts = /* @__PURE__ */ new Map();
  for (let item of items)
    item.sessionId && counts.set(item.sessionId, (counts.get(item.sessionId) ?? 0) + 1);
  let entries = [], groupedIndex = /* @__PURE__ */ new Map();
  for (let item of items) {
    let sid = item.sessionId;
    if (!(sid !== void 0 && (counts.get(sid) ?? 0) >= 2) || sid === void 0) {
      entries.push({ kind: "single", groupKey: item.id, groupLabel: "", items: [item] });
      continue;
    }
    let group = groupedIndex.get(sid);
    if (group === void 0) {
      let meta = sessionMeta[sid], label = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(" \xB7 ") || sid.slice(0, 10);
      group = { kind: "group", groupKey: sid, groupLabel: label, items: [] }, groupedIndex.set(sid, group), entries.push(group);
    }
    group.items.push(item);
  }
  return entries;
}
function TaskList({ items, selectedId, sessionMeta, controller, onSelect, isScheduledTab = !1 }) {
  let entries = buildEntries(items, sessionMeta), renderRow = (item, grouped) => {
    let selected = item.id === selectedId, meta = item.sessionId ? sessionMeta[item.sessionId] : void 0, contextLabel = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(" \xB7 ") || (item.sessionId ? item.sessionId.slice(0, 12) : "DSH Host"), waiting = item.level === "C3" && (item.status === "open" || item.status === "seen"), timeText = isScheduledTab && item.snoozedUntil ? controller.t("time.snoozedUntil", { time: new Date(item.snoozedUntil).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }) : formatRelativeTime(item.lastReminderAt ?? item.occurredAt, controller, waiting);
    return /* @__PURE__ */ import_react2.default.createElement(
      "div",
      {
        key: item.id,
        role: "option",
        tabIndex: 0,
        "aria-selected": selected,
        "data-deepcanary-item": item.id,
        className: `dc-row${grouped ? " is-grouped" : ""}`,
        onClick: () => onSelect(item.id),
        onKeyDown: (event) => {
          (event.key === "Enter" || event.key === " ") && (event.preventDefault(), onSelect(item.id));
        }
      },
      /* @__PURE__ */ import_react2.default.createElement("span", { className: `dc-dot is-${item.level}`, "aria-hidden": "true" }),
      /* @__PURE__ */ import_react2.default.createElement("div", { className: "dc-row-main" }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "dc-row-top" }, /* @__PURE__ */ import_react2.default.createElement("span", { className: "dc-row-title" }, controller.formatReason(item)), /* @__PURE__ */ import_react2.default.createElement("span", { className: `dc-row-time${waiting ? " is-urgent" : ""}`, title: new Date(item.occurredAt).toLocaleString() }, timeText)), /* @__PURE__ */ import_react2.default.createElement("div", { className: "dc-row-sub" }, !grouped && /* @__PURE__ */ import_react2.default.createElement("span", { className: "dc-row-session" }, contextLabel), /* @__PURE__ */ import_react2.default.createElement("span", { className: "dc-source-tag" }, sourceLabel(item, controller)), item.bundleCount > 1 && /* @__PURE__ */ import_react2.default.createElement("span", { className: "dc-source-tag" }, "\xD7", item.bundleCount))),
      (item.status === "open" || item.status === "seen") && /* @__PURE__ */ import_react2.default.createElement("div", { className: "dc-row-quick", onClick: (e) => e.stopPropagation() }, /* @__PURE__ */ import_react2.default.createElement(
        "button",
        {
          type: "button",
          className: "dc-icon-btn",
          title: controller.t("action.acknowledge"),
          "aria-label": controller.t("action.acknowledge"),
          onClick: () => {
            controller.performAction(item.id, "acknowledge");
          }
        },
        /* @__PURE__ */ import_react2.default.createElement(CheckIcon, { size: 13 })
      ), /* @__PURE__ */ import_react2.default.createElement(
        "button",
        {
          type: "button",
          className: "dc-icon-btn",
          title: `${controller.t("action.snooze")} 15m`,
          "aria-label": `${controller.t("action.snooze")} 15m`,
          onClick: () => {
            controller.performAction(item.id, "snooze", { minutes: 15 });
          }
        },
        /* @__PURE__ */ import_react2.default.createElement(ClockIcon, { size: 13 })
      ))
    );
  };
  return /* @__PURE__ */ import_react2.default.createElement("div", { role: "listbox", "aria-label": controller.t("brand.name") }, entries.map((entry) => entry.kind === "single" ? renderRow(entry.items[0], !1) : /* @__PURE__ */ import_react2.default.createElement("div", { key: entry.groupKey }, /* @__PURE__ */ import_react2.default.createElement("div", { className: "dc-group-header" }, /* @__PURE__ */ import_react2.default.createElement("span", null, entry.groupLabel), /* @__PURE__ */ import_react2.default.createElement("span", null, entry.items.length)), entry.items.map((item) => renderRow(item, !0)))));
}

// src/client/components/TaskDetail.tsx
var import_react3 = __toESM(require("react"), 1);
function primaryActionLabel(item, controller) {
  switch (item.reasonCode) {
    case "HUMAN_APPROVAL_REQUIRED":
      return controller.t("action.handleApproval");
    case "HUMAN_QUESTION_PENDING":
      return controller.t("action.answerQuestion");
    case "TASK_FAILED":
    case "TOOL_FAILURE_LOOP":
    case "TOOL_SPIN_LOOP":
    case "COMPACTION_CHURN":
    case "TASK_ABORTED":
    case "HOST_SUSPECTED_STALL":
    case "NO_MEANINGFUL_PROGRESS":
      return controller.t("action.inspectFailure");
    case "TASK_COMPLETED":
    case "COMPLETION_SUSPICIOUS":
      return controller.t("action.viewResult");
    default:
      return controller.t("action.openSession");
  }
}
function minutesUntilTomorrowMorning() {
  let now = /* @__PURE__ */ new Date(), target = new Date(now);
  return target.setDate(target.getDate() + 1), target.setHours(9, 0, 0, 0), Math.max(30, Math.min(24 * 60, Math.round((target.getTime() - now.getTime()) / 6e4)));
}
function TaskDetail({
  item,
  sessionMeta,
  controller,
  showBack = !1,
  onBack,
  snoozeMenuOpen,
  setSnoozeMenuOpen
}) {
  let [navNote, setNavNote] = (0, import_react3.useState)(void 0), snoozeWrapRef = (0, import_react3.useRef)(null);
  if ((0, import_react3.useEffect)(() => {
    if (!snoozeMenuOpen || typeof document > "u") return;
    let onPointerDown = (event) => {
      let target = event.target;
      target && !snoozeWrapRef.current?.contains(target) && setSnoozeMenuOpen(!1);
    };
    return document.addEventListener("pointerdown", onPointerDown, !0), () => document.removeEventListener("pointerdown", onPointerDown, !0);
  }, [snoozeMenuOpen, setSnoozeMenuOpen]), !item)
    return /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-empty" }, /* @__PURE__ */ import_react3.default.createElement("h3", null, controller.t("detail.emptyTitle")), /* @__PURE__ */ import_react3.default.createElement("p", null, controller.t("detail.emptyBody")));
  let meta = item.sessionId ? sessionMeta[item.sessionId] : void 0, wsDisplay = item.workspaceLabel ?? meta?.workspaceLabel, sourceKey = `source.${item.task?.kind ?? "session"}`, stateKey = `state.${item.status}`, suggestion = controller.formatSuggestion(item), toolInfo = typeof item.messageParams?.toolName == "string" ? `${item.messageParams.toolName}${typeof item.messageParams?.failureCount == "number" ? ` \xB7 \xD7${item.messageParams.failureCount}` : ""}` : item.bundleCount > 1 ? controller.t("detail.bundleCount", { n: item.bundleCount }) : controller.t("detail.noToolDetail"), isPending = item.status === "open" || item.status === "seen", isSnoozed = item.status === "snoozed", isMuted = item.mutedUntil !== void 0 && Date.parse(item.mutedUntil) > Date.now(), canOpen = controller.canOpenItem(item), handleOpen = () => {
    setNavNote(void 0), controller.openItemInDsh(item) || setNavNote(controller.t("action.targetUnavailable"));
  }, handleSnooze = (minutes) => {
    setSnoozeMenuOpen(!1), controller.performAction(item.id, "snooze", { minutes });
  };
  return /* @__PURE__ */ import_react3.default.createElement("div", null, showBack && onBack && /* @__PURE__ */ import_react3.default.createElement("div", { style: { marginBottom: 10 } }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "dc-btn is-ghost is-sm", onClick: onBack }, /* @__PURE__ */ import_react3.default.createElement(ChevronLeftIcon, { size: 14 }), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("tabs.pending")))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-detail-head" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: `dc-level-badge is-${item.level}` }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t(`level.${item.level}`))), /* @__PURE__ */ import_react3.default.createElement("span", { className: "dc-row-time", title: new Date(item.firstOccurredAt ?? item.occurredAt).toLocaleString() }, formatRelativeTime(isPending ? item.firstOccurredAt ?? item.occurredAt : item.lastReminderAt ?? item.occurredAt, controller, item.level === "C3" && isPending))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-breadcrumb" }, wsDisplay && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("span", null, wsDisplay), /* @__PURE__ */ import_react3.default.createElement("span", null, "\u203A")), item.sessionId ? /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "dc-breadcrumb-btn", onClick: handleOpen, disabled: !canOpen }, meta?.title ?? item.sessionId.slice(0, 14)) : /* @__PURE__ */ import_react3.default.createElement("span", null, "DSH Host"), item.task?.kind && item.task.kind !== "session" && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("span", null, "\u203A"), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t(sourceKey)))), (item.parentSessionId || item.milestone) && /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-briefing-strip" }, item.parentSessionId && /* @__PURE__ */ import_react3.default.createElement("span", { className: "dc-source-tag" }, controller.t("detail.briefingParentRollup")), item.milestone && /* @__PURE__ */ import_react3.default.createElement("span", { className: "dc-source-tag" }, controller.t("detail.briefingMilestone"))), /* @__PURE__ */ import_react3.default.createElement("h2", { className: "dc-detail-title" }, controller.formatReason(item)), suggestion && /* @__PURE__ */ import_react3.default.createElement("p", { className: "dc-detail-suggestion" }, suggestion), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-grid" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaSource")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value" }, controller.t(sourceKey))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaState")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value" }, controller.t(stateKey))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaTool")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value dc-mono" }, toolInfo)), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaTime")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value" }, new Date(item.occurredAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-actions" }, item.sessionId && /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "dc-btn is-primary", disabled: !canOpen, onClick: handleOpen }, /* @__PURE__ */ import_react3.default.createElement(ExternalIcon, { size: 14 }), /* @__PURE__ */ import_react3.default.createElement("span", null, primaryActionLabel(item, controller))), isPending && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn",
      onClick: () => {
        controller.performAction(item.id, "acknowledge");
      }
    },
    /* @__PURE__ */ import_react3.default.createElement(CheckIcon, { size: 14 }),
    /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("action.acknowledge"))
  ), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-menu-wrap", ref: snoozeWrapRef }, /* @__PURE__ */ import_react3.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn",
      "aria-haspopup": "menu",
      "aria-expanded": snoozeMenuOpen,
      onClick: () => setSnoozeMenuOpen(!snoozeMenuOpen)
    },
    /* @__PURE__ */ import_react3.default.createElement(ClockIcon, { size: 14 }),
    /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("action.snooze"))
  ), snoozeMenuOpen && /* @__PURE__ */ import_react3.default.createElement("div", { role: "menu", className: "dc-popover" }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", role: "menuitem", className: "dc-popover-item", onClick: () => handleSnooze(5) }, controller.t("snooze.5m")), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", role: "menuitem", className: "dc-popover-item", onClick: () => handleSnooze(15) }, controller.t("snooze.15m")), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", role: "menuitem", className: "dc-popover-item", onClick: () => handleSnooze(30) }, controller.t("snooze.30m")), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", role: "menuitem", className: "dc-popover-item", onClick: () => handleSnooze(60) }, controller.t("snooze.60m")), /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", role: "menuitem", className: "dc-popover-item", onClick: () => handleSnooze(minutesUntilTomorrowMorning()) }, controller.t("snooze.tomorrow")))), /* @__PURE__ */ import_react3.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-ghost",
      onClick: () => {
        controller.performAction(item.id, isMuted ? "unmute" : "mute");
      }
    },
    /* @__PURE__ */ import_react3.default.createElement(BellOffIcon, { size: 14 }),
    /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t(isMuted ? "action.unmute" : "action.mute1h"))
  )), isSnoozed && /* @__PURE__ */ import_react3.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn",
      onClick: () => {
        controller.performAction(item.id, "unsnooze");
      }
    },
    /* @__PURE__ */ import_react3.default.createElement(ClockIcon, { size: 14 }),
    /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("action.unsnooze"))
  ), item.level === "C1" && ["TASK_COMPLETED", "COMPACTION_OCCURRED", "SUBAGENT_PRESSURE"].includes(item.reasonCode) && /* @__PURE__ */ import_react3.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-ghost is-sm",
      onClick: () => {
        controller.performAction(item.id, "suppress");
      }
    },
    controller.t("action.suppressType")
  )), navNote && /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-banner is-warn", style: { marginBottom: 14 } }, navNote), !canOpen && item.sessionId && /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-banner", style: { marginBottom: 14 } }, controller.t("action.targetUnavailable")), item.timeline && item.timeline.length > 0 && /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "dc-section-title" }, controller.t("detail.timelineTitle")), /* @__PURE__ */ import_react3.default.createElement("ul", { className: "dc-timeline" }, item.timeline.map((entry, idx) => /* @__PURE__ */ import_react3.default.createElement("li", { key: `${entry.at}-${idx}` }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "dc-timeline-time" }, new Date(entry.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.formatReason({ messageKey: entry.summaryKey, why: entry.reasonCode })))))), /* @__PURE__ */ import_react3.default.createElement("details", { className: "dc-disclosure" }, /* @__PURE__ */ import_react3.default.createElement("summary", null, controller.t("detail.evidenceDisclosure")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-disclosure-body" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceLevel")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.level)), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceRule")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.decisionTrace?.matchedRules.join(", ") || item.reasonCode)), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceAuthority")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.decisionTrace?.authoritySummary.strongest ?? item.evidence[0]?.authority ?? "runtime")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceDelivery")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.action)))));
}

// src/client/components/InboxWorkspace.tsx
function InboxWorkspace({ controller, variant, onCloseDrawer, useDocumentViewport, useMobile }) {
  let state = (0, import_react4.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), searchInputRef = (0, import_react4.useRef)(null), healthMenuRef = (0, import_react4.useRef)(null), shortcutsMenuRef = (0, import_react4.useRef)(null), [healthOpen, setHealthOpen] = (0, import_react4.useState)(!1), [shortcutsOpen, setShortcutsOpen] = (0, import_react4.useState)(!1), [snoozeOpen, setSnoozeOpen] = (0, import_react4.useState)(!1), [narrowDetailMode, setNarrowDetailMode] = (0, import_react4.useState)(!1), hostViewport = useDocumentViewport?.(), hostMobile = useMobile?.(), [fallbackNarrow, setFallbackNarrow] = (0, import_react4.useState)(() => typeof window < "u" ? window.innerWidth < 820 : !1);
  (0, import_react4.useEffect)(() => {
    if (useDocumentViewport !== void 0 || useMobile !== void 0 || typeof window > "u") return;
    let onResize = () => {
      setFallbackNarrow(window.innerWidth < 820);
    };
    return window.addEventListener("resize", onResize), () => window.removeEventListener("resize", onResize);
  }, [useDocumentViewport, useMobile]), (0, import_react4.useEffect)(() => {
    if (!healthOpen && !shortcutsOpen || typeof document > "u") return;
    let onPointerDown = (event) => {
      let target = event.target;
      target && (healthOpen && !healthMenuRef.current?.contains(target) && setHealthOpen(!1), shortcutsOpen && !shortcutsMenuRef.current?.contains(target) && setShortcutsOpen(!1));
    };
    return document.addEventListener("pointerdown", onPointerDown, !0), () => document.removeEventListener("pointerdown", onPointerDown, !0);
  }, [healthOpen, shortcutsOpen]);
  let narrowViewport = hostMobile === !0 || (hostViewport !== void 0 ? hostViewport.width < 820 : fallbackNarrow), snapshot = state.snapshot, pendingItems = snapshot?.inbox ?? [], scheduledItems = snapshot?.scheduled ?? [], activityItems = snapshot?.activity ?? [], c3Count = pendingItems.filter((item) => item.level === "C3").length, webhookStatus = snapshot?.status.delivery.webhook, workspaceOptions = (0, import_react4.useMemo)(() => {
    let names = /* @__PURE__ */ new Set();
    for (let item of [...pendingItems, ...scheduledItems, ...activityItems]) {
      let meta = item.sessionId ? state.sessionMeta[item.sessionId] : void 0, label = item.workspaceLabel ?? meta?.workspaceLabel;
      label && names.add(label);
    }
    return [...names].sort((a, b) => a.localeCompare(b));
  }, [pendingItems, scheduledItems, activityItems, state.sessionMeta]), visibleItems = (0, import_react4.useMemo)(() => {
    let raw = state.activeTab === "pending" ? pendingItems : state.activeTab === "scheduled" ? scheduledItems : activityItems, query = state.search.trim().toLowerCase();
    return raw.filter((item) => {
      if (state.activeTab === "pending" && state.levelFilter !== "all" && item.level !== state.levelFilter) return !1;
      let meta = item.sessionId ? state.sessionMeta[item.sessionId] : void 0, itemWs = item.workspaceLabel ?? meta?.workspaceLabel;
      return state.workspaceFilter !== "all" && itemWs !== state.workspaceFilter ? !1 : query ? [
        controller.formatReason(item),
        item.reasonCode,
        meta?.title,
        itemWs,
        typeof item.messageParams?.toolName == "string" ? item.messageParams.toolName : ""
      ].filter(Boolean).join(" ").toLowerCase().includes(query) : !0;
    });
  }, [state.activeTab, state.levelFilter, state.workspaceFilter, state.search, pendingItems, scheduledItems, activityItems, state.sessionMeta, controller]), selectedItem = visibleItems.find((item) => item.id === state.selectedId) ?? visibleItems[0];
  (0, import_react4.useEffect)(() => {
    let onKeyDown = (event) => {
      if (variant === "main" && typeof document < "u" && document.querySelector('[role="dialog"]')) return;
      let target = event.target, typing = target !== null && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (event.key === "Escape") {
        if (shortcutsOpen) {
          setShortcutsOpen(!1);
          return;
        }
        if (snoozeOpen) {
          setSnoozeOpen(!1);
          return;
        }
        if (healthOpen) {
          setHealthOpen(!1);
          return;
        }
        if (typing) {
          target.blur();
          return;
        }
        if (state.search) {
          controller.setSearch("");
          return;
        }
        if (narrowDetailMode) {
          setNarrowDetailMode(!1);
          return;
        }
        if (variant === "drawer" && onCloseDrawer) {
          onCloseDrawer();
          return;
        }
        variant === "main" && (event.preventDefault(), controller.closeMainPanel());
        return;
      }
      if (typing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "/") {
        event.preventDefault(), searchInputRef.current?.focus();
        return;
      }
      if (visibleItems.length === 0) return;
      let currentIdx = Math.max(0, visibleItems.findIndex((item) => item.id === selectedItem?.id));
      if (event.key === "j" || event.key === "ArrowDown") {
        event.preventDefault();
        let next = visibleItems[Math.min(visibleItems.length - 1, currentIdx + 1)];
        next && controller.selectItem(next.id);
      } else if (event.key === "k" || event.key === "ArrowUp") {
        event.preventDefault();
        let prev = visibleItems[Math.max(0, currentIdx - 1)];
        prev && controller.selectItem(prev.id);
      } else event.key === "Enter" && selectedItem ? (event.preventDefault(), controller.openItemInDsh(selectedItem)) : event.key === "e" && selectedItem && (selectedItem.status === "open" || selectedItem.status === "seen") ? (event.preventDefault(), controller.performAction(selectedItem.id, "acknowledge")) : event.key === "s" && selectedItem && (selectedItem.status === "open" || selectedItem.status === "seen") ? (event.preventDefault(), setSnoozeOpen((open) => !open)) : event.key === "m" && selectedItem && (selectedItem.status === "open" || selectedItem.status === "seen") && (event.preventDefault(), controller.performAction(selectedItem.id, "mute"));
    };
    return window.addEventListener("keydown", onKeyDown), () => window.removeEventListener("keydown", onKeyDown);
  }, [shortcutsOpen, snoozeOpen, healthOpen, state.search, narrowDetailMode, variant, onCloseDrawer, visibleItems, selectedItem, controller]);
  let singleColumn = variant === "drawer" || narrowViewport, writeFailed = snapshot?.status.persistence?.state === "write-failed", statusDotClass = writeFailed || state.error ? "is-C3" : state.sseConnected ? "is-ok" : "is-C2", statusLabel = writeFailed ? controller.t("health.writeFailed") : state.error ? controller.t("health.degraded") : state.sseConnected ? controller.t("health.ok") : controller.t("health.polling"), tabs = [
    { id: "pending", label: controller.t("tabs.pending"), count: pendingItems.length, urgent: c3Count > 0 },
    { id: "scheduled", label: controller.t("tabs.scheduled"), count: scheduledItems.length },
    { id: "activity", label: controller.t("tabs.activity"), count: activityItems.length }
  ], hasActiveFilters = state.search.trim().length > 0 || state.activeTab === "pending" && state.levelFilter !== "all" || state.workspaceFilter !== "all", emptyTitle = state.search.trim().length > 0 ? controller.t("empty.searchTitle") : hasActiveFilters ? controller.t("empty.filteredTitle") : state.activeTab === "pending" ? controller.t("empty.pendingTitle") : state.activeTab === "scheduled" ? controller.t("empty.scheduledTitle") : controller.t("empty.activityTitle"), emptyBody = state.search.trim().length > 0 ? controller.t("empty.searchBody") : hasActiveFilters ? controller.t("empty.filteredBody") : state.activeTab === "pending" ? controller.t("empty.pendingBody") : state.activeTab === "scheduled" ? controller.t("empty.scheduledBody") : controller.t("empty.activityBody"), notifStatusText = state.capabilities.secureContext ? state.capabilities.notificationPermission === "granted" ? controller.t("health.notifGranted") : state.capabilities.notificationPermission === "denied" ? controller.t("health.notifDenied") : controller.t("health.notifDefault") : controller.t("health.notifInsecure"), clearFilters = () => {
    controller.setSearch(""), controller.setLevelFilter("all"), controller.setWorkspaceFilter("all");
  };
  return /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-root dc-main-shell", "data-deepcanary-workspace": variant }, /* @__PURE__ */ import_react4.default.createElement("header", { className: "dc-header" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-header-title" }, /* @__PURE__ */ import_react4.default.createElement(CanaryMarkIcon, { size: 17 }), variant === "main" ? /* @__PURE__ */ import_react4.default.createElement("h1", null, controller.t("brand.name")) : /* @__PURE__ */ import_react4.default.createElement("h2", null, controller.t("brand.name"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-header-actions" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-menu-wrap", ref: healthMenuRef }, /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-health-pill",
      role: "status",
      "aria-expanded": healthOpen,
      onClick: () => {
        setShortcutsOpen(!1), setHealthOpen((open) => !open);
      }
    },
    /* @__PURE__ */ import_react4.default.createElement("span", { className: `dc-dot ${statusDotClass}`, style: { marginTop: 0 } }),
    /* @__PURE__ */ import_react4.default.createElement("span", null, statusLabel),
    snapshot && snapshot.status.sessions > 0 && /* @__PURE__ */ import_react4.default.createElement("span", null, "\xB7 ", controller.t("health.sessionsCount", { n: snapshot.status.sessions }))
  ), healthOpen && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-popover is-right dc-health-panel" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.sseLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", null, controller.t(state.sseConnected ? "health.sseLive" : "health.sseFallback"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.notifLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", null, notifStatusText)), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.webhookLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", null, webhookStatus?.lastOutcome === "error" ? controller.t("health.webhookError", { error: webhookStatus.lastError ?? (webhookStatus.lastStatusCode ? `HTTP ${webhookStatus.lastStatusCode}` : "error") }) : controller.t(snapshot?.settings.webhook.enabled ? "health.webhookOn" : "health.webhookOff"))), snapshot && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.budgetLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", { className: "dc-mono" }, snapshot.status.delivery.interruptBudget.remaining, "/", snapshot.status.delivery.interruptBudget.limit)), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.versionLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", { className: "dc-mono" }, snapshot.status.plugin.version))), state.capabilities.notificationApi && state.capabilities.secureContext && state.capabilities.notificationPermission === "default" && /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-primary is-sm",
      onClick: () => {
        controller.requestNotificationPermission();
      }
    },
    controller.t("action.enableBrowserNotif")
  ), /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-sm",
      onClick: () => {
        setHealthOpen(!1), controller.performAction("", "retry");
      }
    },
    /* @__PURE__ */ import_react4.default.createElement(RefreshIcon, { size: 13 }),
    /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("action.refresh"))
  ))), variant === "main" && !narrowViewport && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-menu-wrap", ref: shortcutsMenuRef }, /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-icon-btn",
      title: controller.t("nav.shortcuts"),
      "aria-label": controller.t("nav.shortcuts"),
      "aria-expanded": shortcutsOpen,
      onClick: () => {
        setHealthOpen(!1), setShortcutsOpen((open) => !open);
      }
    },
    /* @__PURE__ */ import_react4.default.createElement(KeyboardIcon, { size: 15 })
  ), shortcutsOpen && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-popover is-right dc-shortcuts-panel" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcuts-title" }, controller.t("detail.shortcutsTitle")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutNav")), /* @__PURE__ */ import_react4.default.createElement("span", { className: "dc-kbd-group" }, /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "J"), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "K"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutOpen")), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "Enter")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutAck")), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "E")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutSnooze")), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "S")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutMute")), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "M")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutSearch")), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "/")), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-shortcut-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutClose")), /* @__PURE__ */ import_react4.default.createElement("kbd", { className: "dc-kbd" }, "Esc")))), /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-icon-btn",
      title: controller.t("nav.openSettings"),
      "aria-label": controller.t("nav.openSettings"),
      onClick: () => controller.openSettings()
    },
    /* @__PURE__ */ import_react4.default.createElement(SettingsIcon, { size: 15 })
  ), variant === "main" && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("span", { className: "dc-header-divider", "aria-hidden": "true" }), /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-icon-btn",
      "data-deepcanary-close-main": "",
      title: controller.t("nav.closePanel"),
      "aria-label": controller.t("nav.closePanel"),
      onClick: () => controller.closeMainPanel()
    },
    /* @__PURE__ */ import_react4.default.createElement(CloseIcon, { size: 15 })
  )), variant === "drawer" && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-icon-btn",
      title: controller.t("nav.openMainPanel"),
      "aria-label": controller.t("nav.openMainPanel"),
      onClick: () => controller.openMainPanel(selectedItem?.id)
    },
    /* @__PURE__ */ import_react4.default.createElement(ExpandPanelIcon, { size: 15 })
  ), /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-icon-btn",
      "data-deepcanary-close": "",
      title: controller.t("nav.closeDrawer"),
      "aria-label": controller.t("nav.closeDrawer"),
      onClick: onCloseDrawer
    },
    /* @__PURE__ */ import_react4.default.createElement(CloseIcon, { size: 15 })
  )))), webhookStatus?.lastOutcome === "error" && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-banner is-error dc-inline-alert", role: "alert" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.webhookError", {
    error: webhookStatus.lastError ?? (webhookStatus.lastStatusCode ? `HTTP ${webhookStatus.lastStatusCode}` : "error")
  })), /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: "dc-btn is-sm", onClick: () => controller.openSettings() }, controller.t("nav.openSettings"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-toolbar" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-tabs", role: "tablist" }, tabs.map((tab) => /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      key: tab.id,
      type: "button",
      role: "tab",
      "aria-selected": state.activeTab === tab.id,
      className: "dc-tab",
      onClick: () => {
        controller.setTab(tab.id), setNarrowDetailMode(!1);
      }
    },
    /* @__PURE__ */ import_react4.default.createElement("span", null, tab.label),
    tab.count > 0 && /* @__PURE__ */ import_react4.default.createElement("span", { className: `dc-tab-count${tab.urgent ? " is-c3" : ""}` }, tab.count)
  ))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-toolbar-right" }, state.activeTab === "pending" && variant === "main" && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-chips" }, ["all", "C3", "C2"].map((filter) => /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      key: filter,
      type: "button",
      className: "dc-chip",
      "aria-pressed": state.levelFilter === filter,
      onClick: () => controller.setLevelFilter(filter)
    },
    controller.t(filter === "all" ? "filter.all" : filter === "C3" ? "filter.c3" : "filter.c2")
  ))), variant === "main" && workspaceOptions.length >= 2 && /* @__PURE__ */ import_react4.default.createElement(
    "select",
    {
      className: "dc-ws-select",
      "aria-label": controller.t("filter.allWorkspaces"),
      value: workspaceOptions.includes(state.workspaceFilter) ? state.workspaceFilter : "all",
      onChange: (event) => controller.setWorkspaceFilter(event.target.value)
    },
    /* @__PURE__ */ import_react4.default.createElement("option", { value: "all" }, controller.t("filter.allWorkspaces")),
    workspaceOptions.map((ws) => /* @__PURE__ */ import_react4.default.createElement("option", { key: ws, value: ws }, ws))
  ), state.activeTab === "activity" && activityItems.length > 0 && /* @__PURE__ */ import_react4.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-ghost is-sm",
      onClick: () => {
        controller.performAction("", "clear-activity");
      }
    },
    controller.t("filter.clearActivity")
  ), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-search" }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "dc-search-icon" }, /* @__PURE__ */ import_react4.default.createElement(SearchIcon, { size: 13 })), /* @__PURE__ */ import_react4.default.createElement(
    "input",
    {
      ref: searchInputRef,
      type: "search",
      value: state.search,
      placeholder: controller.t("filter.searchPlaceholder"),
      "aria-label": controller.t("filter.searchPlaceholder"),
      onChange: (event) => controller.setSearch(event.target.value)
    }
  )))), visibleItems.length === 0 ? /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-body dc-body-empty" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-empty" }, /* @__PURE__ */ import_react4.default.createElement("span", { className: "dc-empty-icon" }, /* @__PURE__ */ import_react4.default.createElement(CheckCircleIcon, { size: 20 })), /* @__PURE__ */ import_react4.default.createElement("h3", null, emptyTitle), /* @__PURE__ */ import_react4.default.createElement("p", null, emptyBody), hasActiveFilters && /* @__PURE__ */ import_react4.default.createElement("button", { type: "button", className: "dc-btn is-sm", style: { marginTop: 6 }, onClick: clearFilters }, controller.t("filter.clearFilters")))) : /* @__PURE__ */ import_react4.default.createElement("div", { className: `dc-body${singleColumn ? " is-single" : ""}` }, (!singleColumn || !narrowDetailMode) && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-list-pane" }, /* @__PURE__ */ import_react4.default.createElement(
    TaskList,
    {
      items: visibleItems,
      selectedId: selectedItem?.id,
      sessionMeta: state.sessionMeta,
      controller,
      isScheduledTab: state.activeTab === "scheduled",
      onSelect: (id) => {
        controller.selectItem(id), setSnoozeOpen(!1), singleColumn && setNarrowDetailMode(!0);
      }
    }
  )), (!singleColumn || narrowDetailMode) && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-detail-pane" }, /* @__PURE__ */ import_react4.default.createElement(
    TaskDetail,
    {
      item: selectedItem,
      sessionMeta: state.sessionMeta,
      controller,
      showBack: singleColumn,
      onBack: () => setNarrowDetailMode(!1),
      snoozeMenuOpen: snoozeOpen,
      setSnoozeMenuOpen: setSnoozeOpen
    }
  ))));
}

// src/client/components/QuickPeekDrawer.tsx
var import_react5 = __toESM(require("react"), 1);
function selectQuickPeekItems(inbox) {
  return !inbox || inbox.length === 0 ? [] : inbox.filter((item) => (item.level === "C3" || item.level === "C2") && (item.status === "open" || item.status === "seen")).sort((left, right) => {
    let levelDiff = Number(right.level.slice(1)) - Number(left.level.slice(1));
    if (levelDiff !== 0) return levelDiff;
    let leftTs = Date.parse(left.occurredAt), rightTs = Date.parse(right.occurredAt);
    return Number.isFinite(leftTs) && Number.isFinite(rightTs) && leftTs !== rightTs ? leftTs - rightTs : left.id.localeCompare(right.id);
  });
}
function readTitlebarClearancePx() {
  if (typeof window > "u" || typeof document > "u") return 0;
  let rootStyle = window.getComputedStyle(document.documentElement), raw = rootStyle.getPropertyValue("--dsh-frame-top-clearance").trim() || rootStyle.getPropertyValue("--dsh-windows-titlebar-height").trim(), parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : document.documentElement.hasAttribute("data-windows-titlebar") ? 44 : document.documentElement.getAttribute("data-platform") === "darwin" ? 48 : 0;
}
function computeQuickPeekAnchor() {
  if (typeof window > "u" || typeof document > "u") return;
  let margin = 12, vw = window.innerWidth, vh = window.innerHeight, panelWidth = Math.min(376, Math.max(240, vw - margin * 2)), topClearance = readTitlebarClearancePx(), rect = document.querySelector("[data-deepcanary-trigger]")?.getBoundingClientRect(), left = margin, bottom = 76;
  rect && rect.width > 0 && rect.height > 0 && (left = Math.max(margin, Math.min(Math.round(rect.left), vw - panelWidth - margin)), bottom = Math.max(margin, Math.round(vh - rect.top + 8))), vh - topClearance - bottom - 16 < 220 && (bottom = margin);
  let maxHeight = Math.max(180, Math.min(520, vh - topClearance - bottom - 16));
  return { left, bottom, maxHeight };
}
function QuickPeekTrigger({ controller }) {
  let state = (0, import_react5.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), urgent = (0, import_react5.useMemo)(() => selectQuickPeekItems(state.snapshot?.inbox), [state.snapshot?.inbox]), c3Count = urgent.filter((item) => item.level === "C3").length, total = urgent.length;
  return /* @__PURE__ */ import_react5.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-sidebar-trigger",
      "data-deepcanary-trigger": "",
      "aria-expanded": state.drawerOpen,
      "aria-label": controller.t("nav.quickPeek"),
      title: controller.t("nav.quickPeek"),
      onClick: () => controller.toggleDrawer()
    },
    /* @__PURE__ */ import_react5.default.createElement(CanaryMarkIcon, { size: 15 }),
    total > 0 && /* @__PURE__ */ import_react5.default.createElement("span", { className: `dc-badge-mini${c3Count > 0 ? " is-C3" : " is-C2"}` }, total > 99 ? "99+" : total)
  );
}
function QuickPeekDrawer({ controller }) {
  let state = (0, import_react5.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), panelRef = (0, import_react5.useRef)(null), [anchor, setAnchor] = (0, import_react5.useState)(void 0), closeAndRestoreFocus = (0, import_react5.useCallback)((restoreFocus = !0) => {
    controller.setDrawerOpen(!1), restoreFocus && typeof document < "u" && document.querySelector("[data-deepcanary-trigger]")?.focus();
  }, [controller]);
  (0, import_react5.useLayoutEffect)(() => {
    if (!state.drawerOpen) return;
    let updateAnchor = () => {
      setAnchor(computeQuickPeekAnchor());
    };
    return updateAnchor(), window.addEventListener("resize", updateAnchor), () => window.removeEventListener("resize", updateAnchor);
  }, [state.drawerOpen]), (0, import_react5.useEffect)(() => {
    if (!state.drawerOpen || typeof window > "u" || typeof document > "u") return;
    let onKeyDown = (event) => {
      event.key === "Escape" && (event.preventDefault(), closeAndRestoreFocus(!0));
    }, onPointerDown = (event) => {
      let target = event.target;
      target && (panelRef.current?.contains(target) || target.closest("[data-deepcanary-trigger]") || closeAndRestoreFocus(!1));
    };
    return window.addEventListener("keydown", onKeyDown), document.addEventListener("pointerdown", onPointerDown, !0), () => {
      window.removeEventListener("keydown", onKeyDown), document.removeEventListener("pointerdown", onPointerDown, !0);
    };
  }, [state.drawerOpen, closeAndRestoreFocus]);
  let urgentItems = (0, import_react5.useMemo)(() => selectQuickPeekItems(state.snapshot?.inbox), [state.snapshot?.inbox]);
  if (!state.drawerOpen) return null;
  let c3Count = urgentItems.filter((item) => item.level === "C3").length, c2Count = urgentItems.length - c3Count, writeFailed = state.snapshot?.status.persistence?.state === "write-failed", statusDotClass = writeFailed || state.error ? "is-C3" : state.sseConnected ? "is-ok" : "is-C2", statusLabel = writeFailed ? controller.t("health.writeFailed") : state.error ? controller.t("health.degraded") : state.sseConnected ? controller.t("health.ok") : controller.t("health.polling"), summaryText = c3Count > 0 && c2Count > 0 ? controller.t("peek.summaryBoth", { c3: c3Count, c2: c2Count }) : c3Count > 0 ? controller.t("peek.summaryC3Only", { c3: c3Count }) : c2Count > 0 ? controller.t("peek.summaryC2Only", { c2: c2Count }) : void 0, handleJump = (item) => {
    controller.openItemInDsh(item) || controller.openMainPanel(item.id);
  }, inlinePos = anchor ? {
    left: anchor.left,
    bottom: anchor.bottom,
    maxHeight: anchor.maxHeight
  } : void 0;
  return /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-drawer-backdrop" }, /* @__PURE__ */ import_react5.default.createElement(
    "div",
    {
      ref: panelRef,
      role: "dialog",
      "aria-modal": "false",
      "aria-label": controller.t("brand.name"),
      "data-deepcanary-panel": "",
      className: "dc-root dc-drawer",
      style: inlinePos
    },
    /* @__PURE__ */ import_react5.default.createElement("header", { className: "dc-header dc-peek-header" }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-header-title" }, /* @__PURE__ */ import_react5.default.createElement(CanaryMarkIcon, { size: 15 }), /* @__PURE__ */ import_react5.default.createElement("h2", null, controller.t("peek.title")), urgentItems.length > 0 && /* @__PURE__ */ import_react5.default.createElement("span", { className: `dc-tab-count${c3Count > 0 ? " is-c3" : ""}` }, urgentItems.length)), /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-header-actions" }, /* @__PURE__ */ import_react5.default.createElement("span", { className: "dc-peek-status", role: "status" }, /* @__PURE__ */ import_react5.default.createElement("span", { className: `dc-dot ${statusDotClass}`, style: { marginTop: 0 }, "aria-hidden": "true" }), /* @__PURE__ */ import_react5.default.createElement("span", null, statusLabel)), /* @__PURE__ */ import_react5.default.createElement(
      "button",
      {
        type: "button",
        className: "dc-icon-btn",
        title: controller.t("nav.openMainPanel"),
        "aria-label": controller.t("nav.openMainPanel"),
        onClick: () => controller.openMainPanel(urgentItems[0]?.id)
      },
      /* @__PURE__ */ import_react5.default.createElement(ExpandPanelIcon, { size: 14 })
    ), /* @__PURE__ */ import_react5.default.createElement(
      "button",
      {
        type: "button",
        className: "dc-icon-btn",
        "data-deepcanary-close": "",
        title: controller.t("nav.closeDrawer"),
        "aria-label": controller.t("nav.closeDrawer"),
        onClick: () => closeAndRestoreFocus(!0)
      },
      /* @__PURE__ */ import_react5.default.createElement(CloseIcon, { size: 14 })
    ))),
    summaryText && /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-peek-summary-bar" }, /* @__PURE__ */ import_react5.default.createElement("span", null, summaryText)),
    /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-peek-list" }, urgentItems.length === 0 ? /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-empty dc-peek-empty" }, /* @__PURE__ */ import_react5.default.createElement("span", { className: "dc-empty-icon" }, /* @__PURE__ */ import_react5.default.createElement(CheckCircleIcon, { size: 18 })), /* @__PURE__ */ import_react5.default.createElement("h3", null, controller.t("peek.emptyTitle")), /* @__PURE__ */ import_react5.default.createElement("p", null, controller.t("peek.emptyBody"))) : urgentItems.map((item) => {
      let meta = item.sessionId ? state.sessionMeta[item.sessionId] : void 0, contextLabel = [meta?.workspaceLabel, meta?.title].filter(Boolean).join(" \xB7 ") || (item.sessionId ? item.sessionId.slice(0, 12) : "DSH Host"), sourceKey = `source.${item.task?.kind ?? "session"}`, levelKey = `level.${item.level}`, waitText = formatRelativeTime(item.occurredAt, controller, !0), canOpen = controller.canOpenItem(item);
      return /* @__PURE__ */ import_react5.default.createElement("article", { key: item.id, className: "dc-peek-card", "data-deepcanary-peek-item": item.id }, /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-peek-card-top" }, /* @__PURE__ */ import_react5.default.createElement("span", { className: `dc-level-badge is-${item.level}` }, controller.t(levelKey)), /* @__PURE__ */ import_react5.default.createElement("span", { className: "dc-source-tag" }, controller.t(sourceKey)), /* @__PURE__ */ import_react5.default.createElement("span", { className: `dc-row-time${item.level === "C3" ? " is-urgent" : ""}` }, waitText)), /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-peek-card-reason" }, controller.formatReason(item)), /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-peek-card-origin" }, contextLabel), /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-peek-card-actions" }, item.sessionId && /* @__PURE__ */ import_react5.default.createElement(
        "button",
        {
          type: "button",
          className: "dc-btn is-primary is-sm",
          onClick: () => handleJump(item)
        },
        /* @__PURE__ */ import_react5.default.createElement(ExternalIcon, { size: 12 }),
        /* @__PURE__ */ import_react5.default.createElement("span", null, canOpen ? controller.t("action.openSession") : controller.t("nav.openMainPanel"))
      ), /* @__PURE__ */ import_react5.default.createElement(
        "button",
        {
          type: "button",
          className: "dc-btn is-sm",
          onClick: () => {
            controller.performAction(item.id, "snooze", { minutes: 15 });
          }
        },
        /* @__PURE__ */ import_react5.default.createElement(ClockIcon, { size: 12 }),
        /* @__PURE__ */ import_react5.default.createElement("span", null, controller.t("action.snooze"), " 15m")
      )));
    })),
    /* @__PURE__ */ import_react5.default.createElement("footer", { className: "dc-peek-footer" }, /* @__PURE__ */ import_react5.default.createElement(
      "button",
      {
        type: "button",
        className: "dc-btn is-ghost is-sm dc-peek-open-all",
        onClick: () => controller.openMainPanel(urgentItems[0]?.id)
      },
      /* @__PURE__ */ import_react5.default.createElement(ExpandPanelIcon, { size: 13 }),
      /* @__PURE__ */ import_react5.default.createElement("span", null, controller.t("peek.openAll"))
    ))
  ));
}

// src/client/components/SessionRowIndicators.tsx
var import_react6 = __toESM(require("react"), 1);
function pickSessionRowAlert(inbox, sessionId) {
  if (!sessionId || !inbox || inbox.length === 0) return;
  let c2Match;
  for (let item of inbox)
    if (item.sessionId === sessionId && !(item.status !== "open" && item.status !== "seen")) {
      if (item.level === "C3") return item;
      item.level === "C2" && c2Match === void 0 && (c2Match = item);
    }
  return c2Match;
}
function SessionRowTrailingIndicator({ sessionId, controller }) {
  let state = (0, import_react6.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), pending = pickSessionRowAlert(state.snapshot?.inbox, sessionId);
  if (!pending) return null;
  let reason = controller.formatReason(pending), label = controller.t(pending.level === "C3" ? "row.indicatorC3" : "row.indicatorC2", { reason });
  return /* @__PURE__ */ import_react6.default.createElement(
    "span",
    {
      className: `dc-row-trailing-icon is-${pending.level}`,
      role: "img",
      "data-deepcanary-session-indicator": pending.level,
      title: label,
      "aria-label": label
    },
    pending.level === "C3" ? /* @__PURE__ */ import_react6.default.createElement(BlockingMarkIcon, { size: 12 }) : /* @__PURE__ */ import_react6.default.createElement(AttentionMarkIcon, { size: 12 })
  );
}
function SessionRowHoverSummary({ sessionId, controller }) {
  let state = (0, import_react6.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), pending = pickSessionRowAlert(state.snapshot?.inbox, sessionId);
  return pending ? /* @__PURE__ */ import_react6.default.createElement("div", { className: "dc-hover-line" }, /* @__PURE__ */ import_react6.default.createElement("span", { className: `dc-row-dot-ambient is-${pending.level}`, "aria-hidden": "true" }), /* @__PURE__ */ import_react6.default.createElement("span", null, controller.formatReason(pending))) : null;
}

// src/client/components/SettingsSection.tsx
var import_react7 = __toESM(require("react"), 1);

// src/settings-draft.ts
var SettingsDraft = class {
  constructor(keys, read, mutate) {
    this.keys = keys;
    this.read = read;
    this.mutate = mutate;
    this.refresh();
  }
  value;
  dirty = !1;
  saving = !1;
  failure;
  revision;
  resetFields = /* @__PURE__ */ new Set();
  refresh() {
    if (this.dirty || this.saving) return;
    let source = this.read();
    this.value = source.value === void 0 ? void 0 : structuredClone(source.value), this.revision = source.revision, this.resetFields.clear();
  }
  edit(key, value) {
    this.saving || !this.read().writable || (this.dirty || this.refresh(), this.value !== void 0 && (this.value = { ...this.value, [key]: structuredClone(value) }, this.dirty = !0, this.failure = void 0, this.resetFields.delete(key)));
  }
  reset() {
    let source = this.read();
    this.saving || !source.writable || source.base === void 0 || (this.dirty || (this.revision = source.revision), this.value = structuredClone(source.base), this.dirty = !0, this.failure = void 0, this.resetFields = new Set(this.keys));
  }
  discard() {
    this.saving || (this.dirty = !1, this.failure = void 0, this.refresh());
  }
  async save() {
    if (!this.dirty || this.saving || this.value === void 0) return !1;
    if (!this.read().writable)
      return this.failure = "readOnly", !1;
    if (this.revision === void 0)
      return this.failure = "unavailable", !1;
    let operations = this.keys.map((key) => this.resetFields.has(key) ? { op: "unset", path: [key] } : { op: "set", path: [key], value: structuredClone(this.value[key]) });
    this.saving = !0, this.failure = void 0;
    try {
      return await this.mutate(operations, this.revision) !== !0 ? (this.failure = "conflict", !1) : (this.dirty = !1, !0);
    } catch {
      return this.failure = "transport", !1;
    } finally {
      this.saving = !1, this.refresh();
    }
  }
};

// src/client/components/SettingsSection.tsx
var EDITABLE_KEYS = [
  "notificationLevel",
  "openOnCritical",
  "soundEnabled",
  "tabTitleBadge",
  "maxInterruptsPerHour",
  "dedupeWindowMinutes",
  "bundleWindowSeconds",
  "longRunThresholdMinutes",
  "milestoneCompletionMinutes",
  "subagentPressure",
  "quietHours",
  "webhook",
  "workspacePolicies",
  "privacySafeSummary",
  "healthPollSeconds",
  "maxInboxItems"
], DEFAULT_EDITABLE = {
  notificationLevel: "C2",
  openOnCritical: !1,
  soundEnabled: !1,
  tabTitleBadge: !0,
  maxInterruptsPerHour: 3,
  dedupeWindowMinutes: 10,
  bundleWindowSeconds: 60,
  longRunThresholdMinutes: 5,
  milestoneCompletionMinutes: 0,
  subagentPressure: "standard",
  quietHours: { enabled: !1, start: "22:00", end: "08:00", timeZone: "" },
  webhook: {
    enabled: !1,
    url: "",
    format: "generic",
    secret: "",
    escalationDelayMinutes: 3,
    secondEscalationMinutes: 0,
    levels: "C3",
    includeWorkspaceLabel: !1
  },
  workspacePolicies: {},
  privacySafeSummary: !0,
  healthPollSeconds: 15,
  maxInboxItems: 500
}, WEBHOOK_FORMAT_OPTIONS = [
  ["generic", "settings.webhookFormatGeneric"],
  ["feishu", "settings.webhookFormatFeishu"],
  ["dingtalk", "settings.webhookFormatDingtalk"],
  ["wecom", "settings.webhookFormatWecom"],
  ["bark", "settings.webhookFormatBark"],
  ["ntfy", "settings.webhookFormatNtfy"],
  ["slack", "settings.webhookFormatSlack"],
  ["discord", "settings.webhookFormatDiscord"],
  ["telegram", "settings.webhookFormatTelegram"],
  ["pushover", "settings.webhookFormatPushover"]
];
function detectPreset(v) {
  if (v.notificationLevel === "C3" && v.maxInterruptsPerHour === 0) return "focus";
  if (v.notificationLevel === "C2" && v.maxInterruptsPerHour === 3 && v.longRunThresholdMinutes === 5 && !v.webhook.enabled) return "balanced";
  if (v.notificationLevel === "C2" && v.longRunThresholdMinutes <= 3 && v.webhook.enabled) return "watch";
}
function normalizeEditable(raw) {
  let obj = raw && typeof raw == "object" ? raw : {};
  return {
    ...DEFAULT_EDITABLE,
    ...obj,
    quietHours: { ...DEFAULT_EDITABLE.quietHours, ...obj.quietHours ?? {} },
    webhook: { ...DEFAULT_EDITABLE.webhook, ...obj.webhook ?? {} },
    workspacePolicies: { ...obj.workspacePolicies ?? {} }
  };
}
function ToggleRow({ id, label, hint, checked, disabled, onChange }) {
  return /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-toggle-row" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-toggle-copy" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: id, className: "dc-toggle-label" }, label), hint && /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, hint)), /* @__PURE__ */ import_react7.default.createElement("label", { className: `dc-switch${checked ? " is-checked" : ""}${disabled ? " is-disabled" : ""}` }, /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id,
      type: "checkbox",
      role: "switch",
      className: "dc-switch-input",
      disabled,
      checked,
      onChange: (e) => onChange(e.target.checked)
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-switch-track", "aria-hidden": "true" }, /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-switch-thumb" }))));
}
function SettingsSection({ controller, configForm }) {
  return configForm === void 0 ? null : /* @__PURE__ */ import_react7.default.createElement(SettingsFormInner, { controller, configForm });
}
function SettingsFormInner({ controller, configForm }) {
  let clientState = (0, import_react7.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), subscribeForm = (0, import_react7.useCallback)((listener) => configForm.subscribe(listener), [configForm]), getFormSnap = (0, import_react7.useCallback)(() => configForm.getSnapshot(), [configForm]), formSnap = (0, import_react7.useSyncExternalStore)(subscribeForm, getFormSnap, getFormSnap), [, setTick] = (0, import_react7.useState)(0), [savedNotice, setSavedNotice] = (0, import_react7.useState)(!1), [testingWebhook, setTestingWebhook] = (0, import_react7.useState)(!1), [webhookTest, setWebhookTest] = (0, import_react7.useState)(void 0), formSnapRef = (0, import_react7.useRef)(formSnap);
  formSnapRef.current = formSnap;
  let draft = (0, import_react7.useMemo)(() => new SettingsDraft(
    EDITABLE_KEYS,
    () => {
      let s = formSnapRef.current;
      return {
        value: s.value === void 0 ? DEFAULT_EDITABLE : normalizeEditable(s.value),
        base: s.base === void 0 ? DEFAULT_EDITABLE : normalizeEditable(s.base),
        revision: s.revision,
        writable: s.writable !== !1
      };
    },
    async (operations, revision) => {
      let res = await configForm.mutate(operations, revision);
      return typeof res == "boolean" ? res : res?.ok === !0 || res?.accepted === !0;
    }
  ), [configForm]);
  (0, import_react7.useEffect)(() => {
    draft.refresh(), setTick((n) => n + 1);
  }, [draft, formSnap]);
  let value = draft.value ?? DEFAULT_EDITABLE, formReady = formSnap.status === "ready", writable = formReady && formSnap.writable !== !1, activePreset = detectPreset(value), edit = (key, next) => {
    setSavedNotice(!1), draft.edit(key, next), setTick((n) => n + 1);
  }, applyPreset = (preset) => {
    setSavedNotice(!1), preset === "focus" ? (draft.edit("notificationLevel", "C3"), draft.edit("maxInterruptsPerHour", 0), draft.edit("longRunThresholdMinutes", 8)) : preset === "balanced" ? (draft.edit("notificationLevel", "C2"), draft.edit("maxInterruptsPerHour", 3), draft.edit("longRunThresholdMinutes", 5)) : (draft.edit("notificationLevel", "C2"), draft.edit("maxInterruptsPerHour", 6), draft.edit("longRunThresholdMinutes", 3), draft.edit("webhook", { ...value.webhook, enabled: !0, escalationDelayMinutes: Math.min(value.webhook.escalationDelayMinutes, 3) })), setTick((n) => n + 1);
  }, handleSave = async () => {
    setSavedNotice(!1);
    let ok = await draft.save();
    setTick((n) => n + 1), ok && (setSavedNotice(!0), controller.refresh(!0));
  }, handleTestWebhook = async () => {
    setTestingWebhook(!0), setWebhookTest(void 0);
    try {
      let result = await controller.testWebhook({
        url: value.webhook.url,
        format: value.webhook.format,
        secret: value.webhook.secret
      });
      setWebhookTest(result);
    } finally {
      setTestingWebhook(!1);
    }
  };
  return clientState.locale, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-root dc-settings", "data-deepcanary-settings": "" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-settings-head" }, /* @__PURE__ */ import_react7.default.createElement("h2", null, controller.t("settings.title")), /* @__PURE__ */ import_react7.default.createElement("p", null, controller.t("settings.subtitle"))), formReady && !writable && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-warn" }, controller.t("settings.readOnly")), draft.failure === "conflict" && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-warn" }, controller.t("settings.conflict")), draft.failure === "transport" && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-error" }, controller.t("settings.transportError")), savedNotice && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-ok" }, controller.t("settings.saved")), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.presetsTitle")), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-presets" }, [
    ["focus", "settings.presetFocus", "settings.presetFocusDesc"],
    ["balanced", "settings.presetBalanced", "settings.presetBalancedDesc"],
    ["watch", "settings.presetWatch", "settings.presetWatchDesc"]
  ].map(([id, titleKey, descKey]) => /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      key: id,
      type: "button",
      className: "dc-preset-card",
      "aria-pressed": activePreset === id,
      disabled: !writable,
      onClick: () => applyPreset(id)
    },
    /* @__PURE__ */ import_react7.default.createElement("strong", null, controller.t(titleKey)),
    /* @__PURE__ */ import_react7.default.createElement("span", null, controller.t(descKey))
  )))), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.localGroup")), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-level" }, controller.t("settings.notificationLevel")), /* @__PURE__ */ import_react7.default.createElement(
    "select",
    {
      id: "dc-level",
      className: "dc-select",
      disabled: !writable,
      value: value.notificationLevel,
      onChange: (e) => edit("notificationLevel", e.target.value)
    },
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "C3" }, controller.t("settings.levelC3")),
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "C2" }, controller.t("settings.levelC2")),
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "C1" }, controller.t("settings.levelC1"))
  )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-budget" }, controller.t("settings.maxInterruptsPerHour")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-budget",
      type: "number",
      className: "dc-input",
      min: 0,
      max: 10,
      disabled: !writable,
      value: value.maxInterruptsPerHour,
      onChange: (e) => edit("maxInterruptsPerHour", Math.max(0, Math.min(10, Number(e.target.value) || 0)))
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.maxInterruptsHint"))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-stall" }, controller.t("settings.longRunThreshold")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-stall",
      type: "number",
      className: "dc-input",
      min: 1,
      max: 120,
      disabled: !writable,
      value: value.longRunThresholdMinutes,
      onChange: (e) => edit("longRunThresholdMinutes", Math.max(1, Math.min(120, Number(e.target.value) || 1)))
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.longRunHint")))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-divider" }), /* @__PURE__ */ import_react7.default.createElement(
    ToggleRow,
    {
      id: "dc-open-c3",
      label: controller.t("settings.openOnCritical"),
      hint: controller.t("settings.openOnCriticalHint"),
      checked: value.openOnCritical,
      disabled: !writable,
      onChange: (checked) => edit("openOnCritical", checked)
    }
  ), /* @__PURE__ */ import_react7.default.createElement(
    ToggleRow,
    {
      id: "dc-sound-on",
      label: controller.t("settings.soundEnabled"),
      hint: controller.t("settings.soundEnabledHint"),
      checked: value.soundEnabled,
      disabled: !writable,
      onChange: (checked) => edit("soundEnabled", checked)
    }
  ), /* @__PURE__ */ import_react7.default.createElement(
    ToggleRow,
    {
      id: "dc-title-badge",
      label: controller.t("settings.tabTitleBadge"),
      checked: value.tabTitleBadge,
      disabled: !writable,
      onChange: (checked) => edit("tabTitleBadge", checked)
    }
  ), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-divider" }), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-milestone" }, controller.t("settings.milestoneCompletion")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-milestone",
      type: "number",
      className: "dc-input",
      min: 0,
      max: 240,
      disabled: !writable,
      value: value.milestoneCompletionMinutes,
      onChange: (e) => edit("milestoneCompletionMinutes", Math.max(0, Math.min(240, Number(e.target.value) || 0)))
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.milestoneCompletionHint")))), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.quietGroup")), /* @__PURE__ */ import_react7.default.createElement(
    ToggleRow,
    {
      id: "dc-quiet-on",
      label: controller.t("settings.quietEnabled"),
      hint: controller.t("settings.quietEnabledHint"),
      checked: value.quietHours.enabled,
      disabled: !writable,
      onChange: (checked) => edit("quietHours", { ...value.quietHours, enabled: checked })
    }
  ), value.quietHours.enabled && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-subfields" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-quiet-start" }, controller.t("settings.quietStart")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-quiet-start",
      type: "time",
      className: "dc-input",
      disabled: !writable,
      value: value.quietHours.start,
      onChange: (e) => edit("quietHours", { ...value.quietHours, start: e.target.value })
    }
  )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-quiet-end" }, controller.t("settings.quietEnd")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-quiet-end",
      type: "time",
      className: "dc-input",
      disabled: !writable,
      value: value.quietHours.end,
      onChange: (e) => edit("quietHours", { ...value.quietHours, end: e.target.value })
    }
  ))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-quiet-tz" }, controller.t("settings.quietTimeZone")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-quiet-tz",
      type: "text",
      className: "dc-input dc-mono",
      placeholder: "Asia/Shanghai",
      disabled: !writable,
      value: value.quietHours.timeZone ?? "",
      onChange: (e) => edit("quietHours", { ...value.quietHours, timeZone: e.target.value.trim() })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.quietTimeZoneHint"))))), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.webhookGroup")), /* @__PURE__ */ import_react7.default.createElement("p", { className: "dc-card-desc" }, controller.t("settings.webhookDesc")), clientState.snapshot?.status.delivery.webhook.lastOutcome === "error" && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-error" }, controller.t("health.webhookError", {
    error: clientState.snapshot.status.delivery.webhook.lastError ?? (clientState.snapshot.status.delivery.webhook.lastStatusCode ? `HTTP ${clientState.snapshot.status.delivery.webhook.lastStatusCode}` : "error")
  })), /* @__PURE__ */ import_react7.default.createElement(
    ToggleRow,
    {
      id: "dc-wh-on",
      label: controller.t("settings.webhookEnabled"),
      hint: !value.webhook.enabled && value.webhook.url ? controller.t("settings.webhookConfiguredHint") : void 0,
      checked: value.webhook.enabled,
      disabled: !writable,
      onChange: (checked) => edit("webhook", { ...value.webhook, enabled: checked })
    }
  ), value.webhook.enabled && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-subfields" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-fmt" }, controller.t("settings.webhookFormat")), /* @__PURE__ */ import_react7.default.createElement(
    "select",
    {
      id: "dc-wh-fmt",
      className: "dc-select",
      disabled: !writable,
      value: value.webhook.format,
      onChange: (e) => edit("webhook", { ...value.webhook, format: e.target.value })
    },
    WEBHOOK_FORMAT_OPTIONS.map(([fmt, labelKey]) => /* @__PURE__ */ import_react7.default.createElement("option", { key: fmt, value: fmt }, controller.t(labelKey)))
  )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-levels" }, controller.t("settings.webhookLevels")), /* @__PURE__ */ import_react7.default.createElement(
    "select",
    {
      id: "dc-wh-levels",
      className: "dc-select",
      disabled: !writable,
      value: value.webhook.levels,
      onChange: (e) => edit("webhook", { ...value.webhook, levels: e.target.value })
    },
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "C3" }, controller.t("settings.webhookLevelsC3")),
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "C2+" }, controller.t("settings.webhookLevelsC2"))
  ))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-url" }, controller.t("settings.webhookUrl")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-wh-url",
      type: "url",
      className: "dc-input dc-mono",
      placeholder: "https://open.feishu.cn/open-apis/bot/v2/hook/...",
      disabled: !writable,
      value: value.webhook.url,
      onChange: (e) => {
        let nextUrl = e.target.value.trim(), urlChanged = nextUrl !== value.webhook.url;
        edit("webhook", { ...value.webhook, url: nextUrl, ...urlChanged ? { secret: "" } : {} });
      }
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.webhookUrlHint"))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-secret" }, controller.t("settings.webhookSecret")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-wh-secret",
      type: "password",
      className: "dc-input dc-mono",
      disabled: !writable,
      value: value.webhook.secret,
      onChange: (e) => edit("webhook", { ...value.webhook, secret: e.target.value })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.webhookSecretHint"))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-delay" }, controller.t("settings.webhookDelay")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-wh-delay",
      type: "number",
      className: "dc-input",
      min: 0,
      max: 60,
      disabled: !writable,
      value: value.webhook.escalationDelayMinutes,
      onChange: (e) => edit("webhook", { ...value.webhook, escalationDelayMinutes: Math.max(0, Math.min(60, Number(e.target.value) || 0)) })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.webhookDelayHint")))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-second-delay" }, controller.t("settings.webhookSecondDelay")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-wh-second-delay",
      type: "number",
      className: "dc-input",
      min: 0,
      max: 120,
      disabled: !writable,
      value: value.webhook.secondEscalationMinutes,
      onChange: (e) => edit("webhook", { ...value.webhook, secondEscalationMinutes: Math.max(0, Math.min(120, Number(e.target.value) || 0)) })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("span", { className: "dc-field-hint" }, controller.t("settings.webhookSecondDelayHint"))), /* @__PURE__ */ import_react7.default.createElement(
    ToggleRow,
    {
      id: "dc-wh-ws-label",
      label: controller.t("settings.webhookIncludeWorkspace"),
      hint: controller.t("settings.webhookIncludeWorkspaceHint"),
      checked: value.webhook.includeWorkspaceLabel,
      disabled: !writable,
      onChange: (checked) => edit("webhook", { ...value.webhook, includeWorkspaceLabel: checked })
    }
  ), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-actions", style: { marginBottom: 0 } }, /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-sm",
      disabled: testingWebhook || !value.webhook.url,
      onClick: () => {
        handleTestWebhook();
      }
    },
    controller.t(testingWebhook ? "settings.webhookTesting" : "settings.webhookTest")
  ), webhookTest && /* @__PURE__ */ import_react7.default.createElement("span", { className: `dc-banner ${webhookTest.ok ? "is-ok" : "is-error"}`, style: { padding: "4px 10px" } }, webhookTest.ok ? controller.t("settings.webhookTestOk") : controller.t("settings.webhookTestFail", { error: webhookTest.error ?? "error" }))))), /* @__PURE__ */ import_react7.default.createElement("details", { className: "dc-card dc-details-card" }, /* @__PURE__ */ import_react7.default.createElement("summary", { className: "dc-details-summary" }, /* @__PURE__ */ import_react7.default.createElement(ChevronRightIcon, { size: 14, className: "dc-details-chevron" }), /* @__PURE__ */ import_react7.default.createElement("span", null, controller.t("settings.advancedGroup"))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2 dc-details-body" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-dedupe" }, controller.t("settings.dedupeWindow")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-dedupe",
      type: "number",
      className: "dc-input",
      min: 0,
      max: 120,
      disabled: !writable,
      value: value.dedupeWindowMinutes,
      onChange: (e) => edit("dedupeWindowMinutes", Math.max(0, Math.min(120, Number(e.target.value) || 0)))
    }
  )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-bundle" }, controller.t("settings.bundleWindow")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-bundle",
      type: "number",
      className: "dc-input",
      min: 0,
      max: 900,
      disabled: !writable,
      value: value.bundleWindowSeconds,
      onChange: (e) => edit("bundleWindowSeconds", Math.max(0, Math.min(900, Number(e.target.value) || 0)))
    }
  )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-subagent" }, controller.t("settings.subagentPressure")), /* @__PURE__ */ import_react7.default.createElement(
    "select",
    {
      id: "dc-subagent",
      className: "dc-select",
      disabled: !writable,
      value: value.subagentPressure,
      onChange: (e) => edit("subagentPressure", e.target.value)
    },
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "relaxed" }, controller.t("settings.subagentRelaxed")),
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "standard" }, controller.t("settings.subagentStandard")),
    /* @__PURE__ */ import_react7.default.createElement("option", { value: "strict" }, controller.t("settings.subagentStrict"))
  )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-max-items" }, controller.t("settings.maxInboxItems")), /* @__PURE__ */ import_react7.default.createElement(
    "input",
    {
      id: "dc-max-items",
      type: "number",
      className: "dc-input",
      min: 50,
      max: 500,
      disabled: !writable,
      value: value.maxInboxItems,
      onChange: (e) => edit("maxInboxItems", Math.max(50, Math.min(500, Number(e.target.value) || 50)))
    }
  )))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-settings-actions" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-settings-actions-left" }, /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-primary",
      disabled: !writable || !draft.dirty || draft.saving,
      onClick: () => {
        handleSave();
      }
    },
    controller.t(draft.saving ? "settings.saving" : "settings.save")
  ), draft.dirty && /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn",
      disabled: draft.saving,
      onClick: () => {
        draft.discard(), setTick((n) => n + 1);
      }
    },
    controller.t("settings.discard")
  )), /* @__PURE__ */ import_react7.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-btn is-ghost",
      disabled: !writable || draft.saving,
      onClick: () => {
        draft.reset(), setTick((n) => n + 1);
      }
    },
    controller.t("settings.reset")
  )));
}

// src/client/session-panel.tsx
var import_react8 = __toESM(require("react"), 1);
function isItemMuted(item, now) {
  if (item.status === "muted") return !0;
  if (item.mutedUntil === void 0) return !1;
  let until = Date.parse(item.mutedUntil);
  return Number.isFinite(until) && until > now;
}
function selectSessionPanelSourceItems(snapshot, sessionId, now = Date.now()) {
  if (!snapshot || !sessionId) return [];
  let seen = /* @__PURE__ */ new Set(), result = [], consider = (item) => {
    if (item.sessionId !== sessionId || seen.has(item.id)) return;
    let muted = isItemMuted(item, now);
    !((item.status === "open" || item.status === "seen") && (item.level === "C3" || item.level === "C2")) && !muted || (seen.add(item.id), result.push(item));
  };
  for (let item of snapshot.inbox) consider(item);
  for (let item of snapshot.activity ?? []) consider(item);
  return result.sort((a, b) => {
    let aMuted = isItemMuted(a, now) ? 1 : 0, bMuted = isItemMuted(b, now) ? 1 : 0;
    if (aMuted !== bMuted) return aMuted - bMuted;
    let levelDiff = Number(b.level.slice(1)) - Number(a.level.slice(1));
    return levelDiff !== 0 ? levelDiff : Date.parse(a.occurredAt) - Date.parse(b.occurredAt);
  });
}
function panelStatusForItem(item, muted) {
  return muted ? "inactive" : item.level === "C3" ? "attention" : "failed";
}
function buildSessionPanelItems(snapshot, sessionId, controller, now = Date.now()) {
  let source = selectSessionPanelSourceItems(snapshot, sessionId, now);
  return source.length === 0 ? [] : source.map((item) => {
    let muted = isItemMuted(item, now), reason = controller.formatReason(item), parsedTime = Date.parse(item.lastReminderAt ?? item.occurredAt), suggestion = controller.formatSuggestion(item);
    return {
      id: item.id,
      status: panelStatusForItem(item, muted),
      text: muted ? `${controller.t("panel.mutedPrefix")} \xB7 ${reason}` : reason,
      time: Number.isFinite(parsedTime) ? parsedTime : null,
      action: {
        kind: "goto",
        onClick: () => controller.openMainPanel(item.id)
      },
      details: {
        title: reason,
        statusText: muted ? controller.t("state.muted") : controller.t(item.level === "C3" ? "level.C3" : "level.C2"),
        ...suggestion ? { description: [suggestion] } : {}
      },
      weight: item.level === "C3" ? 3 : 2
    };
  });
}
var EMPTY_ITEMS = Object.freeze([]);
function createSessionPanelObservable(controller, sessionId) {
  let lastRevision, lastLocale, cached = EMPTY_ITEMS, compute = () => {
    let state = controller.getSnapshot(), rev = state.snapshot?.revision;
    if (rev === lastRevision && state.locale === lastLocale) return cached;
    lastRevision = rev, lastLocale = state.locale;
    let next = buildSessionPanelItems(state.snapshot, sessionId, controller);
    return cached = next.length === 0 ? EMPTY_ITEMS : next, cached;
  };
  return {
    getSnapshot: compute,
    subscribe: (listener) => {
      let prevSig = JSON.stringify(compute().map((i) => [i.id, i.status, i.text, i.time]));
      return controller.subscribe(() => {
        let nextItems = compute(), nextSig = JSON.stringify(nextItems.map((i) => [i.id, i.status, i.text, i.time]));
        nextSig !== prevSig && (prevSig = nextSig, listener());
      });
    }
  };
}
function SessionPanelItemActions({ itemId, controller }) {
  let state = (0, import_react8.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  if (!itemId || !state.snapshot) return null;
  let item = [...state.snapshot.inbox, ...state.snapshot.activity ?? []].find((entry) => entry.id === itemId);
  if (!item) return null;
  let muted = isItemMuted(item, Date.now()), label = controller.t(muted ? "action.unmute" : "action.mute1h");
  return /* @__PURE__ */ import_react8.default.createElement(
    "button",
    {
      type: "button",
      className: "dc-panel-action-btn",
      "data-deepcanary-panel-mute": muted ? "unmute" : "mute",
      "aria-label": label,
      title: label,
      onClick: (event) => {
        event.stopPropagation(), controller.performAction(item.id, muted ? "unmute" : "mute");
      }
    },
    muted ? /* @__PURE__ */ import_react8.default.createElement(BellIcon, { size: 13 }) : /* @__PURE__ */ import_react8.default.createElement(BellOffIcon, { size: 13 })
  );
}

// src/client/index.tsx
var LOCALE_NS = "deepcanary", name = "dsh-deepcanary", inject = ["slots", "locale", "configForms", "sessions", "layout"];
function SidebarPanelIcon({ controller, size = 16 }) {
  let pending = ((0, import_react9.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot).snapshot?.inbox ?? []).filter((item) => item.level === "C3" || item.level === "C2"), c3 = pending.some((item) => item.level === "C3");
  return /* @__PURE__ */ import_react9.default.createElement("span", { style: { position: "relative", display: "inline-flex", alignItems: "center" } }, /* @__PURE__ */ import_react9.default.createElement(CanaryMarkIcon, { size }), pending.length > 0 && /* @__PURE__ */ import_react9.default.createElement(
    "span",
    {
      className: `dc-row-dot-ambient ${c3 ? "is-C3" : "is-C2"}`,
      style: { position: "absolute", top: -2, right: -3, width: 6, height: 6 }
    }
  ));
}
function MainWorkspaceEntry({
  controller,
  useDocumentViewport,
  useMobile
}) {
  return /* @__PURE__ */ import_react9.default.createElement(
    InboxWorkspace,
    {
      controller,
      variant: "main",
      ...useDocumentViewport === void 0 ? {} : { useDocumentViewport },
      ...useMobile === void 0 ? {} : { useMobile }
    }
  );
}
function SettingsIconEntry({ size = 16 }) {
  return /* @__PURE__ */ import_react9.default.createElement(CanaryMarkIcon, { size });
}
function apply(rawCtx) {
  let ctx = rawCtx, controller = new CanaryController(ctx), namespace = DEFAULT_SETTINGS_NAMESPACE, configForm = ctx.configForms.get(namespace);
  ctx.effect(() => (controller.start(), () => controller.dispose()), "deepcanary: client controller"), ctx.effect(() => ctx.locale?.register?.(LOCALE_NS, { zh, en }), "deepcanary: locales"), ctx.inject?.(["uiSession", "uiSession.sessionStatus"], (scoped) => {
    controller.attachUiSession(scoped.uiSession), scoped.effect(() => () => controller.attachUiSession(void 0), "deepcanary: uiSession ref");
  }), ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: "deepcanary",
    order: 45,
    locale: LOCALE_NS,
    label: () => controller.t("nav.panelLabel"),
    inject: () => ({ controller })
  }, SidebarPanelIcon)), ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: "deepcanary",
    locale: LOCALE_NS,
    inject: () => ({ controller })
  }, MainWorkspaceEntry)), ctx.slots.inject("sidebar.footer.action", () => ctx.slots.register({
    name: "sidebar.footer.action",
    id: "deepcanary-trigger",
    order: 40,
    locale: LOCALE_NS,
    inject: () => ({ controller })
  }, QuickPeekTrigger)), ctx.slots.inject("shell.overlay", () => ctx.slots.register({
    name: "shell.overlay",
    id: "deepcanary-drawer",
    locale: LOCALE_NS,
    inject: () => ({ controller })
  }, QuickPeekDrawer)), ctx.slots.inject("sidebar.session.row.trailing", () => ctx.slots.register({
    name: "sidebar.session.row.trailing",
    id: "deepcanary-row-trailing",
    order: 20,
    locale: LOCALE_NS,
    inject: () => ({ controller })
  }, SessionRowTrailingIndicator)), ctx.slots.inject("sidebar.session.row.hover", () => ctx.slots.register({
    name: "sidebar.session.row.hover",
    id: "deepcanary-row-hover",
    order: 40,
    locale: LOCALE_NS,
    inject: () => ({ controller })
  }, SessionRowHoverSummary)), ctx.inject?.(["sessionPanelActivities"], (scoped) => {
    let activities = scoped.sessionPanelActivities;
    typeof activities?.register == "function" && scoped.effect(() => activities.register({
      id: "deepcanary",
      title: () => controller.t("brand.name"),
      order: 120,
      showOnIsland: !1,
      observe: (sessionId) => createSessionPanelObservable(controller, sessionId)
    }), "deepcanary: session panel activity");
  }), ctx.slots.inject("conversation.session.panel.activity.item.actions", () => ctx.slots.register({
    name: "conversation.session.panel.activity.item.actions",
    key: "deepcanary",
    locale: LOCALE_NS,
    inject: () => ({ controller })
  }, SessionPanelItemActions)), typeof ctx.configForms.whileServed == "function" ? ctx.effect(() => ctx.configForms.whileServed([namespace], () => ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: namespace,
    order: 65,
    label: () => "DeepCanary",
    locale: LOCALE_NS,
    inject: () => ({ controller, configForm })
  }, SettingsSection))), "deepcanary: settings section") : ctx.slots.inject("settings.section", () => ctx.slots.register({
    name: "settings.section",
    id: namespace,
    order: 65,
    label: () => "DeepCanary",
    locale: LOCALE_NS,
    inject: () => ({ controller, configForm })
  }, SettingsSection)), ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
    name: "settings.section.icon",
    id: namespace
  }, SettingsIconEntry)), ctx.inject?.(["contextMenus"], (scoped) => {
    let menus = scoped.contextMenus;
    typeof menus?.register == "function" && scoped.effect(() => menus.register({
      id: "deepcanary.session",
      target: "session",
      order: 60,
      resolve: (target, signal) => signal?.aborted ? [] : [{
        id: "deepcanary.inspect",
        label: controller.t("contextMenu.openInbox"),
        run: () => {
          let sid = target?.sessionId, match = sid ? controller.highestPendingForSession(sid) : void 0;
          controller.openMainPanel(match?.id);
        }
      }]
    }), "deepcanary: session context menu");
  });
}

      return module.exports;
    }
  });
})();
