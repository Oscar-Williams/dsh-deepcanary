window.__ModuleLoader__.load({
  id: "dsh-deepcanary",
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
  var import_react8 = __toESM(require("react"), 1);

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

  // src/client/styles/inbox.css.ts
  var DEEPCANARY_STYLE_ID = "dsh-deepcanary-styles-v2", deepcanaryCss = `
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

  /* Lightweight slide-over quick-peek drawer */
  .dc-drawer-backdrop {
    position: fixed;
    inset: 0;
    z-index: 35;
    pointer-events: none;
  }
  .dc-drawer {
    position: fixed;
    top: 12px;
    right: 12px;
    bottom: 12px;
    width: min(440px, calc(100vw - 24px));
    max-width: calc(100vw - 24px);
    z-index: 36;
    pointer-events: auto;
    display: flex;
    flex-direction: column;
    background: var(--dc-surface-elevated);
    border: 1px solid var(--dc-border-strong);
    border-radius: 12px;
    box-shadow: 0 12px 36px rgba(0, 0, 0, 0.18);
    overflow: hidden;
    animation: dc-slide-in 150ms cubic-bezier(0.2, 0, 0, 1);
  }
  body[data-ds-dark-theme] .dc-drawer {
    box-shadow: 0 16px 42px rgba(0, 0, 0, 0.55);
  }
  @keyframes dc-slide-in {
    from { opacity: 0; transform: translateX(12px); }
    to { opacity: 1; transform: translateX(0); }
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
  .dc-header-title {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .dc-header-title h1, .dc-header-title h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--dc-text);
    white-space: nowrap;
  }
  .dc-header-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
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
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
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
    max-width: 260px;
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
    padding: 0 9px;
    border-radius: 999px;
    border: 1px solid var(--dc-border);
    background: transparent;
    color: var(--dc-text-2);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }
  .dc-chip:hover { background: var(--dc-hover); color: var(--dc-text); }
  .dc-chip[aria-pressed="true"] {
    border-color: color-mix(in srgb, var(--dc-accent) 45%, transparent);
    background: color-mix(in srgb, var(--dc-accent) 12%, transparent);
    color: var(--dc-accent);
  }

  /* Split body */
  .dc-body {
    display: flex;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    container-type: inline-size;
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
  .dc-btn:disabled { opacity: 0.5; cursor: not-allowed; }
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
    height: 26px;
    padding: 0 8px;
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
  }
  .dc-icon-btn:hover { background: var(--dc-hover); color: var(--dc-text); }

  /* Snooze dropdown */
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
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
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

  /* Timeline & Disclosure */
  .dc-section-title {
    margin: 0 0 10px;
    font-size: 12px;
    font-weight: 600;
    color: var(--dc-text-3);
    text-transform: uppercase;
    letter-spacing: 0.03em;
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

  /* Empty & Footer */
  .dc-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 40px 24px;
    color: var(--dc-text-2);
    gap: 8px;
    height: 100%;
  }
  .dc-empty h3 {
    margin: 0;
    font-size: 14.5px;
    font-weight: 600;
    color: var(--dc-text);
  }
  .dc-empty p {
    margin: 0;
    max-width: 320px;
    font-size: 13px;
    color: var(--dc-text-2);
  }

  .dc-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 16px;
    border-top: 1px solid var(--dc-border);
    background: var(--dc-surface);
    font-size: 12px;
    color: var(--dc-text-3);
    flex-shrink: 0;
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
  }
  .dc-health-pill:hover { background: var(--dc-hover); color: var(--dc-text); }
  .dc-health-panel {
    width: 280px;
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
    max-width: 720px;
    display: grid;
    gap: 20px;
    padding: 4px 0 24px;
    color: var(--dc-text);
  }
  .dc-settings-head h2 {
    margin: 0 0 4px;
    font-size: 18px;
    font-weight: 600;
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
    padding: 12px;
    border-radius: 10px;
    border: 1px solid var(--dc-border);
    background: var(--dc-surface);
    color: var(--dc-text);
    cursor: pointer;
    text-align: left;
    transition: border-color 120ms ease, background-color 120ms ease;
  }
  .dc-preset-card:hover { background: var(--dc-hover); }
  .dc-preset-card[aria-pressed="true"] {
    border-color: var(--dc-accent);
    background: color-mix(in srgb, var(--dc-accent) 8%, transparent);
  }
  .dc-preset-card strong { font-size: 13.5px; font-weight: 600; }
  .dc-preset-card span { font-size: 12px; color: var(--dc-text-2); }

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
    font-size: 14px;
    font-weight: 600;
  }
  .dc-card-desc {
    margin: -8px 0 0;
    font-size: 12.5px;
    color: var(--dc-text-2);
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
    gap: 6px;
  }
  .dc-field label, .dc-field-stack label {
    font-size: 13px;
    font-weight: 500;
    color: var(--dc-text);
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
    gap: 12px;
  }
  @media (max-width: 520px) {
    .dc-grid-2 { grid-template-columns: 1fr; }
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

  @media (forced-colors: active) {
    .dc-root, .dc-drawer, .dc-card, .dc-btn, .dc-row {
      border-color: CanvasText;
    }
    .dc-row[aria-selected="true"]::before {
      background: Highlight;
    }
  }
  `;
  function ensureDeepCanaryStyles() {
    if (typeof document > "u" || document.getElementById(DEEPCANARY_STYLE_ID)) return;
    let style = document.createElement("style");
    style.id = DEEPCANARY_STYLE_ID, style.textContent = deepcanaryCss, document.head.appendChild(style);
  }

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
  function handleNotificationClick(notification, id, focus, open, openSession, navigate, url, sessionId) {
    focus();
    let hasNativeSessionTarget = sessionId !== void 0 && openSession !== void 0, openedSession = sessionId !== void 0 && openSession !== void 0 ? openSession(sessionId) : !1;
    open(id), !hasNativeSessionTarget && !openedSession && navigate !== void 0 && url !== void 0 && navigate(url), notification.close();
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
      let workspace = ctx.get?.("uiWorkspace") ?? ctx.uiWorkspace;
      return workspace !== null && typeof workspace == "object" && "openSession" in workspace && typeof workspace.openSession == "function" ? (workspace.openSession(sessionId), !0) : typeof ctx.sessions.open != "function" ? !1 : (ctx.sessions.open(sessionId), !0);
    } catch {
      return !1;
    }
  }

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
    "brand.subtitle": "\u4EFB\u52A1\u6536\u4EF6\u7BB1\u4E0E\u5B9E\u65F6\u63D0\u9192",
    "nav.panelLabel": "DeepCanary",
    "nav.quickPeek": "\u6253\u5F00 DeepCanary \u901F\u89C8",
    "nav.openMainPanel": "\u5728\u4E3B\u9762\u677F\u6253\u5F00",
    "nav.closeDrawer": "\u5173\u95ED\u901F\u89C8",
    "nav.openSettings": "\u63D0\u9192\u8BBE\u7F6E",
    "tabs.pending": "\u5F85\u5904\u7406",
    "tabs.scheduled": "\u7A0D\u540E",
    "tabs.activity": "\u52A8\u6001",
    "filter.all": "\u5168\u90E8",
    "filter.c3": "\u4EC5\u963B\u585E C3",
    "filter.c2": "\u4EC5\u5F02\u5E38 C2",
    "filter.searchPlaceholder": "\u641C\u7D22\u4EFB\u52A1\u3001\u5DE5\u4F5C\u533A\u6216\u5DE5\u5177\u2026",
    "filter.clearActivity": "\u6E05\u7A7A\u52A8\u6001",
    "level.C3": "\u963B\u585E\u5F85\u529E",
    "level.C2": "\u5F02\u5E38\u6392\u67E5",
    "level.C1": "\u5E38\u89C4\u52A8\u6001",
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
    "time.waitingMinutes": "\u7B49\u5F85 {n} \u5206\u949F",
    "time.waitingHours": "\u7B49\u5F85 {n} \u5C0F\u65F6",
    "time.snoozedUntil": "\u5C06\u4E8E {time} \u518D\u63D0\u9192",
    "action.answerQuestion": "\u7B54\u590D\u95EE\u9898",
    "action.handleApproval": "\u5904\u7406\u5BA1\u6279",
    "action.inspectFailure": "\u68C0\u67E5\u5931\u8D25",
    "action.viewResult": "\u67E5\u770B\u6210\u679C",
    "action.openSession": "\u6253\u5F00\u4F1A\u8BDD",
    "action.backToParent": "\u56DE\u5230\u4E3B\u4F1A\u8BDD",
    "action.acknowledge": "\u6807\u4E3A\u5DF2\u5904\u7406",
    "action.snooze": "\u7A0D\u540E\u63D0\u9192",
    "action.unsnooze": "\u7ACB\u5373\u6062\u590D",
    "action.mute1h": "\u9759\u9ED8 1 \u5C0F\u65F6",
    "action.unmute": "\u53D6\u6D88\u9759\u9ED8",
    "action.suppressType": "\u4E0D\u518D\u63D0\u9192\u6B64\u7C7B\u52A8\u6001",
    "action.refresh": "\u5237\u65B0\u72B6\u6001",
    "action.enableBrowserNotif": "\u5F00\u542F\u7CFB\u7EDF\u901A\u77E5",
    "action.targetUnavailable": "\u539F\u4F1A\u8BDD\u5DF2\u5173\u95ED\uFF0C\u4EC5\u53EF\u67E5\u9605\u6458\u8981",
    "snooze.5m": "5 \u5206\u949F\u540E",
    "snooze.15m": "15 \u5206\u949F\u540E",
    "snooze.30m": "30 \u5206\u949F\u540E",
    "snooze.60m": "1 \u5C0F\u65F6\u540E",
    "snooze.tomorrow": "\u660E\u5929 09:00",
    "detail.emptyTitle": "\u9009\u62E9\u4E00\u6761\u4EFB\u52A1\u67E5\u770B\u8BE6\u60C5",
    "detail.emptyBody": "\u6709\u9700\u8981\u5BA1\u6279\u3001\u56DE\u7B54\u6216\u6392\u67E5\u7684\u4E8B\u9879\u4F1A\u7B2C\u4E00\u65F6\u95F4\u51FA\u73B0\u5728\u5DE6\u4FA7\u5217\u8868\u3002",
    "detail.metaSource": "\u6765\u6E90\u7C7B\u578B",
    "detail.metaState": "\u5F53\u524D\u72B6\u6001",
    "detail.metaTool": "\u5173\u8054\u5DE5\u5177\u4E0E\u8BA1\u6570",
    "detail.metaTime": "\u6700\u8FD1\u66F4\u65B0",
    "detail.timelineTitle": "\u8FD1\u671F\u53D8\u5316",
    "detail.evidenceDisclosure": "\u67E5\u770B\u5224\u5B9A\u4F9D\u636E",
    "detail.evidenceRule": "\u547D\u4E2D\u89C4\u5219",
    "detail.evidenceAuthority": "\u6765\u6E90\u7EA7\u522B",
    "detail.evidenceDelivery": "\u6295\u9012\u52A8\u4F5C",
    "detail.noToolDetail": "\u65E0\u5DE5\u5177\u5931\u8D25\u8BB0\u5F55",
    "detail.bundleCount": "\u5DF2\u5F52\u5E76 {n} \u6761\u76F8\u5173\u4E8B\u4EF6",
    "detail.shortcutsHint": "\u5FEB\u6377\u952E\uFF1AJ/K \u5207\u6362 \xB7 Enter \u6253\u5F00 \xB7 E \u5DF2\u5904\u7406 \xB7 S \u7A0D\u540E \xB7 / \u641C\u7D22",
    "state.open": "\u5F85\u5904\u7406",
    "state.seen": "\u5DF2\u67E5\u770B",
    "state.acknowledged": "\u5DF2\u5904\u7406",
    "state.snoozed": "\u5DF2\u5EF6\u540E",
    "state.muted": "\u5DF2\u9759\u9ED8",
    "state.recovered": "\u5DF2\u6062\u590D",
    "state.expired": "\u5DF2\u8FC7\u671F",
    "empty.pendingTitle": "\u5F53\u524D\u6CA1\u6709\u9700\u8981\u4F60\u4ECB\u5165\u7684\u4EFB\u52A1",
    "empty.pendingBody": "\u6B63\u5E38\u8FD0\u884C\u4E2D\u7684\u4F1A\u8BDD\u4F1A\u4FDD\u6301\u5B89\u9759\uFF0C\u9047\u5230\u5BA1\u6279\u3001\u63D0\u95EE\u6216\u8FDE\u7EED\u5931\u8D25\u65F6\u4F1A\u81EA\u52A8\u63D0\u9192\u3002",
    "empty.scheduledTitle": "\u6CA1\u6709\u7A0D\u540E\u63D0\u9192",
    "empty.scheduledBody": "\u9009\u62E9\u4EFB\u610F\u5F85\u529E\u70B9\u51FB\u201C\u7A0D\u540E\u63D0\u9192\u201D\uFF0C\u5230\u671F\u540E\u4F1A\u6309\u5F53\u524D\u7B56\u7565\u91CD\u65B0\u6D6E\u73B0\u3002",
    "empty.activityTitle": "\u6682\u65E0\u8FD1\u671F\u52A8\u6001",
    "empty.activityBody": "\u4EFB\u52A1\u6B63\u5E38\u5B8C\u6210\u3001\u4E3B\u52A8\u505C\u6B62\u4E0E\u4E0A\u4E0B\u6587\u538B\u7F29\u8BB0\u5F55\u4F1A\u5F52\u6863\u5728\u8FD9\u91CC\u3002",
    "empty.searchTitle": "\u672A\u627E\u5230\u5339\u914D\u4E8B\u9879",
    "empty.searchBody": "\u5C1D\u8BD5\u66F4\u6362\u5173\u952E\u8BCD\u6216\u6E05\u9664\u7B5B\u9009\u6761\u4EF6\u3002",
    "health.ok": "\u5B9E\u65F6\u76D1\u542C\u4E2D",
    "health.polling": "\u8F6E\u8BE2\u540C\u6B65\u4E2D",
    "health.degraded": "\u8FDE\u63A5\u5F02\u5E38",
    "health.writeFailed": "\u72B6\u6001\u5199\u5165\u5931\u8D25",
    "health.sessionsCount": "{n} \u4E2A\u6D3B\u52A8\u4F1A\u8BDD",
    "health.sseLabel": "\u63A8\u9001\u901A\u9053",
    "health.sseLive": "SSE \u5B9E\u65F6\u8FDE\u63A5",
    "health.sseFallback": "\u8F6E\u8BE2\u56DE\u9000",
    "health.notifLabel": "\u7CFB\u7EDF\u901A\u77E5",
    "health.notifGranted": "\u5DF2\u6388\u6743",
    "health.notifDefault": "\u5F85\u6388\u6743",
    "health.notifDenied": "\u5DF2\u88AB\u62E6\u622A",
    "health.notifInsecure": "\u5F53\u524D\u975E\u5B89\u5168\u4E0A\u4E0B\u6587",
    "health.webhookLabel": "\u79BB\u684C\u63A8\u9001",
    "health.webhookOn": "\u5DF2\u542F\u7528",
    "health.webhookOff": "\u672A\u542F\u7528",
    "health.versionLabel": "\u63D2\u4EF6\u7248\u672C",
    "health.budgetLabel": "\u672C\u5C0F\u65F6\u6253\u65AD\u4F59\u91CF",
    "item.reason.HUMAN_APPROVAL_REQUIRED": "\u7B49\u5F85\u4F60\u7684\u5BA1\u6279\u786E\u8BA4",
    "item.reason.HUMAN_QUESTION_PENDING": "\u7B49\u5F85\u4F60\u56DE\u7B54\u95EE\u9898",
    "item.reason.HUMAN_QUESTION_CONTINUED": "\u9650\u65F6\u63D0\u95EE\u5DF2\u8D85\u65F6\uFF0C\u4ECD\u53EF\u8865\u5145\u56DE\u7B54",
    "item.reason.HOST_UNREACHABLE": "\u672C\u5730 DSH \u670D\u52A1\u8FDE\u63A5\u4E2D\u65AD",
    "item.reason.HOST_SUSPECTED_STALL": "\u4EFB\u52A1\u6301\u7EED {idleMinutes} \u5206\u949F\u65E0\u8FDB\u5C55",
    "item.reason.TOOL_FAILURE_LOOP": "\u5DE5\u5177 {toolName} \u8FDE\u7EED\u5931\u8D25 {failureCount} \u6B21",
    "item.reason.NO_MEANINGFUL_PROGRESS": "\u4EFB\u52A1\u957F\u65F6\u95F4\u672A\u4EA7\u751F\u6709\u6548\u63A8\u8FDB",
    "item.reason.SUBAGENT_PRESSURE": "\u5E76\u53D1\u5B50\u4EE3\u7406\u6570\u91CF\u8FBE\u5230 {activeSubagents}",
    "item.reason.CONTEXT_PRESSURE": "\u4F1A\u8BDD\u4E0A\u4E0B\u6587\u6301\u7EED\u627F\u538B",
    "item.reason.COMPACTION_OCCURRED": "\u4F1A\u8BDD\u5DF2\u5B8C\u6210\u4E0A\u4E0B\u6587\u538B\u7F29",
    "item.reason.TASK_COMPLETED": "\u4EFB\u52A1\u5DF2\u5B8C\u6210",
    "item.reason.TURN_COMPLETED_BACKGROUND": "\u4E3B\u8F6E\u6B21\u5DF2\u5B8C\u6210\uFF0C\u4ECD\u6709 {backgroundJobs} \u4E2A\u540E\u53F0\u4EFB\u52A1\u8FD0\u884C",
    "item.reason.SUBTASK_COMPLETED": "\u5B50\u4EFB\u52A1\u5DF2\u5B8C\u6210",
    "item.reason.BACKGROUND_TASK_COMPLETED": "\u540E\u53F0\u4EFB\u52A1\u5DF2\u5B8C\u6210",
    "item.reason.BACKGROUND_TASK_COMPLETED_CATCHUP": "\u79BB\u7EBF\u671F\u95F4\u5B8C\u6210\u7684\u540E\u53F0\u4EFB\u52A1\u5DF2\u8865\u6536",
    "item.reason.BACKGROUND_TASK_FAILED": "\u540E\u53F0\u4EFB\u52A1\u8FD0\u884C\u5931\u8D25",
    "item.reason.BACKGROUND_TASK_FAILED_CATCHUP": "\u79BB\u7EBF\u671F\u95F4\u5931\u8D25\u7684\u540E\u53F0\u4EFB\u52A1\u5DF2\u8865\u6536",
    "item.reason.TASK_FAILED": "\u4EFB\u52A1\u6267\u884C\u5931\u8D25",
    "item.reason.TASK_ABORTED": "\u4EFB\u52A1\u5F02\u5E38\u4E2D\u6B62",
    "item.reason.TASK_CANCELLED_BY_USER": "\u4F60\u5DF2\u624B\u52A8\u505C\u6B62\u8BE5\u4EFB\u52A1",
    "item.reason.COMPLETION_SUSPICIOUS": "\u4EFB\u52A1\u7ED3\u675F\u4F46\u5B58\u5728\u672A\u95ED\u5408\u68C0\u67E5\u9879",
    "item.reason.HOST_STALL_RECOVERED": "\u505C\u6EDE\u4EFB\u52A1\u5DF2\u6062\u590D\u63A8\u8FDB",
    "item.suggestion.HUMAN_APPROVAL_REQUIRED": "\u524D\u5F80\u5BF9\u5E94\u4F1A\u8BDD\u67E5\u770B\u5F85\u5BA1\u6279\u64CD\u4F5C\u5E76\u51B3\u5B9A\u6279\u51C6\u6216\u62D2\u7EDD\u3002",
    "item.suggestion.HUMAN_QUESTION_PENDING": "\u6253\u5F00\u4F1A\u8BDD\u8865\u5145\u4F60\u7684\u9009\u62E9\u6216\u7B54\u590D\u4EE5\u7EE7\u7EED\u6267\u884C\u3002",
    "item.suggestion.HOST_UNREACHABLE": "\u786E\u8BA4 DSH \u670D\u52A1\u8FDB\u7A0B\u4E0E\u672C\u673A\u8FDE\u63A5\u72B6\u6001\u540E\u70B9\u51FB\u5237\u65B0\u3002",
    "item.suggestion.HOST_SUSPECTED_STALL": "\u6253\u5F00\u4F1A\u8BDD\u68C0\u67E5\u5361\u4F4F\u7684\u6B65\u9AA4\uFF0C\u51B3\u5B9A\u7EE7\u7EED\u7B49\u5F85\u6216\u8C03\u6574\u6307\u4EE4\u3002",
    "item.suggestion.TOOL_FAILURE_LOOP": "\u8FDB\u5165\u4F1A\u8BDD\u6838\u67E5\u91CD\u590D\u5931\u8D25\u7684\u5DE5\u5177\u4E0E\u73AF\u5883\u4F9D\u8D56\uFF0C\u907F\u514D\u65E0\u6548\u6D88\u8017\u3002",
    "item.suggestion.NO_MEANINGFUL_PROGRESS": "\u68C0\u67E5\u5F53\u524D\u601D\u8DEF\u662F\u5426\u9677\u5165\u5FAA\u73AF\uFF0C\u5FC5\u8981\u65F6\u8865\u5145\u7EA6\u675F\u3002",
    "item.suggestion.SUBAGENT_PRESSURE": "\u6838\u67E5\u5E76\u884C\u5B50\u4EE3\u7406\u662F\u5426\u6309\u9884\u671F\u6536\u655B\uFF0C\u63D2\u4EF6\u4E0D\u4F1A\u81EA\u52A8\u7EC8\u6B62\u4EFB\u4F55\u4EFB\u52A1\u3002",
    "item.suggestion.CONTEXT_PRESSURE": "\u8003\u8651\u6574\u7406\u5173\u952E\u7ED3\u8BBA\u6216\u5F00\u542F\u65B0\u4F1A\u8BDD\u7EE7\u7EED\u63A8\u8FDB\u3002",
    "item.suggestion.COMPLETION_SUSPICIOUS": "\u590D\u6838\u6700\u7EC8\u8F93\u51FA\u4E0E\u672A\u786E\u8BA4\u4E8B\u9879\u540E\u518D\u9A8C\u6536\u7ED3\u679C\u3002",
    "item.suggestion.TASK_FAILED": "\u6253\u5F00\u5BF9\u5E94\u4F1A\u8BDD\u67E5\u770B\u9519\u8BEF\u4E0A\u4E0B\u6587\u5E76\u51B3\u5B9A\u662F\u5426\u91CD\u8BD5\u3002",
    "item.suggestion.TASK_ABORTED": "\u786E\u8BA4\u4E2D\u6B62\u539F\u56E0\u540E\u51B3\u5B9A\u662F\u5426\u7EE7\u7EED\u4EFB\u52A1\u3002",
    "item.suggestion.HOST_STALL_RECOVERED": "\u4F1A\u8BDD\u5DF2\u6062\u590D\u8F93\u51FA\uFF0C\u6309\u9700\u56DE\u770B\u4E2D\u65AD\u671F\u95F4\u7684\u8FDB\u5C55\u3002",
    "notification.title.HUMAN_APPROVAL_REQUIRED": "DeepCanary \xB7 \u7B49\u5F85\u5BA1\u6279",
    "notification.title.HUMAN_QUESTION_PENDING": "DeepCanary \xB7 \u7B49\u5F85\u56DE\u7B54",
    "notification.title.HOST_UNREACHABLE": "DeepCanary \xB7 \u670D\u52A1\u8FDE\u63A5\u4E2D\u65AD",
    "notification.title.HOST_SUSPECTED_STALL": "DeepCanary \xB7 \u4EFB\u52A1\u7591\u4F3C\u505C\u6EDE",
    "notification.title.TOOL_FAILURE_LOOP": "DeepCanary \xB7 \u5DE5\u5177\u8FDE\u7EED\u5931\u8D25",
    "notification.title.NO_MEANINGFUL_PROGRESS": "DeepCanary \xB7 \u4EFB\u52A1\u65E0\u8FDB\u5C55",
    "notification.title.SUBAGENT_PRESSURE": "DeepCanary \xB7 \u5B50\u4EE3\u7406\u5E76\u53D1\u504F\u9AD8",
    "notification.title.CONTEXT_PRESSURE": "DeepCanary \xB7 \u4E0A\u4E0B\u6587\u627F\u538B",
    "notification.title.TASK_FAILED": "DeepCanary \xB7 \u4EFB\u52A1\u5931\u8D25",
    "notification.title.TASK_ABORTED": "DeepCanary \xB7 \u4EFB\u52A1\u4E2D\u6B62",
    "notification.title.COMPLETION_SUSPICIOUS": "DeepCanary \xB7 \u9700\u590D\u6838\u7ED3\u679C",
    "contextMenu.openInbox": "\u5728 DeepCanary \u4E2D\u67E5\u770B",
    "settings.title": "DeepCanary \u63D0\u9192\u8BBE\u7F6E",
    "settings.subtitle": "\u6309\u573A\u666F\u9009\u62E9\u63D0\u9192\u8282\u594F\uFF0C\u6216\u914D\u7F6E\u79BB\u684C Webhook \u5347\u7EA7\u63A8\u9001\u3002",
    "settings.presetsTitle": "\u5FEB\u6377\u573A\u666F\u9884\u8BBE",
    "settings.presetFocus": "\u4E13\u6CE8\u6A21\u5F0F",
    "settings.presetFocusDesc": "\u4EC5\u63D0\u9192\u5BA1\u6279\u4E0E\u63D0\u95EE",
    "settings.presetBalanced": "\u5E73\u8861\u6A21\u5F0F",
    "settings.presetBalancedDesc": "\u8986\u76D6\u5BA1\u6279\u3001\u63D0\u95EE\u4E0E\u8FDE\u7EED\u5931\u8D25",
    "settings.presetWatch": "\u503C\u5B88\u6A21\u5F0F",
    "settings.presetWatchDesc": "\u66F4\u65E9\u68C0\u6D4B\u505C\u6EDE\u5E76\u914D\u5408\u79BB\u684C\u63A8\u9001",
    "settings.localGroup": "\u672C\u673A\u63D0\u9192\u4E0E\u964D\u566A",
    "settings.notificationLevel": "\u672C\u673A\u6700\u4F4E\u5F39\u7A97\u7EA7\u522B",
    "settings.levelC3": "\u4EC5 C3 \u963B\u585E\u5BA1\u6279\u4E0E\u63D0\u95EE",
    "settings.levelC2": "C2 \u5F02\u5E38\u53CA C3 \u963B\u585E",
    "settings.levelC1": "\u5168\u90E8\u7EA7\u522B\u542B\u666E\u901A\u52A8\u6001",
    "settings.maxInterruptsPerHour": "\u6BCF\u5C0F\u65F6 C2 \u6253\u65AD\u4E0A\u9650",
    "settings.longRunThreshold": "\u957F\u4EFB\u52A1\u505C\u6EDE\u68C0\u67E5\u9608\u503C\uFF0C\u5355\u4F4D\u5206\u949F",
    "settings.openOnCritical": "\u6536\u5230 C3 \u963B\u585E\u65F6\u81EA\u52A8\u5C55\u5F00\u6536\u4EF6\u7BB1",
    "settings.quietGroup": "\u9759\u9ED8\u65F6\u6BB5",
    "settings.quietEnabled": "\u542F\u7528\u9759\u9ED8\u65F6\u6BB5\uFF0C\u671F\u95F4 C3 \u963B\u585E\u4ECD\u4F1A\u63D0\u9192",
    "settings.quietStart": "\u5F00\u59CB\u65F6\u95F4",
    "settings.quietEnd": "\u7ED3\u675F\u65F6\u95F4",
    "settings.quietTimeZone": "IANA \u65F6\u533A\uFF0C\u7559\u7A7A\u5219\u8DDF\u968F\u672C\u673A",
    "settings.webhookGroup": "\u79BB\u684C\u5347\u7EA7\u63A8\u9001",
    "settings.webhookDesc": "\u4EC5\u53D1\u9001\u7EA7\u522B\u3001\u539F\u56E0\u7801\u4E0E\u7B49\u5F85\u65F6\u957F\u7B49\u8131\u654F\u5143\u6570\u636E\uFF0C\u7EDD\u4E0D\u5916\u53D1\u5BF9\u8BDD\u6B63\u6587\u6216\u51ED\u636E\u3002",
    "settings.webhookEnabled": "\u542F\u7528 Webhook \u79BB\u684C\u63A8\u9001",
    "settings.webhookFormat": "\u901A\u9053\u683C\u5F0F",
    "settings.webhookUrl": "\u63A5\u6536\u5730\u5740\uFF0C\u9700\u4F7F\u7528 https://",
    "settings.webhookSecret": "HMAC-SHA256 \u7B7E\u540D\u5BC6\u94A5\uFF0C\u53EF\u9009",
    "settings.webhookDelay": "\u672C\u5730\u672A\u54CD\u5E94\u540E\u5EF6\u8FDF\u63A8\u9001\uFF0C\u5355\u4F4D\u5206\u949F\uFF0C0 \u4E3A\u7ACB\u5373\u53D1\u9001",
    "settings.webhookLevels": "\u63A8\u9001\u8303\u56F4",
    "settings.webhookLevelsC3": "\u4EC5 C3 \u963B\u585E\u4E8B\u9879",
    "settings.webhookLevelsC2": "C3 \u963B\u585E\u4E0E C2 \u5F02\u5E38",
    "settings.webhookTest": "\u53D1\u9001\u8131\u654F\u6D4B\u8BD5\u63A8\u9001",
    "settings.webhookTesting": "\u6B63\u5728\u53D1\u9001\u2026",
    "settings.webhookTestOk": "\u6D4B\u8BD5\u63A8\u9001\u5DF2\u9001\u8FBE",
    "settings.webhookTestFail": "\u53D1\u9001\u5931\u8D25\uFF1A{error}",
    "settings.advancedGroup": "\u9AD8\u7EA7\u53C2\u6570",
    "settings.dedupeWindow": "\u7B49\u6548\u4E8B\u4EF6\u53BB\u91CD\u7A97\u53E3\uFF0C\u5355\u4F4D\u5206\u949F",
    "settings.bundleWindow": "\u76F8\u90BB\u4E8B\u4EF6\u5F52\u5E76\u7A97\u53E3\uFF0C\u5355\u4F4D\u79D2",
    "settings.subagentPressure": "\u5B50\u4EE3\u7406\u5E76\u53D1\u9608\u503C",
    "settings.maxInboxItems": "\u672C\u5730\u6536\u4EF6\u7BB1\u4FDD\u7559\u4E0A\u9650",
    "settings.save": "\u4FDD\u5B58\u66F4\u6539",
    "settings.saving": "\u4FDD\u5B58\u4E2D\u2026",
    "settings.saved": "\u5DF2\u4FDD\u5B58\u5E76\u7ACB\u5373\u751F\u6548",
    "settings.discard": "\u653E\u5F03\u4FEE\u6539",
    "settings.reset": "\u6062\u590D\u9ED8\u8BA4",
    "settings.conflict": "\u914D\u7F6E\u5DF2\u5728\u5176\u4ED6\u7A97\u53E3\u88AB\u4FEE\u6539\uFF0C\u5DF2\u4FDD\u7559\u5F53\u524D\u8349\u7A3F\u3002\u8BF7\u6838\u5BF9\u540E\u91CD\u65B0\u4FDD\u5B58\u6216\u653E\u5F03\u4FEE\u6539\u3002",
    "settings.transportError": "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u4E0E\u5BBF\u4E3B\u8FDE\u63A5\u6B63\u5E38\u540E\u91CD\u8BD5\u3002",
    "settings.readOnly": "\u5F53\u524D\u914D\u7F6E\u4E3A\u53EA\u8BFB\u72B6\u6001\u3002"
  };

  // src/client/locales/en.ts
  var en = {
    "brand.name": "DeepCanary",
    "brand.subtitle": "Task Inbox & Real-Time Alerts",
    "nav.panelLabel": "DeepCanary",
    "nav.quickPeek": "Open DeepCanary Quick Peek",
    "nav.openMainPanel": "Open Full View",
    "nav.closeDrawer": "Close Quick Peek",
    "nav.openSettings": "Alert Settings",
    "tabs.pending": "Pending",
    "tabs.scheduled": "Scheduled",
    "tabs.activity": "Activity",
    "filter.all": "All",
    "filter.c3": "Blocking C3",
    "filter.c2": "Issues C2",
    "filter.searchPlaceholder": "Filter by task, workspace, or tool\u2026",
    "filter.clearActivity": "Clear Activity",
    "level.C3": "Blocking",
    "level.C2": "Attention",
    "level.C1": "Activity",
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
    "time.snoozedUntil": "Reminder at {time}",
    "action.answerQuestion": "Answer Question",
    "action.handleApproval": "Review Approval",
    "action.inspectFailure": "Inspect Failure",
    "action.viewResult": "View Result",
    "action.openSession": "Open Session",
    "action.backToParent": "Main Session",
    "action.acknowledge": "Mark Done",
    "action.snooze": "Snooze",
    "action.unsnooze": "Resume Now",
    "action.mute1h": "Mute 1h",
    "action.unmute": "Unmute",
    "action.suppressType": "Silence This Type",
    "action.refresh": "Refresh",
    "action.enableBrowserNotif": "Enable Notifications",
    "action.targetUnavailable": "Session closed; summary remains available",
    "snooze.5m": "In 5 minutes",
    "snooze.15m": "In 15 minutes",
    "snooze.30m": "In 30 minutes",
    "snooze.60m": "In 1 hour",
    "snooze.tomorrow": "Tomorrow 09:00",
    "detail.emptyTitle": "Select an item to inspect",
    "detail.emptyBody": "Approvals, pending questions, and repeated failures appear here as soon as they need attention.",
    "detail.metaSource": "Source",
    "detail.metaState": "Status",
    "detail.metaTool": "Tool & Count",
    "detail.metaTime": "Updated",
    "detail.timelineTitle": "Recent Changes",
    "detail.evidenceDisclosure": "View Decision Details",
    "detail.evidenceRule": "Matched Rules",
    "detail.evidenceAuthority": "Authority",
    "detail.evidenceDelivery": "Delivery Action",
    "detail.noToolDetail": "No tool failure metadata",
    "detail.bundleCount": "{n} related events grouped",
    "detail.shortcutsHint": "Keys: J/K navigate \xB7 Enter open \xB7 E done \xB7 S snooze \xB7 / search",
    "state.open": "Pending",
    "state.seen": "Viewed",
    "state.acknowledged": "Done",
    "state.snoozed": "Scheduled",
    "state.muted": "Muted",
    "state.recovered": "Recovered",
    "state.expired": "Expired",
    "empty.pendingTitle": "Nothing waiting on you",
    "empty.pendingBody": "Healthy runs stay quiet. Approvals, questions, and repeated failures will surface automatically.",
    "empty.scheduledTitle": "No scheduled reminders",
    "empty.scheduledBody": "Snooze any pending item to bring it back at a later time under your active policy.",
    "empty.activityTitle": "No recent activity",
    "empty.activityBody": "Normal completions, manual stops, and context compactions are archived here.",
    "empty.searchTitle": "No matching items",
    "empty.searchBody": "Try a different keyword or reset the active filter.",
    "health.ok": "Live",
    "health.polling": "Polling",
    "health.degraded": "Degraded",
    "health.writeFailed": "Write failed",
    "health.sessionsCount": "{n} active",
    "health.sseLabel": "Live Stream",
    "health.sseLive": "SSE Connected",
    "health.sseFallback": "Polling Fallback",
    "health.notifLabel": "System Alerts",
    "health.notifGranted": "Allowed",
    "health.notifDefault": "Not enabled",
    "health.notifDenied": "Blocked",
    "health.notifInsecure": "Insecure context",
    "health.webhookLabel": "Webhook",
    "health.webhookOn": "Enabled",
    "health.webhookOff": "Off",
    "health.versionLabel": "Version",
    "health.budgetLabel": "Hourly C2 Budget",
    "item.reason.HUMAN_APPROVAL_REQUIRED": "Approval required to continue",
    "item.reason.HUMAN_QUESTION_PENDING": "Waiting for your answer",
    "item.reason.HUMAN_QUESTION_CONTINUED": "Timed question expired, still answerable",
    "item.reason.HOST_UNREACHABLE": "Local DSH host connection lost",
    "item.reason.HOST_SUSPECTED_STALL": "No progress for {idleMinutes}m",
    "item.reason.TOOL_FAILURE_LOOP": "{toolName} failed {failureCount} times in a row",
    "item.reason.NO_MEANINGFUL_PROGRESS": "Task has stalled without progress",
    "item.reason.SUBAGENT_PRESSURE": "{activeSubagents} active subagents running",
    "item.reason.CONTEXT_PRESSURE": "Session context pressure is elevated",
    "item.reason.COMPACTION_OCCURRED": "Session context compacted",
    "item.reason.TASK_COMPLETED": "Task completed",
    "item.reason.TURN_COMPLETED_BACKGROUND": "Turn finished with {backgroundJobs} background jobs running",
    "item.reason.SUBTASK_COMPLETED": "Subtask completed",
    "item.reason.BACKGROUND_TASK_COMPLETED": "Background job completed",
    "item.reason.BACKGROUND_TASK_COMPLETED_CATCHUP": "Completed background job caught up",
    "item.reason.BACKGROUND_TASK_FAILED": "Background job failed",
    "item.reason.BACKGROUND_TASK_FAILED_CATCHUP": "Failed background job caught up",
    "item.reason.TASK_FAILED": "Task failed",
    "item.reason.TASK_ABORTED": "Task stopped unexpectedly",
    "item.reason.TASK_CANCELLED_BY_USER": "Stopped by you",
    "item.reason.COMPLETION_SUSPICIOUS": "Completed with unresolved checks",
    "item.reason.HOST_STALL_RECOVERED": "Stalled task resumed",
    "item.suggestion.HUMAN_APPROVAL_REQUIRED": "Open the session to review and approve or reject the pending request.",
    "item.suggestion.HUMAN_QUESTION_PENDING": "Open the session to provide your answer so work can continue.",
    "item.suggestion.HOST_UNREACHABLE": "Verify that the DSH host process is running, then refresh.",
    "item.suggestion.HOST_SUSPECTED_STALL": "Inspect the stalled step in the session to decide whether to wait or intervene.",
    "item.suggestion.TOOL_FAILURE_LOOP": "Check the failing tool and environment before retries waste more turns.",
    "item.suggestion.NO_MEANINGFUL_PROGRESS": "Review the current loop and add constraints if needed.",
    "item.suggestion.SUBAGENT_PRESSURE": "Check active subagents; DeepCanary never stops tasks automatically.",
    "item.suggestion.CONTEXT_PRESSURE": "Consider summarizing progress or starting a fresh session.",
    "item.suggestion.COMPLETION_SUSPICIOUS": "Verify remaining checks before accepting the result.",
    "item.suggestion.TASK_FAILED": "Inspect the session error context before retrying.",
    "item.suggestion.TASK_ABORTED": "Check why the turn stopped and resume if needed.",
    "item.suggestion.HOST_STALL_RECOVERED": "Events have resumed; inspect if the pause was unexpected.",
    "notification.title.HUMAN_APPROVAL_REQUIRED": "DeepCanary \xB7 Approval Required",
    "notification.title.HUMAN_QUESTION_PENDING": "DeepCanary \xB7 Answer Needed",
    "notification.title.HOST_UNREACHABLE": "DeepCanary \xB7 Host Unreachable",
    "notification.title.HOST_SUSPECTED_STALL": "DeepCanary \xB7 Task Stalled",
    "notification.title.TOOL_FAILURE_LOOP": "DeepCanary \xB7 Repeated Tool Failure",
    "notification.title.NO_MEANINGFUL_PROGRESS": "DeepCanary \xB7 No Progress",
    "notification.title.SUBAGENT_PRESSURE": "DeepCanary \xB7 High Subagent Load",
    "notification.title.CONTEXT_PRESSURE": "DeepCanary \xB7 Context Pressure",
    "notification.title.TASK_FAILED": "DeepCanary \xB7 Task Failed",
    "notification.title.TASK_ABORTED": "DeepCanary \xB7 Task Aborted",
    "notification.title.COMPLETION_SUSPICIOUS": "DeepCanary \xB7 Check Result",
    "contextMenu.openInbox": "Inspect in DeepCanary",
    "settings.title": "DeepCanary Alerts",
    "settings.subtitle": "Choose a notification preset or configure away-from-desk webhook escalation.",
    "settings.presetsTitle": "Quick Presets",
    "settings.presetFocus": "Focus",
    "settings.presetFocusDesc": "Blocking approvals and questions only",
    "settings.presetBalanced": "Balanced",
    "settings.presetBalancedDesc": "Blocking waits plus repeated failures",
    "settings.presetWatch": "Unattended",
    "settings.presetWatchDesc": "Faster stall checks with webhook escalation",
    "settings.localGroup": "Local Alerts & Noise Control",
    "settings.notificationLevel": "Minimum desktop alert level",
    "settings.levelC3": "C3 blocking waits only",
    "settings.levelC2": "C2 issues and C3 blocking waits",
    "settings.levelC1": "All levels including routine activity",
    "settings.maxInterruptsPerHour": "Hourly C2 interrupt cap",
    "settings.longRunThreshold": "Stall check threshold in minutes",
    "settings.openOnCritical": "Open DeepCanary automatically on C3 alerts",
    "settings.quietGroup": "Quiet Hours",
    "settings.quietEnabled": "Enable quiet hours while keeping C3 alerts active",
    "settings.quietStart": "Start time",
    "settings.quietEnd": "End time",
    "settings.quietTimeZone": "IANA time zone, leave blank for host local time",
    "settings.webhookGroup": "Away-from-Desk Webhook",
    "settings.webhookDesc": "Sends metadata only: alert level, reason code, and wait time. Prompts and credentials never leave DSH.",
    "settings.webhookEnabled": "Enable webhook escalation",
    "settings.webhookFormat": "Channel format",
    "settings.webhookUrl": "Endpoint URL using https://",
    "settings.webhookSecret": "Optional HMAC-SHA256 signing secret",
    "settings.webhookDelay": "Delay in minutes before escalating unhandled alerts, 0 sends immediately",
    "settings.webhookLevels": "Escalation scope",
    "settings.webhookLevelsC3": "C3 blocking waits only",
    "settings.webhookLevelsC2": "C3 blocking waits and C2 issues",
    "settings.webhookTest": "Send Test Payload",
    "settings.webhookTesting": "Sending\u2026",
    "settings.webhookTestOk": "Test payload delivered",
    "settings.webhookTestFail": "Delivery failed: {error}",
    "settings.advancedGroup": "Advanced",
    "settings.dedupeWindow": "Dedupe window in minutes",
    "settings.bundleWindow": "Bundle window in seconds",
    "settings.subagentPressure": "Subagent concurrency threshold",
    "settings.maxInboxItems": "Maximum retained inbox items",
    "settings.save": "Save Changes",
    "settings.saving": "Saving\u2026",
    "settings.saved": "Saved and applied",
    "settings.discard": "Discard",
    "settings.reset": "Reset Defaults",
    "settings.conflict": "Settings changed elsewhere. Your draft is preserved; review and save again or discard.",
    "settings.transportError": "Could not save settings. Verify the host connection and try again.",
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
  var CanaryController = class {
    constructor(ctx) {
      this.ctx = ctx;
      let initialLocale = this.detectLocale();
      this.state = {
        snapshot: void 0,
        loading: !0,
        error: void 0,
        sseConnected: !1,
        drawerOpen: !1,
        activeTab: "pending",
        levelFilter: "all",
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
    activeNotifications = /* @__PURE__ */ new Map();
    etag;
    pollTimer;
    sseAbort;
    sseReconnectTimer;
    sseBackoffMs = 1500;
    fetchInFlight = !1;
    disposed = !1;
    cleanups = [];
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
          this.patchState({ capabilities: detectBrowserCapabilities() }), document.visibilityState === "visible" && (this.refresh(!1), this.state.sseConnected || this.restartEventStream());
        };
        document.addEventListener("visibilitychange", onVisibility), this.cleanups.push(() => document.removeEventListener("visibilitychange", onVisibility));
      }
      this.refresh(!0), this.connectEventStream(), this.scheduleFallbackPoll();
    }
    dispose() {
      this.disposed = !0, this.pollTimer !== void 0 && clearTimeout(this.pollTimer), this.sseReconnectTimer !== void 0 && clearTimeout(this.sseReconnectTimer), this.sseAbort?.abort();
      for (let cleanup of this.cleanups.splice(0))
        try {
          cleanup();
        } catch {
        }
      for (let notification of this.activeNotifications.values())
        try {
          notification.close();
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
    openSettings() {
      if (this.patchState({ drawerOpen: !1 }), typeof document < "u") {
        let trigger = document.querySelector('[data-settings-trigger], [aria-label="Settings"], [aria-label="\u8BBE\u7F6E"]');
        if (trigger) {
          trigger.click();
          return;
        }
        let isMac = typeof navigator < "u" && /mac/i.test(navigator.platform ?? "");
        window.dispatchEvent(new KeyboardEvent("keydown", {
          key: ",",
          code: "Comma",
          ctrlKey: !isMac,
          metaKey: isMac,
          bubbles: !0,
          cancelable: !0
        }));
      }
    }
    setTab(tab) {
      this.patchState({ activeTab: tab, selectedId: void 0 });
    }
    setLevelFilter(levelFilter) {
      this.patchState({ levelFilter });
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
    openSession(sessionId) {
      return openAttentionSession(this.ctx, sessionId);
    }
    openItemInDsh(item) {
      if (item.status === "open" && this.performAction(item.id, "seen"), item.sessionId === void 0) return !1;
      let ok = openAttentionSession(this.ctx, item.sessionId);
      return ok && this.patchState({ drawerOpen: !1 }), ok;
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
      if (!(this.disposed || this.fetchInFlight)) {
        this.fetchInFlight = !0;
        try {
          let headers = { accept: "application/json" };
          !force && this.etag && (headers["if-none-match"] = this.etag);
          let response = await fetch(`${API_BASE_PATH}/state`, {
            method: "GET",
            credentials: "same-origin",
            headers
          });
          if (response.status === 304) {
            this.patchState({ loading: !1, error: void 0 });
            return;
          }
          if (!response.ok) {
            this.patchState({ loading: !1, error: `HTTP ${response.status}` });
            return;
          }
          let nextEtag = response.headers.get("etag") ?? void 0, snapshot = await response.json();
          this.etag = nextEtag;
          let selectedStillExists = this.state.selectedId !== void 0 && this.allItemsOf(snapshot).some((item) => item.id === this.state.selectedId);
          this.patchState({
            snapshot,
            loading: !1,
            error: void 0,
            capabilities: detectBrowserCapabilities(),
            ...selectedStillExists ? {} : { selectedId: snapshot.inbox[0]?.id }
          }), this.dispatchNotifications(snapshot);
        } catch {
          this.patchState({ loading: !1, error: "network-error" });
        } finally {
          this.fetchInFlight = !1;
        }
      }
    }
    async performAction(id, action, extra = {}) {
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
        return response.status === 409 ? (await this.refresh(!0), !1) : response.ok ? (await this.refresh(!0), !0) : !1;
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
      this.sseAbort?.abort();
      let controller = new AbortController();
      this.sseAbort = controller, (async () => {
        try {
          let response = await fetch(`${API_BASE_PATH}/events`, {
            method: "GET",
            credentials: "same-origin",
            headers: { accept: "text/event-stream" },
            signal: controller.signal
          });
          if (!response.ok || !response.body) throw new Error(`SSE HTTP ${response.status}`);
          this.sseBackoffMs = 1500, this.patchState({ sseConnected: !0 });
          let reader = response.body.getReader(), decoder = new TextDecoder(), buffer = "";
          for (; ; ) {
            let { done, value } = await reader.read();
            if (done || this.disposed) break;
            buffer += decoder.decode(value, { stream: !0 });
            let split = buffer.indexOf(`

  `);
            for (; split !== -1; ) {
              let frame = buffer.slice(0, split);
              buffer = buffer.slice(split + 2), this.handleSseFrame(frame), split = buffer.indexOf(`

  `);
            }
          }
        } catch {
        } finally {
          if (!this.disposed && this.sseAbort === controller) {
            this.patchState({ sseConnected: !1 });
            let delay = this.sseBackoffMs;
            this.sseBackoffMs = Math.min(3e4, this.sseBackoffMs * 2), this.sseReconnectTimer = setTimeout(() => {
              this.connectEventStream();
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
      if (data)
        try {
          let parsed = JSON.parse(data);
          eventName === "delta" && parsed.revision !== this.state.snapshot?.revision && this.refresh(!1);
        } catch {
        }
    }
    scheduleFallbackPoll() {
      if (this.disposed) return;
      let hidden = typeof document < "u" && document.visibilityState === "hidden", delayMs = this.state.sseConnected ? 6e4 : hidden ? 2e4 : 5e3;
      this.pollTimer = setTimeout(() => {
        this.refresh(!1).finally(() => this.scheduleFallbackPoll());
      }, delayMs);
    }
    async dispatchNotifications(snapshot) {
      if (typeof window > "u" || !("Notification" in window) || window.Notification.permission !== "granted" || !detectBrowserCapabilities().secureContext) return;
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
      };
      for await (let item of claimNotificationBatch(snapshot.inbox, this.attemptedNotifications, claim)) {
        let key = notificationKey(item);
        this.attemptedNotifications.add(key);
        let attemptId = await sha256Hex16(`${this.clientInstance}:${key}:${Date.now()}`), titleKey = `notification.title.${item.reasonCode}`, title = (this.state.locale === "zh" ? zh : en)[titleKey] ?? `DeepCanary \xB7 ${item.level}`, sessionMeta = item.sessionId ? this.state.sessionMeta[item.sessionId] : void 0, bodyText = `${sessionMeta?.title ? `${sessionMeta.title} \xB7 ` : ""}${this.formatReason(item)}`, tag = `dsh-deepcanary:${key}`, [notificationRef, tagRef, bodyFingerprint] = await Promise.all([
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
          this.activeNotifications.set(key, notif), reportStage("constructed"), notif.onclick = () => {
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
              item.sessionId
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
    let [navNote, setNavNote] = (0, import_react3.useState)(void 0);
    if (!item)
      return /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-empty" }, /* @__PURE__ */ import_react3.default.createElement("h3", null, controller.t("detail.emptyTitle")), /* @__PURE__ */ import_react3.default.createElement("p", null, controller.t("detail.emptyBody")));
    let meta = item.sessionId ? sessionMeta[item.sessionId] : void 0, sourceKey = `source.${item.task?.kind ?? "session"}`, stateKey = `state.${item.status}`, suggestion = controller.formatSuggestion(item), toolInfo = typeof item.messageParams?.toolName == "string" ? `${item.messageParams.toolName}${typeof item.messageParams?.failureCount == "number" ? ` \xB7 \xD7${item.messageParams.failureCount}` : ""}` : item.bundleCount > 1 ? controller.t("detail.bundleCount", { n: item.bundleCount }) : controller.t("detail.noToolDetail"), isPending = item.status === "open" || item.status === "seen", isSnoozed = item.status === "snoozed", isMuted = item.mutedUntil !== void 0 && Date.parse(item.mutedUntil) > Date.now(), canOpen = !!item.sessionId && item.targetAvailable !== !1, handleOpen = () => {
      setNavNote(void 0), controller.openItemInDsh(item) || setNavNote(controller.t("action.targetUnavailable"));
    }, handleSnooze = (minutes) => {
      setSnoozeMenuOpen(!1), controller.performAction(item.id, "snooze", { minutes });
    };
    return /* @__PURE__ */ import_react3.default.createElement("div", null, showBack && onBack && /* @__PURE__ */ import_react3.default.createElement("div", { style: { marginBottom: 10 } }, /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "dc-btn is-ghost is-sm", onClick: onBack }, /* @__PURE__ */ import_react3.default.createElement(ChevronLeftIcon, { size: 14 }), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("tabs.pending")))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-detail-head" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: `dc-level-badge is-${item.level}` }, /* @__PURE__ */ import_react3.default.createElement("span", null, item.level), /* @__PURE__ */ import_react3.default.createElement("span", null, "\xB7"), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t(`level.${item.level}`))), /* @__PURE__ */ import_react3.default.createElement("span", { className: "dc-row-time", title: new Date(item.occurredAt).toLocaleString() }, formatRelativeTime(item.lastReminderAt ?? item.occurredAt, controller, item.level === "C3" && isPending))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-breadcrumb" }, meta?.workspaceLabel && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("span", null, meta.workspaceLabel), /* @__PURE__ */ import_react3.default.createElement("span", null, "\u203A")), item.sessionId ? /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "dc-breadcrumb-btn", onClick: handleOpen, disabled: !canOpen }, meta?.title ?? item.sessionId.slice(0, 14)) : /* @__PURE__ */ import_react3.default.createElement("span", null, "DSH Host"), item.task?.kind && item.task.kind !== "session" && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("span", null, "\u203A"), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t(sourceKey)))), /* @__PURE__ */ import_react3.default.createElement("h2", { className: "dc-detail-title" }, controller.formatReason(item)), suggestion && /* @__PURE__ */ import_react3.default.createElement("p", { className: "dc-detail-suggestion" }, suggestion), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-grid" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaSource")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value" }, controller.t(sourceKey))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaState")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value" }, controller.t(stateKey))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaTool")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value dc-mono" }, toolInfo)), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-cell" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-label" }, controller.t("detail.metaTime")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-meta-value" }, new Date(item.occurredAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-actions" }, item.sessionId && /* @__PURE__ */ import_react3.default.createElement("button", { type: "button", className: "dc-btn is-primary", disabled: !canOpen, onClick: handleOpen }, /* @__PURE__ */ import_react3.default.createElement(ExternalIcon, { size: 14 }), /* @__PURE__ */ import_react3.default.createElement("span", null, primaryActionLabel(item, controller))), isPending && /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement(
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
    ), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-menu-wrap" }, /* @__PURE__ */ import_react3.default.createElement(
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
    )), navNote && /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-banner is-warn", style: { marginBottom: 14 } }, navNote), !canOpen && item.sessionId && /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-banner", style: { marginBottom: 14 } }, controller.t("action.targetUnavailable")), item.timeline && item.timeline.length > 0 && /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "dc-section-title" }, controller.t("detail.timelineTitle")), /* @__PURE__ */ import_react3.default.createElement("ul", { className: "dc-timeline" }, item.timeline.map((entry, idx) => /* @__PURE__ */ import_react3.default.createElement("li", { key: `${entry.at}-${idx}` }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "dc-timeline-time" }, new Date(entry.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })), /* @__PURE__ */ import_react3.default.createElement("span", null, controller.formatReason({ messageKey: entry.summaryKey, why: entry.reasonCode })))))), /* @__PURE__ */ import_react3.default.createElement("details", { className: "dc-disclosure" }, /* @__PURE__ */ import_react3.default.createElement("summary", null, controller.t("detail.evidenceDisclosure")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-disclosure-body" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceRule")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.decisionTrace?.matchedRules.join(", ") || item.reasonCode)), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceAuthority")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.decisionTrace?.authoritySummary.strongest ?? item.evidence[0]?.authority ?? "runtime")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react3.default.createElement("span", null, controller.t("detail.evidenceDelivery")), /* @__PURE__ */ import_react3.default.createElement("strong", { className: "dc-mono" }, item.action)))));
  }

  // src/client/components/InboxWorkspace.tsx
  function InboxWorkspace({ controller, variant, onCloseDrawer }) {
    let state = (0, import_react4.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), searchInputRef = (0, import_react4.useRef)(null), [healthOpen, setHealthOpen] = (0, import_react4.useState)(!1), [snoozeOpen, setSnoozeOpen] = (0, import_react4.useState)(!1), [narrowDetailMode, setNarrowDetailMode] = (0, import_react4.useState)(!1), snapshot = state.snapshot, pendingItems = snapshot?.inbox ?? [], scheduledItems = snapshot?.scheduled ?? [], activityItems = snapshot?.activity ?? [], c3Count = pendingItems.filter((item) => item.level === "C3").length, visibleItems = (0, import_react4.useMemo)(() => {
      let raw = state.activeTab === "pending" ? pendingItems : state.activeTab === "scheduled" ? scheduledItems : activityItems, query = state.search.trim().toLowerCase();
      return raw.filter((item) => {
        if (state.activeTab === "pending" && state.levelFilter !== "all" && item.level !== state.levelFilter) return !1;
        if (!query) return !0;
        let meta = item.sessionId ? state.sessionMeta[item.sessionId] : void 0;
        return [
          controller.formatReason(item),
          item.reasonCode,
          meta?.title,
          meta?.workspaceLabel,
          typeof item.messageParams?.toolName == "string" ? item.messageParams.toolName : ""
        ].filter(Boolean).join(" ").toLowerCase().includes(query);
      });
    }, [state.activeTab, state.levelFilter, state.search, pendingItems, scheduledItems, activityItems, state.sessionMeta, controller]), selectedItem = visibleItems.find((item) => item.id === state.selectedId) ?? visibleItems[0];
    (0, import_react4.useEffect)(() => {
      let onKeyDown = (event) => {
        let target = event.target, typing = target !== null && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
        if (event.key === "Escape") {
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
    }, [snoozeOpen, healthOpen, state.search, narrowDetailMode, variant, onCloseDrawer, visibleItems, selectedItem, controller]);
    let singleColumn = variant === "drawer" || typeof window < "u" && window.innerWidth < 820, writeFailed = snapshot?.status.persistence?.state === "write-failed", healthy = !state.error && !writeFailed, statusDotClass = writeFailed || state.error ? "is-C3" : state.sseConnected ? "is-ok" : "is-C2", statusLabel = writeFailed ? controller.t("health.writeFailed") : state.error ? controller.t("health.degraded") : state.sseConnected ? controller.t("health.ok") : controller.t("health.polling"), tabs = [
      { id: "pending", label: controller.t("tabs.pending"), count: pendingItems.length, urgent: c3Count > 0 },
      { id: "scheduled", label: controller.t("tabs.scheduled"), count: scheduledItems.length },
      { id: "activity", label: controller.t("tabs.activity"), count: activityItems.length }
    ], emptyTitle = state.search ? controller.t("empty.searchTitle") : state.activeTab === "pending" ? controller.t("empty.pendingTitle") : state.activeTab === "scheduled" ? controller.t("empty.scheduledTitle") : controller.t("empty.activityTitle"), emptyBody = state.search ? controller.t("empty.searchBody") : state.activeTab === "pending" ? controller.t("empty.pendingBody") : state.activeTab === "scheduled" ? controller.t("empty.scheduledBody") : controller.t("empty.activityBody"), notifStatusText = state.capabilities.secureContext ? state.capabilities.notificationPermission === "granted" ? controller.t("health.notifGranted") : state.capabilities.notificationPermission === "denied" ? controller.t("health.notifDenied") : controller.t("health.notifDefault") : controller.t("health.notifInsecure");
    return /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-root dc-main-shell", "data-deepcanary-workspace": variant }, /* @__PURE__ */ import_react4.default.createElement("header", { className: "dc-header" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-header-title" }, /* @__PURE__ */ import_react4.default.createElement(CanaryMarkIcon, { size: 17 }), variant === "main" ? /* @__PURE__ */ import_react4.default.createElement("h1", null, controller.t("brand.name")) : /* @__PURE__ */ import_react4.default.createElement("h2", null, controller.t("brand.name"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-header-actions" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-menu-wrap" }, /* @__PURE__ */ import_react4.default.createElement(
      "button",
      {
        type: "button",
        className: "dc-health-pill",
        role: "status",
        "aria-expanded": healthOpen,
        onClick: () => setHealthOpen((open) => !open)
      },
      /* @__PURE__ */ import_react4.default.createElement("span", { className: `dc-dot ${statusDotClass}`, style: { marginTop: 0 } }),
      /* @__PURE__ */ import_react4.default.createElement("span", null, statusLabel),
      snapshot && /* @__PURE__ */ import_react4.default.createElement("span", null, "\xB7 ", controller.t("health.sessionsCount", { n: snapshot.status.sessions }))
    ), healthOpen && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-popover is-right dc-health-panel" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.sseLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", null, controller.t(state.sseConnected ? "health.sseLive" : "health.sseFallback"))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.notifLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", null, notifStatusText)), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.webhookLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", null, controller.t(snapshot?.settings.webhook.enabled ? "health.webhookOn" : "health.webhookOff"))), snapshot && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.budgetLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", { className: "dc-mono" }, snapshot.status.delivery.interruptBudget.remaining, "/", snapshot.status.delivery.interruptBudget.limit)), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-health-row" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("health.versionLabel")), /* @__PURE__ */ import_react4.default.createElement("strong", { className: "dc-mono" }, snapshot.status.plugin.version))), state.capabilities.notificationApi && state.capabilities.secureContext && state.capabilities.notificationPermission === "default" && /* @__PURE__ */ import_react4.default.createElement(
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
    ))), /* @__PURE__ */ import_react4.default.createElement(
      "button",
      {
        type: "button",
        className: "dc-icon-btn",
        title: controller.t("nav.openSettings"),
        "aria-label": controller.t("nav.openSettings"),
        onClick: () => controller.openSettings()
      },
      /* @__PURE__ */ import_react4.default.createElement(SettingsIcon, { size: 15 })
    ), variant === "drawer" && /* @__PURE__ */ import_react4.default.createElement(import_react4.default.Fragment, null, /* @__PURE__ */ import_react4.default.createElement(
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
    )))), /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-toolbar" }, /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-tabs", role: "tablist" }, tabs.map((tab) => /* @__PURE__ */ import_react4.default.createElement(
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
      /* @__PURE__ */ import_react4.default.createElement("span", { className: `dc-tab-count${tab.urgent ? " is-c3" : ""}` }, tab.count)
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
    ))), state.activeTab === "activity" && activityItems.length > 0 && /* @__PURE__ */ import_react4.default.createElement(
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
    )))), /* @__PURE__ */ import_react4.default.createElement("div", { className: `dc-body${singleColumn ? " is-single" : ""}` }, (!singleColumn || !narrowDetailMode) && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-list-pane" }, visibleItems.length > 0 ? /* @__PURE__ */ import_react4.default.createElement(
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
    ) : /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-empty" }, /* @__PURE__ */ import_react4.default.createElement("h3", null, emptyTitle), /* @__PURE__ */ import_react4.default.createElement("p", null, emptyBody))), (!singleColumn || narrowDetailMode) && /* @__PURE__ */ import_react4.default.createElement("div", { className: "dc-detail-pane" }, /* @__PURE__ */ import_react4.default.createElement(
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
    ))), variant === "main" && /* @__PURE__ */ import_react4.default.createElement("footer", { className: "dc-footer" }, /* @__PURE__ */ import_react4.default.createElement("span", null, controller.t("detail.shortcutsHint")), /* @__PURE__ */ import_react4.default.createElement("span", null, healthy ? controller.t("brand.subtitle") : statusLabel)));
  }

  // src/client/components/QuickPeekDrawer.tsx
  var import_react5 = __toESM(require("react"), 1);
  function QuickPeekTrigger({ controller }) {
    let state = (0, import_react5.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot), pending = state.snapshot?.inbox ?? [], c3Count = pending.filter((item) => item.level === "C3").length, total = pending.length;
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
    if (!(0, import_react5.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot).drawerOpen) return null;
    let closeAndRestoreFocus = () => {
      controller.setDrawerOpen(!1), typeof document < "u" && document.querySelector("[data-deepcanary-trigger]")?.focus();
    };
    return /* @__PURE__ */ import_react5.default.createElement("div", { className: "dc-drawer-backdrop" }, /* @__PURE__ */ import_react5.default.createElement(
      "div",
      {
        role: "dialog",
        "aria-modal": "false",
        "aria-label": controller.t("brand.name"),
        "data-deepcanary-panel": "",
        className: "dc-root dc-drawer"
      },
      /* @__PURE__ */ import_react5.default.createElement(InboxWorkspace, { controller, variant: "drawer", onCloseDrawer: closeAndRestoreFocus })
    ));
  }

  // src/client/components/SessionRowIndicators.tsx
  var import_react6 = __toESM(require("react"), 1);
  function SessionRowDot({ sessionId, controller }) {
    let state = (0, import_react6.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
    if (!sessionId || !state.snapshot) return null;
    let pending = state.snapshot.inbox.find((item) => item.sessionId === sessionId && (item.level === "C3" || item.level === "C2"));
    return pending ? /* @__PURE__ */ import_react6.default.createElement(
      "span",
      {
        className: `dc-row-dot-ambient is-${pending.level}`,
        "data-deepcanary-session-dot": pending.level,
        title: `${pending.level} \xB7 ${controller.formatReason(pending)}`,
        "aria-label": `${pending.level} \xB7 ${controller.formatReason(pending)}`
      }
    ) : null;
  }
  function SessionRowHoverSummary({ sessionId, controller }) {
    let state = (0, import_react6.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
    if (!sessionId || !state.snapshot) return null;
    let pending = state.snapshot.inbox.find((item) => item.sessionId === sessionId && (item.level === "C3" || item.level === "C2"));
    return pending ? /* @__PURE__ */ import_react6.default.createElement("div", { className: "dc-hover-line" }, /* @__PURE__ */ import_react6.default.createElement("span", { className: `dc-row-dot-ambient is-${pending.level}` }), /* @__PURE__ */ import_react6.default.createElement("span", null, controller.formatReason(pending))) : null;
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
    "maxInterruptsPerHour",
    "dedupeWindowMinutes",
    "bundleWindowSeconds",
    "longRunThresholdMinutes",
    "subagentPressure",
    "quietHours",
    "webhook",
    "privacySafeSummary",
    "healthPollSeconds",
    "maxInboxItems"
  ], DEFAULT_EDITABLE = {
    notificationLevel: "C2",
    openOnCritical: !1,
    maxInterruptsPerHour: 3,
    dedupeWindowMinutes: 10,
    bundleWindowSeconds: 60,
    longRunThresholdMinutes: 5,
    subagentPressure: "standard",
    quietHours: { enabled: !1, start: "22:00", end: "08:00", timeZone: "" },
    webhook: { enabled: !1, url: "", format: "generic", secret: "", escalationDelayMinutes: 3, levels: "C3" },
    privacySafeSummary: !0,
    healthPollSeconds: 15,
    maxInboxItems: 500
  };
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
      webhook: { ...DEFAULT_EDITABLE.webhook, ...obj.webhook ?? {} }
    };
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
    let value = draft.value ?? DEFAULT_EDITABLE, writable = formSnap.writable !== !1, activePreset = detectPreset(value), edit = (key, next) => {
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
    return clientState.locale, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-root dc-settings", "data-deepcanary-settings": "" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-settings-head" }, /* @__PURE__ */ import_react7.default.createElement("h2", null, controller.t("settings.title")), /* @__PURE__ */ import_react7.default.createElement("p", null, controller.t("settings.subtitle"))), !writable && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-warn" }, controller.t("settings.readOnly")), draft.failure === "conflict" && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-warn" }, controller.t("settings.conflict")), draft.failure === "transport" && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-error" }, controller.t("settings.transportError")), savedNotice && /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-banner is-ok" }, controller.t("settings.saved")), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.presetsTitle")), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-presets" }, [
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
    )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-stall" }, controller.t("settings.longRunThreshold")), /* @__PURE__ */ import_react7.default.createElement(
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
    ))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-open-c3" }, controller.t("settings.openOnCritical")), /* @__PURE__ */ import_react7.default.createElement(
      "input",
      {
        id: "dc-open-c3",
        type: "checkbox",
        disabled: !writable,
        checked: value.openOnCritical,
        onChange: (e) => edit("openOnCritical", e.target.checked)
      }
    ))), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.quietGroup")), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-quiet-on" }, controller.t("settings.quietEnabled")), /* @__PURE__ */ import_react7.default.createElement(
      "input",
      {
        id: "dc-quiet-on",
        type: "checkbox",
        disabled: !writable,
        checked: value.quietHours.enabled,
        onChange: (e) => edit("quietHours", { ...value.quietHours, enabled: e.target.checked })
      }
    )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-quiet-start" }, controller.t("settings.quietStart")), /* @__PURE__ */ import_react7.default.createElement(
      "input",
      {
        id: "dc-quiet-start",
        type: "time",
        className: "dc-input",
        disabled: !writable || !value.quietHours.enabled,
        value: value.quietHours.start,
        onChange: (e) => edit("quietHours", { ...value.quietHours, start: e.target.value })
      }
    )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-quiet-end" }, controller.t("settings.quietEnd")), /* @__PURE__ */ import_react7.default.createElement(
      "input",
      {
        id: "dc-quiet-end",
        type: "time",
        className: "dc-input",
        disabled: !writable || !value.quietHours.enabled,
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
        disabled: !writable || !value.quietHours.enabled,
        value: value.quietHours.timeZone ?? "",
        onChange: (e) => edit("quietHours", { ...value.quietHours, timeZone: e.target.value.trim() })
      }
    ))), /* @__PURE__ */ import_react7.default.createElement("section", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("h3", { className: "dc-card-title" }, controller.t("settings.webhookGroup")), /* @__PURE__ */ import_react7.default.createElement("p", { className: "dc-card-desc" }, controller.t("settings.webhookDesc")), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-on" }, controller.t("settings.webhookEnabled")), /* @__PURE__ */ import_react7.default.createElement(
      "input",
      {
        id: "dc-wh-on",
        type: "checkbox",
        disabled: !writable,
        checked: value.webhook.enabled,
        onChange: (e) => edit("webhook", { ...value.webhook, enabled: e.target.checked })
      }
    )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-fmt" }, controller.t("settings.webhookFormat")), /* @__PURE__ */ import_react7.default.createElement(
      "select",
      {
        id: "dc-wh-fmt",
        className: "dc-select",
        disabled: !writable,
        value: value.webhook.format,
        onChange: (e) => edit("webhook", { ...value.webhook, format: e.target.value })
      },
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "generic" }, "Generic JSON"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "feishu" }, "Feishu / Lark"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "dingtalk" }, "DingTalk"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "wecom" }, "WeCom"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "bark" }, "Bark"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "ntfy" }, "ntfy")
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
        onChange: (e) => edit("webhook", { ...value.webhook, url: e.target.value.trim() })
      }
    )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2" }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-secret" }, controller.t("settings.webhookSecret")), /* @__PURE__ */ import_react7.default.createElement(
      "input",
      {
        id: "dc-wh-secret",
        type: "password",
        className: "dc-input dc-mono",
        disabled: !writable,
        value: value.webhook.secret,
        onChange: (e) => edit("webhook", { ...value.webhook, secret: e.target.value })
      }
    )), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-wh-delay" }, controller.t("settings.webhookDelay")), /* @__PURE__ */ import_react7.default.createElement(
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
    ))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-actions", style: { marginBottom: 0 } }, /* @__PURE__ */ import_react7.default.createElement(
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
    ), webhookTest && /* @__PURE__ */ import_react7.default.createElement("span", { className: `dc-banner ${webhookTest.ok ? "is-ok" : "is-error"}`, style: { padding: "4px 10px" } }, webhookTest.ok ? controller.t("settings.webhookTestOk") : controller.t("settings.webhookTestFail", { error: webhookTest.error ?? "error" })))), /* @__PURE__ */ import_react7.default.createElement("details", { className: "dc-card" }, /* @__PURE__ */ import_react7.default.createElement("summary", { style: { cursor: "pointer", fontWeight: 600, fontSize: 14 } }, controller.t("settings.advancedGroup")), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-grid-2", style: { marginTop: 12 } }, /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-field-stack" }, /* @__PURE__ */ import_react7.default.createElement("label", { htmlFor: "dc-dedupe" }, controller.t("settings.dedupeWindow")), /* @__PURE__ */ import_react7.default.createElement(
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
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "relaxed" }, "relaxed"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "standard" }, "standard"),
      /* @__PURE__ */ import_react7.default.createElement("option", { value: "strict" }, "strict")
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
    )))), /* @__PURE__ */ import_react7.default.createElement("div", { className: "dc-actions", style: { marginBottom: 0 } }, /* @__PURE__ */ import_react7.default.createElement(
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
    ), /* @__PURE__ */ import_react7.default.createElement(
      "button",
      {
        type: "button",
        className: "dc-btn",
        disabled: !draft.dirty || draft.saving,
        onClick: () => {
          draft.discard(), setTick((n) => n + 1);
        }
      },
      controller.t("settings.discard")
    ), /* @__PURE__ */ import_react7.default.createElement(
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

  // src/client/index.tsx
  var LOCALE_NS = "deepcanary", name = "dsh-deepcanary", inject = ["slots", "locale", "configForms", "sessions"];
  function SidebarPanelIcon({ controller, size = 16 }) {
    let pending = (0, import_react8.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot).snapshot?.inbox ?? [], c3 = pending.some((item) => item.level === "C3");
    return /* @__PURE__ */ import_react8.default.createElement("span", { style: { position: "relative", display: "inline-flex", alignItems: "center" } }, /* @__PURE__ */ import_react8.default.createElement(CanaryMarkIcon, { size }), pending.length > 0 && /* @__PURE__ */ import_react8.default.createElement(
      "span",
      {
        className: `dc-row-dot-ambient ${c3 ? "is-C3" : "is-C2"}`,
        style: { position: "absolute", top: -2, right: -3, width: 6, height: 6 }
      }
    ));
  }
  function MainWorkspaceEntry({ controller }) {
    return /* @__PURE__ */ import_react8.default.createElement(InboxWorkspace, { controller, variant: "main" });
  }
  function SettingsIconEntry({ size = 16 }) {
    return /* @__PURE__ */ import_react8.default.createElement(CanaryMarkIcon, { size });
  }
  function apply(rawCtx) {
    let ctx = rawCtx, controller = new CanaryController(ctx), namespace = DEFAULT_SETTINGS_NAMESPACE, configForm = ctx.configForms.get(namespace);
    ctx.effect(() => ensureDeepCanaryStyles(), "deepcanary: client styles"), ctx.effect(() => (controller.start(), () => controller.dispose()), "deepcanary: client controller"), ctx.effect(() => ctx.locale?.register?.(LOCALE_NS, { zh, en }), "deepcanary: locales"), ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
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
    }, QuickPeekDrawer)), ctx.slots.inject("sidebar.session.row.leading", () => ctx.slots.register({
      name: "sidebar.session.row.leading",
      id: "deepcanary-row-dot",
      order: 20,
      locale: LOCALE_NS,
      inject: () => ({ controller })
    }, SessionRowDot)), ctx.slots.inject("sidebar.session.row.hover", () => ctx.slots.register({
      name: "sidebar.session.row.hover",
      id: "deepcanary-row-hover",
      order: 40,
      locale: LOCALE_NS,
      inject: () => ({ controller })
    }, SessionRowHoverSummary)), typeof ctx.configForms.whileServed == "function" ? ctx.effect(() => ctx.configForms.whileServed([namespace], () => ctx.slots.inject("settings.section", () => ctx.slots.register({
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
            if (signal?.aborted) return;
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
