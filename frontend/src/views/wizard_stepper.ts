/**
 * Progress header of the first-setup wizard: numbered circles with the step label, the
 * active step in the accent colour, finished steps ticked, thin connectors between them.
 * On a phone it collapses to "Step 2 of 5 · Duration" with a thin progress bar.
 *
 * ha-panel-ui has no stepper component, so this is a small one built on its CSS tokens.
 */

import { css, html, type TemplateResult } from "lit";

export interface StepperStep {
  id: string;
  label: string;
}

export interface StepperText {
  /** Accessible name of the whole stepper. */
  label: string;
  /** Screen reader text for a finished step. */
  done: string;
  /** "Step 2 of 5 · Duration" for the compact form. */
  compact: string;
}

export function renderStepper(steps: StepperStep[], current: number, text: StepperText): TemplateResult {
  const percent = steps.length ? Math.round(((current + 1) / steps.length) * 100) : 0;
  return html`
    <nav class="stepper" aria-label=${text.label}>
      <ol class="stepper-full">
        ${steps.map((step, i) => {
          const state = i < current ? "done" : i === current ? "active" : "todo";
          return html`<li
            class="step ${state}"
            data-step=${step.id}
            aria-current=${state === "active" ? "step" : "false"}
          >
            <span class="step-dot" aria-hidden="true">${state === "done" ? "✓" : i + 1}</span>
            <span class="step-label">${step.label}</span>
            ${state === "done" ? html`<span class="sr-only">(${text.done})</span>` : ""}
          </li>`;
        })}
      </ol>
      <div class="stepper-compact">
        <p class="stepper-compact-text">${text.compact}</p>
        <div
          class="stepper-bar"
          role="progressbar"
          aria-valuemin="1"
          aria-valuemax=${steps.length}
          aria-valuenow=${current + 1}
          aria-label=${text.compact}
        >
          <span style="width: ${percent}%"></span>
        </div>
      </div>
    </nav>
  `;
}

export const stepperStyles = css`
  .stepper {
    margin: 0 0 16px;
  }
  .stepper-full {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .step {
    flex: 1 1 0;
    min-width: 0;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
  }
  /* The thin connector runs from this circle to the next one. */
  .step:not(:last-child)::after {
    content: "";
    position: absolute;
    top: 14px;
    left: calc(50% + 20px);
    right: calc(-50% + 20px);
    height: 2px;
    background: var(--hpu-border);
  }
  .step.done:not(:last-child)::after {
    background: var(--hpu-primary-solid, var(--hpu-accent));
  }
  .step-dot {
    box-sizing: border-box;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.8rem;
    font-weight: 600;
    border: 2px solid var(--hpu-border);
    color: var(--hpu-text-muted);
    background: var(--hpu-surface);
  }
  .step.active .step-dot {
    background: var(--hpu-primary-solid, var(--hpu-accent));
    border-color: var(--hpu-primary-solid, var(--hpu-accent));
    color: var(--hpu-primary-on, #fff);
  }
  .step.done .step-dot {
    border-color: var(--hpu-primary-solid, var(--hpu-accent));
    color: var(--hpu-primary-solid, var(--hpu-accent));
  }
  .step-label {
    font-size: 0.75rem;
    color: var(--hpu-text-muted);
    overflow-wrap: anywhere;
  }
  .step.active .step-label {
    color: var(--hpu-text);
    font-weight: 600;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .stepper-compact {
    display: none;
  }
  .stepper-compact-text {
    margin: 0 0 6px;
    font-size: 0.85rem;
    font-weight: 600;
  }
  .stepper-bar {
    height: 4px;
    border-radius: 2px;
    background: var(--hpu-border);
    overflow: hidden;
  }
  .stepper-bar > span {
    display: block;
    height: 100%;
    background: var(--hpu-primary-solid, var(--hpu-accent));
  }
  @media (max-width: 720px) {
    .stepper-full {
      display: none;
    }
    .stepper-compact {
      display: block;
    }
  }
`;
