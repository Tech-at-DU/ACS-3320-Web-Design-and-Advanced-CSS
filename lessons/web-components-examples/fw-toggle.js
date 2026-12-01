// <fw-toggle>: an on/off switch for the framework.
//
// Usage:
//   <fw-toggle>Email me updates</fw-toggle>
//   <fw-toggle checked>Dark mode</fw-toggle>
//   <fw-toggle disabled>Not available</fw-toggle>
//
// Attributes: checked, disabled
// Event:      fw-change, with event.detail.checked (true or false)

const template = document.createElement('template');

template.innerHTML = `
  <style>
    :host {
      display: inline-block;
    }

    /* A real <button> gives us Tab focus, Enter, and Space for free. */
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

    .track {
      box-sizing: border-box;   /* the shadow DOM doesn't get your framework's reset */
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

    /* STATES */

    /* hover */
    button:hover .track {
      background: color-mix(in oklch, var(--color-fg-muted), black 15%);
    }

    /* focus-visible */
    button:focus-visible {
      outline: 3px solid var(--color-accent);
      outline-offset: 2px;
    }

    /* checked: the attribute on <fw-toggle> drives the look */
    :host([checked]) .track {
      background: var(--color-accent);
    }

    :host([checked]) .thumb {
      translate: 1.25rem 0;
    }

    /* disabled: last, so it beats hover */
    :host([disabled]) button {
      opacity: 0.5;
      cursor: not-allowed;
    }

    :host([disabled]) button:hover .track {
      background: var(--color-fg-muted);
    }

    @media (prefers-reduced-motion: reduce) {
      .thumb { transition: none; }
    }
  </style>

  <button type="button" role="switch" aria-checked="false">
    <span class="track"><span class="thumb"></span></span>
    <slot></slot>
  </button>
`;

class FwToggle extends HTMLElement {
  // Only these attributes trigger attributeChangedCallback().
  static observedAttributes = ['checked', 'disabled'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.append(template.content.cloneNode(true));
    this.button = this.shadowRoot.querySelector('button');

    // removeEventListener needs the SAME function that was added.
    // bind() makes one function, stored on the instance, that we
    // can add and remove later, and that keeps `this` pointing here.
    this.handleClick = this.handleClick.bind(this);
  }

  connectedCallback() {
    // Added to the page: start listening.
    this.button.addEventListener('click', this.handleClick);
  }

  disconnectedCallback() {
    // Removed from the page: stop listening.
    this.button.removeEventListener('click', this.handleClick);
  }

  attributeChangedCallback(name) {
    // Runs for attributes already in the HTML (even BEFORE
    // connectedCallback), and again every time one changes.
    // Attribute values are strings, so check presence with hasAttribute().
    if (name === 'checked') {
      this.button.setAttribute('aria-checked', String(this.hasAttribute('checked')));
    }

    if (name === 'disabled') {
      this.button.disabled = this.hasAttribute('disabled');
    }
  }

  handleClick() {
    // Change the ATTRIBUTE. That updates the look (:host([checked]))
    // and calls attributeChangedCallback, which updates aria-checked.
    this.toggleAttribute('checked');

    // Tell the page. bubbles: true lets a parent element listen too.
    this.dispatchEvent(new CustomEvent('fw-change', {
      bubbles: true,
      detail: { checked: this.hasAttribute('checked') },
    }));
  }
}

customElements.define('fw-toggle', FwToggle);
