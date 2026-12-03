// <fw-toggle-lit>: the same switch as fw-toggle.js, built with Lit.
// Compare the two files side by side.
//
// Usage:   <fw-toggle-lit checked>Dark mode</fw-toggle-lit>
// Event:   fw-change, with event.detail.checked

import { LitElement, html, css }
  from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';

class FwToggleLit extends LitElement {
  // Reactive properties. Lit watches these:
  // - type: Boolean maps the checked ATTRIBUTE to a true/false PROPERTY
  // - reflect: true writes the property back to the attribute,
  //   so :host([checked]) still works.
  // (Replaces observedAttributes and attributeChangedCallback.)
  static properties = {
    checked: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  // Same CSS as the vanilla version. Lit puts it in the shadow DOM.
  static styles = css`
    :host { display: inline-block; }

    button {
      display: inline-flex;
      align-items: center;
      gap: var(--space-sm);
      padding: var(--space-xs);
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      border-radius: var(--radius-md);
      cursor: pointer;
    }

    button:focus-visible {
      outline: 3px solid var(--color-accent);
      outline-offset: 2px;
    }

    .track {
      box-sizing: border-box;
      flex-shrink: 0;
      width: 2.75rem;
      height: 1.5rem;
      padding: 0.25rem;
      border-radius: var(--radius-full);
      background: var(--color-fg-muted);
      transition: background-color var(--duration-base) var(--ease-out);
    }

    .thumb {
      display: block;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: white;
      transition: translate var(--duration-base) var(--ease-out);
    }

    :host([checked]) .track { background: var(--color-accent); }
    :host([checked]) .thumb { translate: 1.25rem 0; }

    :host([disabled]) button { opacity: 0.5; cursor: not-allowed; }

    @media (prefers-reduced-motion: reduce) {
      .thumb { transition: none; }
    }
  `;

  constructor() {
    super(); // You must call super() ! 
    // Set defaults HERE, not as class fields (checked = false;).
    // A class field would replace Lit's reactive property.
    this.checked = false;
    this.disabled = false;
  }

  // render() returns the shadow DOM. Lit re-runs it when a property
  // changes and updates only the parts that changed.
  //   aria-checked=${...}  sets an attribute
  //   ?disabled=${...}     adds or removes a boolean attribute
  //   @click=${...}        adds a listener (and removes it for you)
  render() {
    return html`
      <button
        type="button"
        role="switch"
        aria-checked=${String(this.checked)}
        ?disabled=${this.disabled}
        @click=${this._toggle}
      >
        <span class="track"><span class="thumb"></span></span>
        <slot></slot>
      </button>
    `;
  }

  _toggle() {
    this.checked = !this.checked;   // Lit re-renders and reflects the attribute

    this.dispatchEvent(new CustomEvent('fw-change', {
      bubbles: true,
      detail: { checked: this.checked },
    }));
  }
}

customElements.define('fw-toggle-lit', FwToggleLit);
