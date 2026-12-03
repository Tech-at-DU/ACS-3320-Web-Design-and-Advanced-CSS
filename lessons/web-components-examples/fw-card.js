// <fw-card>: a card component for the framework.
//
// Usage:
//   <fw-card variant="elevated">
//     <h3 slot="header">Title</h3>
//     <p>Body text goes in the default slot.</p>
//     <span slot="footer">Footer text</span>
//   </fw-card>
//
// Theming API (set these on fw-card from the page):
//   --fw-card-bg        background       (default: --color-surface)
//   --fw-card-border    border color     (default: --color-border)
//   --fw-card-radius    corner radius    (default: --radius-md)
//   --fw-card-padding   inner padding    (default: --space-lg)
// Parts: header, footer   e.g.  fw-card::part(header) { ... }

const template = document.createElement('template');

template.innerHTML = `
  <style>
    /* :host is the <fw-card> element itself. Custom elements
       are inline by default, so make it a block. */
    :host {
      display: block;
      /* Tokens are custom properties, and custom properties
         inherit INTO the shadow DOM. This is how the component
         matches the framework. */
      /* Component tokens with fallbacks:
         var(--fw-card-bg, var(--color-surface)) means "use --fw-card-bg
         if the page set it, otherwise the framework's --color-surface". */
      background: var(--fw-card-bg, var(--color-surface));
      border: 1px solid var(--fw-card-border, var(--color-border));
      border-radius: var(--fw-card-radius, var(--radius-md));
      overflow: hidden;
    }

    /* An attribute on the element switches the variant. No JavaScript. */
    :host([variant="elevated"]) {
      border-color: transparent;
      box-shadow: var(--shadow-md);
    }

    header { padding: var(--space-md) var(--fw-card-padding, var(--space-lg)) 0; }

    /* Less padding at the bottom: the slotted <p> brings its own
       bottom margin from the framework. */
    .body  { padding: var(--space-sm) var(--fw-card-padding, var(--space-lg)); }

    footer {
      padding: var(--space-md) var(--fw-card-padding, var(--space-lg));
      border-top: 1px solid var(--fw-card-border, var(--color-border));
      font-size: var(--font-size-sm);
      color: var(--color-fg-muted);
    }

    /* ::slotted() styles elements the page put in a slot.
       It's a FALLBACK: if the page's CSS sets the same property,
       the page wins. (The framework's h3 margin beats any ::slotted
       margin.) Use it for properties the framework doesn't set. */
    ::slotted([slot="footer"]) { font-weight: 600; }
  </style>

  <!-- part="..." lets the page style these elements with ::part() -->
  <header part="header"><slot name="header"></slot></header>
  <div class="body"><slot></slot></div>
  <footer part="footer"><slot name="footer"></slot></footer>
`;

class FwCard extends HTMLElement {
  constructor() {
    super();
    // The shadow root is the component's private DOM.
    this.attachShadow({ mode: 'open' });
    // Clone the template so every card gets its own copy.
    this.shadowRoot.append(template.content.cloneNode(true));
  }
}

customElements.define('fw-card', FwCard);
