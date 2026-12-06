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
    .header {
      margin: 0 auto;
      padding: 20px 24px 4px;
      box-sizing: border-box;
    }
    .header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .brand-heading {
      margin: 0;
      line-height: 0;
      min-width: 0;
    }
    .brand-logo {
      display: block;
      height: 40px;
      width: auto;
      max-width: min(280px, 100%);
      object-fit: contain;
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
    .content {
      margin: 0 auto;
      padding: 20px 24px 40px;
      box-sizing: border-box;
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
    .completeness-category-head {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-weight: 500;
    }
    .completeness-check {
      color: var(--hpu-success-text);
      margin-left: 6px;
    }
    .completeness-missing {
      list-style: none;
      margin: 6px 0 0;
      padding: 0 0 0 12px;
    }
    .completeness-missing li {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 4px 0;
      border-bottom: 1px solid var(--hpu-border);
    }
    .completeness-item-name {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .completeness-reason {
      flex-shrink: 0;
      color: var(--hpu-text-muted);
    }
    .completeness-reason-expired {
      color: var(--hpu-danger-text);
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
    .table-wrap {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 1rem;
    }
    th,
    td {
      text-align: left;
      padding: 12px 14px;
      border-bottom: 1px solid var(--hpu-border);
      vertical-align: middle;
    }
    tbody tr:last-child td {
      border-bottom: none;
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
    .template-card {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px;
      border: 1px solid var(--hpu-border);
      border-radius: 8px;
    }
    .template-items summary {
      cursor: pointer;
      color: var(--hpu-accent);
    }
    .template-items summary {
      padding: 2px 0;
    }
    .template-item {
      display: block;
    }
    .template-select-all {
      font-weight: 500;
      padding-bottom: 6px;
      margin-bottom: 2px;
    }
    .template-card-body {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .template-card-body p {
      margin: 0;
      color: var(--hpu-text-muted);
      font-size: 0.9rem;
    }
    .field-end {
      display: flex;
      gap: 6px;
    }
    @media (max-width: 720px) {
      .header-row {
        flex-wrap: nowrap;
        gap: 8px;
      }
      .header-actions {
        gap: 4px;
      }
      .brand-logo {
        height: 36px;
        max-width: min(200px, 42vw);
        min-width: 0;
        object-fit: contain;
      }
      /* Two cards per row on a phone, with tighter padding, so the stats take less height. */
      .stats {
        --hpu-grid-min: 8.5rem;
        margin-bottom: 12px;
      }
      .stats hpu-stat-card {
        /* The card's text sizes come from these tokens: smaller on a phone, so a figure like
           "19854.8 kcal" stays on one line and each card is shorter. */
        --hpu-text-xl: 20px;
        --hpu-text-md: 13px;
        --hpu-text-sm: 12px;
      }
      .stats hpu-stat-card::part(card) {
        padding: var(--hpu-space-2) var(--hpu-space-3);
      }
      /* An odd card out spans the row instead of leaving a gap. */
      .stats > hpu-stat-card:last-child:nth-child(odd) {
        grid-column: 1 / -1;
      }
      .header,
      .content {
        padding-left: 12px;
        padding-right: 12px;
      }
      .content {
        padding-bottom: 28px;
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
    /* Smallest phones: keep menu icon, logo, Add item and the more button on one row. */
    @media (max-width: 400px) {
      .brand-logo {
        max-width: 28vw;
      }
    }
`;
