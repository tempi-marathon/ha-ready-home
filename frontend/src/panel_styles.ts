/** Styles for the Ready Home panel. */

import { css } from "lit";

export const panelStyles = css`
    :host {
      display: block;
      height: 100%;
      color: var(--hpu-text);
      background: var(--hpu-surface);
      font-family: var(--hpu-font);
    }
    .page {
      height: 100%;
      overflow: auto;
      box-sizing: border-box;
    }
    /* The logo keeps its proportions: a fixed height, the width follows, and when the
       header is too narrow the image shrinks inside its box instead of being squeezed. */
    .brand-logo {
      display: block;
      height: 40px;
      width: auto;
      max-width: 100%;
      object-fit: contain;
      object-position: left center;
    }
    /* Right-hand end of the header: on desktop the navigation then the bell, on a phone the bell then the navigation button. */
    .header-end {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    /* The bell: a 44 px touch target; the badge sits on its corner and is not the only signal
       (the accessible name carries the count). */
    .bell {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      min-block-size: 44px;
      min-inline-size: 44px;
      padding: 0;
      border: 1px solid transparent;
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      cursor: pointer;
    }
    .bell:hover {
      background: var(--hpu-hover);
    }
    .bell[aria-expanded='true'] {
      background: var(--hpu-selected);
    }
    .bell:focus-visible,
    .nc-btn:focus-visible,
    .nc-scope-btn:focus-visible,
    .critical-dismiss:focus-visible {
      outline: var(--hpu-focus-ring, 2px solid var(--hpu-primary-text));
      outline-offset: 2px;
    }
    .bell-badge {
      position: absolute;
      inset-block-start: 3px;
      inset-inline-end: 1px;
      box-sizing: border-box;
      min-inline-size: 20px;
      block-size: 20px;
      padding: 0 5px;
      border-radius: 10px;
      background: var(--hpu-danger-text);
      color: var(--hpu-surface);
      font-size: 0.75rem;
      font-weight: 700;
      line-height: 20px;
      text-align: center;
      font-variant-numeric: tabular-nums;
      pointer-events: none;
    }
    .sr-only {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    /* Notification centre (inside the library's modal: a dialog on desktop, a full-height sheet
       on phones; the modal keeps clear of the status bar and the home indicator). */
    .nc-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-block-end: 12px;
    }
    .nc-scope {
      display: inline-flex;
      max-inline-size: 100%;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      overflow: hidden;
    }
    .nc-scope-btn {
      min-block-size: 44px;
      padding: 0 12px;
      border: 0;
      background: transparent;
      color: var(--hpu-text);
      font: inherit;
      cursor: pointer;
    }
    .nc-scope-btn + .nc-scope-btn {
      border-inline-start: 1px solid var(--hpu-border);
    }
    .nc-scope-btn[aria-pressed='true'] {
      background: var(--hpu-selected);
      color: var(--hpu-primary-text);
      font-weight: 600;
    }
    .nc-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-block-size: 44px;
      padding: 0 12px;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      font: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .nc-btn:hover:not([disabled]) {
      background: var(--hpu-hover);
    }
    .nc-btn[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    .nc-action {
      border-color: var(--hpu-primary-text);
      color: var(--hpu-primary-text);
      font-weight: 600;
    }
    .nc-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .nc-item {
      --_tone: var(--hpu-info);
      --_tone-text: var(--hpu-info-text);
      --_tone-tint: var(--hpu-info-tint);
      --_tone-border: var(--hpu-info-border);
      padding: 12px 14px;
      border: 1px solid var(--hpu-border);
      border-inline-start: 4px solid var(--_tone-border);
      border-radius: var(--hpu-radius-md);
      background: var(--hpu-surface-raised);
      overflow-wrap: anywhere;
    }
    .nc-item[data-severity='warning'] {
      --_tone-text: var(--hpu-warning-text);
      --_tone-tint: var(--hpu-warning-tint);
      --_tone-border: var(--hpu-warning-border);
    }
    .nc-item[data-severity='critical'] {
      --_tone-text: var(--hpu-danger-text);
      --_tone-tint: var(--hpu-danger-tint);
      --_tone-border: var(--hpu-danger-border);
    }
    .nc-item[data-unread='true'] {
      background: var(--_tone-tint);
    }
    .nc-item[data-unread='false'] .nc-title {
      font-weight: 500;
    }
    .nc-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 2px 8px;
      font-size: 0.8125rem;
      color: var(--hpu-text-muted);
    }
    .nc-icon {
      color: var(--_tone-text);
    }
    .nc-severity {
      color: var(--_tone-text);
      font-weight: 700;
    }
    .nc-household {
      font-weight: 600;
      color: var(--hpu-text);
      overflow-wrap: anywhere;
      min-width: 0;
    }
    .nc-origin {
      color: var(--hpu-text-muted);
    }
    .nc-head > :is(.nc-origin, .nc-household, .nc-time)::before {
      content: '·' / '';
      margin-inline-end: 8px;
      font-weight: 400;
      color: var(--hpu-text-muted);
    }
    .nc-unread {
      margin-inline-start: auto;
      padding: 0 8px;
      border-radius: 10px;
      background: var(--_tone-text);
      color: var(--hpu-surface);
      font-weight: 600;
    }
    .nc-title {
      margin: 6px 0 2px;
      font-size: 1rem;
      font-weight: 700;
    }
    .nc-line {
      margin: 4px 0 0;
      color: var(--hpu-text);
    }
    .nc-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-block-start: 10px;
    }
    .nc-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 32px 12px;
      text-align: center;
      color: var(--hpu-text-muted);
    }
    .nc-empty-icon {
      --hpu-icon-size: 40px;
    }
    .nc-empty-title {
      margin: 8px 0 0;
      color: var(--hpu-text);
      font-weight: 600;
    }
    .nc-empty-body {
      margin: 0;
    }
    /* Critical banner on the Dashboard (nothing produces one yet; emergency mode will). */
    .critical-banners {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-block-end: 16px;
    }
    .critical-banner {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid var(--hpu-danger-border);
      border-inline-start-width: 4px;
      border-radius: var(--hpu-radius-md);
      background: var(--hpu-danger-tint);
      overflow-wrap: anywhere;
    }
    .critical-icon {
      flex: 0 0 auto;
      color: var(--hpu-danger-text);
    }
    .critical-body {
      flex: 1 1 auto;
      min-inline-size: 0;
    }
    .critical-title {
      margin: 0;
      font-weight: 700;
    }
    .critical-banner .nc-severity {
      color: var(--hpu-danger-text);
      margin-inline-end: 6px;
    }
    .critical-dismiss {
      flex: 0 0 auto;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-block-size: 44px;
      min-inline-size: 44px;
      margin: -8px -8px 0 0;
      border: 0;
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      cursor: pointer;
    }
    /* Desktop navigation: links that look like tabs, the current one underlined. */
    .nav-tabs {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .nav-tab {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-block-size: 44px;
      padding: 0 14px;
      border-radius: var(--hpu-radius-md);
      box-shadow: inset 0 -2px 0 transparent;
      color: var(--hpu-text-muted);
      font-weight: 500;
      text-decoration: none;
      white-space: nowrap;
    }
    .nav-tab:hover {
      background: var(--hpu-hover);
      color: var(--hpu-text);
    }
    .nav-tab[aria-current='page'] {
      color: var(--hpu-primary-text);
      box-shadow: inset 0 -2px 0 var(--hpu-primary-text);
    }
    .nav-tab:focus-visible,
    .nav-btn:focus-visible,
    .nav-item:focus-visible,
    .callout-link:focus-visible {
      outline: var(--hpu-focus-ring, 2px solid var(--hpu-primary-text));
      outline-offset: 2px;
    }
    /* Phone navigation: one button with the current page and a dropdown of the pages. */
    .nav-menu-wrap {
      position: relative;
      flex-shrink: 0;
    }
    .nav-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-block-size: 44px;
      min-inline-size: 44px;
      padding: 0 10px;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      background: transparent;
      color: var(--hpu-text);
      font: inherit;
      font-weight: 500;
      white-space: nowrap;
      cursor: pointer;
    }
    .nav-btn[aria-expanded='true'] {
      background: var(--hpu-selected);
    }
    .nav-menu {
      position: absolute;
      inset-block-start: calc(100% + 4px);
      inset-inline-end: 0;
      z-index: 20;
      display: flex;
      flex-direction: column;
      min-inline-size: 12rem;
      max-inline-size: calc(100vw - 16px);
      padding: 4px;
      border: 1px solid var(--hpu-border);
      border-radius: 12px;
      background: var(--hpu-surface-raised);
      box-shadow: var(--hpu-shadow-2);
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      min-block-size: 44px;
      padding: 0 12px;
      border-radius: 8px;
      color: var(--hpu-text);
      text-decoration: none;
    }
    .nav-item:hover,
    .nav-item:focus-visible {
      background: var(--hpu-hover);
    }
    .nav-item[aria-current='page'] {
      color: var(--hpu-primary-text);
      font-weight: 600;
      background: var(--hpu-selected);
    }
    .household-switcher {
      display: flex;
      margin-bottom: 12px;
    }
    /* Phone: the picker is a slim row under the header, never taller than a touch target needs. */
    .household-switcher:not(.compact) .household-select {
      min-block-size: 44px;
    }
    .modal-focus {
      display: block;
      height: 0;
      outline: none;
    }
    .household-select {
      flex: 0 1 20rem;
      min-width: 0;
    }
    /* In the header, right after the logo: small, never taller than the header, and it is
       the first thing to shrink (the long name is cut with an ellipsis, the full name is in
       its tooltip) so the buttons on the right stay where they are. */
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 0;
    }
    .brand .brand-logo {
      flex: 0 1 auto;
      min-width: 3rem;
    }
    .household-switcher.compact {
      display: flex;
      flex: 1 4 14rem;
      min-width: 6rem;
      max-width: 16rem;
      margin: 0;
      font-weight: normal;
      white-space: normal;
    }
    .household-switcher.compact .household-select {
      flex: 1 1 auto;
    }
    .more {
      position: relative;
      flex-shrink: 0;
    }
    .more-menu {
      position: absolute;
      top: calc(100% + 4px);
      right: 0;
      z-index: 20;
      display: flex;
      flex-direction: column;
      min-width: 12rem;
      padding: 4px;
      border: 1px solid var(--hpu-border);
      border-radius: 12px;
      background: var(--hpu-surface-raised);
      box-shadow: var(--hpu-shadow-2);
    }
    .more-item {
      padding: 10px 12px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: var(--hpu-text);
      text-align: left;
      cursor: pointer;
    }
    .more-item:hover,
    .more-item:focus-visible {
      background: var(--hpu-hover);
      outline: none;
    }
    .more-item[disabled] {
      opacity: 0.5;
      cursor: default;
    }
    h2 {
      margin: 0 0 12px;
      font-size: 1.3rem;
      font-weight: 500;
    }
    .stats {
      --hpu-grid-min: 11rem;
      margin-bottom: 16px;
    }
    .completeness-overall {
      font-size: 1.1rem;
    }
    .completeness-category {
      margin-top: 12px;
    }
    .inventory {
      background: var(--hpu-surface-raised);
      border-radius: var(--hpu-radius-lg);
      border: 1px solid var(--hpu-border);
      box-shadow: var(--hpu-surface-shadow);
      padding: 16px;
      box-sizing: border-box;
    }
    .toolbar {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-bottom: 16px;
    }
    .toolbar-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }
    /* Desktop: next to search, filters and sort; Add item is the filled one, last. */
    .inventory-actions {
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-inline-start: auto;
    }
    .toolbar-row .filter-bar {
      flex: 1 1 18rem;
    }
    .filter-bar {
      flex: 1 1 auto;
      min-width: 0;
    }
    .sort {
      flex: 0 0 auto;
      max-width: 10.5rem;
    }
    .inventory-meta {
      display: flex;
      justify-content: flex-end;
    }
    .item-count {
      font-size: 0.8rem;
      color: var(--hpu-text-muted);
    }
    select,
    input,
    button {
      font: inherit;
    }
    select,
    input {
      padding: 8px 10px;
      border-radius: var(--hpu-radius-lg);
      border: 1px solid var(--hpu-border);
      background: var(--hpu-surface-raised);
      color: var(--hpu-text);
    }
    .inventory-table {
      display: block;
    }
    .empty {
      text-align: center;
      color: var(--hpu-text-muted);
      padding: 28px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    .empty-actions {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .error {
      color: var(--hpu-danger-text);
      font-size: 0.9rem;
      margin-bottom: 10px;
    }
    .row2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .row3 {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
    }
    .field-hint {
      color: var(--hpu-text-muted);
      font-size: 0.75rem;
      margin-top: 4px;
      line-height: 1.35;
    }
    .template-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .template-item {
      display: block;
    }
    .template-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .template-ignored {
      margin-top: 4px;
    }
    .template-ignored-row .template-item {
      color: var(--secondary-text-color);
    }
    .template-select-all {
      font-weight: 500;
      padding-bottom: 6px;
      margin-bottom: 2px;
    }
    ready-home-wizard,
    .pending-notice {
      display: block;
      margin-top: 12px;
    }
    .field-end {
      display: flex;
      gap: 6px;
    }
    @media (max-width: 720px) {
      .header-end {
        gap: 4px;
      }
      /* Phone: a slim row above the list, Add item filled plus the More menu. */
      .inventory-actions.phone {
        margin: 0 0 12px;
        flex-wrap: nowrap;
        justify-content: space-between;
      }
      .inventory-actions.phone hpu-button {
        --hpu-size-md-height: 44px;
        flex: 1 1 auto;
      }
      .inventory-actions.phone .more-btn {
        --hpu-size-md-height: 44px;
      }
      .more-item,
      .nav-item {
        min-block-size: 44px;
      }
      .brand-logo {
        height: 36px;
      }
      /* Full width on a phone, where it is the first thing under the header. */
      .household-select {
        flex: 1 1 100%;
      }
      /* Three cards per row on a phone (needs 360px); the cards turn compact by themselves. */
      .stats {
        --hpu-grid-min: 6.5rem;
        margin-bottom: 12px;
      }
      /* Search and Filters on one line; the sort select gets its own, so nothing is cut off. */
      .toolbar-row {
        flex-wrap: wrap;
      }
      .filter-bar {
        flex: 1 1 100%;
      }
      .sort {
        flex: 1 1 100%;
        max-width: none;
      }
      .row2,
      .row3 {
        grid-template-columns: 1fr;
      }
    }
    /* Below 360px the page name leaves the button but stays its accessible name: only the
       icon and the arrow remain visible (hidden visually, not removed). */
    @media (max-width: 359px) {
      .nav-btn .nav-label {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .nav-btn {
        padding: 0 8px;
      }
    }
    /* Narrower than 360px the grid falls back to two per row: an odd card out spans the row. */
    @media (max-width: 359px) {
      .stats > hpu-stat-card:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }
    .more-item {
      min-block-size: 40px;
    }
    /* Dashboard */
    .view.dashboard {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .view.dashboard .stats {
      margin-bottom: 0;
    }
    .section-title {
      margin: 0 0 8px;
      font-size: 1rem;
      font-weight: 600;
    }
    .callouts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
      gap: 12px;
    }
    .callout {
      --_tone: var(--hpu-info);
      --_tone-text: var(--hpu-info-text);
      --_tone-tint: var(--hpu-info-tint);
      --_tone-border: var(--hpu-info-border);
      min-inline-size: 0;
    }
    .callout[data-tone='danger'] {
      --_tone: var(--hpu-danger);
      --_tone-text: var(--hpu-danger-text);
      --_tone-tint: var(--hpu-danger-tint);
      --_tone-border: var(--hpu-danger-border);
    }
    .callout[data-tone='warning'] {
      --_tone: var(--hpu-warning);
      --_tone-text: var(--hpu-warning-text);
      --_tone-tint: var(--hpu-warning-tint);
      --_tone-border: var(--hpu-warning-border);
    }
    .callout-link {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      inline-size: 100%;
      min-block-size: 44px;
      padding: 12px 14px;
      border: 1px solid var(--_tone-border);
      border-inline-start-width: 4px;
      border-radius: var(--hpu-radius-md);
      background: var(--_tone-tint);
      color: var(--hpu-text);
      font: inherit;
      text-align: start;
      cursor: pointer;
      overflow-wrap: anywhere;
    }
    .callout-link:hover {
      border-color: var(--_tone);
    }
    .callout-icon {
      flex: 0 0 auto;
      color: var(--_tone-text);
      margin-block-start: 1px;
    }
    .callout-chevron {
      flex: 0 0 auto;
      align-self: center;
      color: var(--hpu-text-muted);
    }
    .callout-body {
      display: flex;
      flex: 1 1 auto;
      flex-direction: column;
      gap: 2px;
      min-inline-size: 0;
    }
    .callout-title {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 2px 8px;
    }
    .callout-label {
      color: var(--_tone-text);
      font-weight: 700;
    }
    .callout-count {
      font-weight: 600;
    }
    .callout-days,
    .callout-names {
      color: var(--hpu-text-muted);
      font-size: 0.875rem;
    }
    .guide {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border: 1px solid var(--hpu-border);
      border-radius: var(--hpu-radius-md);
      background: var(--hpu-surface-raised);
    }
    .guide[data-guide='all_clear'] {
      border-color: var(--hpu-success-border);
      background: var(--hpu-success-tint);
    }
    .guide[data-guide='all_clear'] .guide-icon {
      color: var(--hpu-success-text);
    }
    .guide[data-guide='fresh'],
    .guide[data-guide='empty'] {
      border-color: var(--hpu-info-border);
      background: var(--hpu-info-tint);
    }
    .guide[data-guide='fresh'] .guide-icon,
    .guide[data-guide='empty'] .guide-icon {
      color: var(--hpu-info-text);
    }
    .guide-icon {
      flex: 0 0 auto;
    }
    .guide-body {
      min-inline-size: 0;
    }
    .guide-title {
      margin: 0 0 4px;
      font-weight: 600;
    }
    .guide-text {
      margin: 0;
      color: var(--hpu-text-muted);
      overflow-wrap: anywhere;
    }
    .guide-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-block-start: 12px;
    }
    .needs-people {
      margin: 0;
    }
`;
