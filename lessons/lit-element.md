# Lit Reference

[Lit](https://lit.dev) is a small library (about 5 KB) for building Web Components. A Lit component is a standard custom element: it works in plain HTML, React, Vue, or anywhere else. Lit takes care of rendering, attribute syncing, and event listeners, so you write less code that has to stay in sync.

This is a reference for [Web Components 3: Theming and Lit](styling-web-components.md). The complete example is [fw-toggle-lit.js](web-components-examples/fw-toggle-lit.js), the Lit version of the vanilla [fw-toggle.js](web-components-examples/fw-toggle.js).

## Loading Lit

Import it from a CDN at the top of your component file:

```js
import { LitElement, html, css }
  from 'https://cdn.jsdelivr.net/gh/lit/dist@3/core/lit-core.min.js';
```

Load the component with `<script type="module">`, and open the page with **Live Server**, as with any module.

## The shape of a Lit component

```js
class FwBadge extends LitElement {
  // 1. Reactive properties: Lit re-renders when these change
  static properties = {
    variant: { type: String, reflect: true },
  };

  // 2. Styles: scoped to the shadow DOM, like a <style> in a template
  static styles = css`
    :host {
      display: inline-block;
      padding: var(--space-xs) var(--space-sm);
      border-radius: var(--fw-badge-radius, var(--radius-full));
      background: var(--fw-badge-bg, var(--color-accent));
      color: var(--color-on-accent);
    }

    :host([variant="neutral"]) {
      background: var(--color-border);
      color: var(--color-fg);
    }
  `;

  // 3. Defaults
  constructor() {
    super();
    this.variant = 'default';
  }

  // 4. The shadow DOM's HTML
  render() {
    return html`<slot></slot>`;
  }
}

customElements.define('fw-badge', FwBadge);
```

## Reactive properties

```js
static properties = {
  checked: { type: Boolean, reflect: true },
  count:   { type: Number },
  label:   { type: String },
};
```

- **`type`** converts the attribute (always a string) to the property's type. `Boolean` means "true if the attribute is present."
- **`reflect: true`** copies the property back to the attribute. You need it for `:host([checked])` to work when the component changes its own state.
- When a property changes, Lit calls `render()` again and updates only what changed.

**Gotcha:** set defaults in the **constructor**, not as class fields. `checked = false;` written as a class field replaces Lit's reactive property, and the component stops updating.

## Templates: `html`

| Write | Meaning |
|:--|:--|
| `${this.label}` | Insert a value as text |
| `aria-checked=${String(this.checked)}` | Set an attribute |
| `?disabled=${this.disabled}` | Add or remove a boolean attribute |
| `@click=${this._toggle}` | Add an event listener. Lit binds `this` and removes the listener for you. |
| `.value=${this.count}` | Set a **property** on an element, not an attribute |

## Events out

Send events to the page exactly as in vanilla:

```js
_toggle() {
  this.checked = !this.checked;
  this.dispatchEvent(new CustomEvent('fw-change', {
    bubbles: true,
    detail: { checked: this.checked },
  }));
}
```

## Lifecycle

The standard callbacks still work. Call `super` first:

```js
connectedCallback() {
  super.connectedCallback();
  this._timer = setInterval(() => this._tick(), 1000);
}

disconnectedCallback() {
  super.disconnectedCallback();
  clearInterval(this._timer);
}
```

Lit adds `firstUpdated()`, which runs once after the first render, and `updated(changedProperties)`, which runs after each re-render.

## The same rules still apply

Lit doesn't change any of the design rules:

- Use a real `<button>` for anything clickable.
- Style with your tokens, and add component tokens for theming.
- Give every state a visible style, including focus-visible and disabled.
- Handle `prefers-reduced-motion`.

## Resources

- [Lit: Tutorials](https://lit.dev/tutorials/)
- [Lit: Reactive properties](https://lit.dev/docs/components/properties/)
- [Lit: Expressions in templates](https://lit.dev/docs/templates/expressions/)
- [Lit Playground](https://lit.dev/playground/): try components in the browser
