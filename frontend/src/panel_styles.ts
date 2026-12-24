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
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .household-switcher {
      display: flex;
      margin-bottom: 12px;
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
      flex-wrap: nowrap;
      align-items: center;
      gap: 10px;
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
      .header-actions {
        gap: 4px;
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
    /* Narrower than 360px the grid falls back to two per row: an odd card out spans the row. */
    @media (max-width: 359px) {
      .stats > hpu-stat-card:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
    }
`;
