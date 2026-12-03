# Web Components 3: Theming and Lit

Your components already use your framework's tokens. Today you'll give them a **theming API**, so a developer can restyle a component from the outside without editing its code. Then you'll see **Lit**, a small library that builds the same components with fewer moving parts.

This is the last class before the [Web Components] assignment is due (**Tue, Dec 8**). The second half of class is work time.

## Today

| Time | What |
|:--|:--|
| 20 min | **Show and tell:** your Component 1 |
| 20 min | **Part 1: Theming concepts** |
| 25 min | **Part 2: Make Component 1 themeable** |
| 10 min | Break |
| 40 min | **Part 3: Lit** |
| 50 min | **Part 4: Finish Component 2** |

## Learning Objectives

1. Explain what crosses the shadow boundary, and what the page can override
2. Give a component a theming API with component tokens and fallbacks
3. Expose inner elements with `part` and style them with `::part()`
4. Compare a vanilla component with the same component in Lit

---

## Show and tell (20 min)

Each person gets about **1 minute**: show your Component 1 on `web-components.html`, in at least two variants.

---

## Part 1: Theming concepts (20 min)

### See it first

Open [web-components-examples/theming.html](web-components-examples/theming.html) with Live Server. It shows the same `<fw-card>` styled four ways, **all from the page**. None of them changes `fw-card.js`.

### Recap: the shadow boundary

| From the page | Reaches inside the component? |
|:--|:--|
| Selectors: `h3 { }`, `fw-card button { }` | ❌ No |
| Custom properties (tokens) | ✅ Yes, they inherit in |
| Inherited properties: `color`, `font` | ✅ Yes |
| Rules on the element itself: `fw-card { }` | ✅ Yes, and they **beat** `:host` |
| `fw-card::part(header) { }` | ✅ Yes, if the component marks the element with `part="header"` |

### 1. The page beats `:host`

When the page's CSS and the component's `:host` rule set the same property on the element, **the page wins**:

```css
/* inside the component */
:host { display: block; }

/* in the page: this wins */
fw-card.inline { display: inline-block; }
```

That's a feature. `:host` sets **defaults**, and developers can override them.

### 2. Component tokens with fallbacks

Your component uses framework tokens like `--color-surface`. To let developers restyle **one** component without changing the whole framework, give it its own tokens, with the framework tokens as **fallbacks**:

```css
/* inside fw-card */
:host {
  background: var(--fw-card-bg, var(--color-surface));
  border-radius: var(--fw-card-radius, var(--radius-md));
}
```

Read `var(--fw-card-bg, var(--color-surface))` as: "use `--fw-card-bg` if someone set it, otherwise the framework's `--color-surface`." Now a developer can re-theme cards from the page:

```css
fw-card.promo {
  --fw-card-bg: var(--accent-100);
  --fw-card-radius: 0;
}
```

This is how real design systems work. Web Awesome, Material Web, and Spectrum each document a list of component tokens.

**Name them with your prefix and the component name:** `--fw-card-bg`, `--fw-toggle-on`. Then they never clash with the framework's tokens.

### 3. `::part()` exposes an inner element

For bigger changes, mark an inner element with `part`:

```html
<!-- inside the template -->
<header part="header"><slot name="header"></slot></header>
```

Then the page can style that element directly:

```css
fw-card::part(header) {
  background: var(--color-accent);
}
```

Only elements with a `part` attribute are exposed. Everything else stays private. **Expose a few parts you're happy for developers to restyle.** Don't expose everything.

### 4. Dark mode comes free

If your framework's role tokens use `light-dark()`, your components follow dark mode with no extra code. The tokens are resolved where they're used, inside the component. The last card in `theming.html` sits in a `color-scheme: dark` section and turns dark, but `fw-card.js` never mentions dark mode.

### Which tool when?

| Developer wants to... | Use |
|:--|:--|
| Change the whole framework's look | Framework tokens: `--color-accent`, `--radius-md` |
| Change one component's colors or sizes | Component tokens: `--fw-card-bg` |
| Restyle one inner element in ways you didn't predict | `::part()` |
| Change size, margin, or display | A rule on the element: `fw-card { }` |

---

## Part 2: Make Component 1 themeable (25 min)

Work on **your** Component 1. Compare with [fw-card.js](web-components-examples/fw-card.js) if you get stuck.

1. Choose **3–4 values** a developer might want to change, such as the background, the accent color, the radius, or the padding.
2. For each one, replace `var(--framework-token)` with `var(--fw-yourname-thing, var(--framework-token))`.
3. Add `part="..."` to **one or two** inner elements.
4. In `web-components.html`, add a themed example that sets your component tokens, and one that uses `::part()`.
5. Document the theming API in your README:
   ```markdown
   | Token | Default | Controls |
   |:--|:--|:--|
   | `--fw-badge-bg` | `--color-accent` | Background |
   ```

**Done when:**

- [ ] The default component looks the same as before.
- [ ] The themed example looks clearly different, and you didn't edit the component's file to make it.
- [ ] Switching your OS to dark mode changes the component.
- [ ] Your README lists the component's tokens and parts.

---

## Part 3: Lit (40 min)

[Lit](https://lit.dev) is a small library for building Web Components. A Lit component **is** a standard custom element, so it works anywhere `fw-toggle` works. Lit handles the repetitive parts for you.

**For the assignment:** Component 1 must be vanilla. **Component 2 can use Lit or vanilla.**

### See it: the same switch, twice

Open [web-components-examples/lit.html](web-components-examples/lit.html). It shows `<fw-toggle>` (vanilla) and `<fw-toggle-lit>` side by side. They look and behave the same. Open [fw-toggle.js](web-components-examples/fw-toggle.js) and [fw-toggle-lit.js](web-components-examples/fw-toggle-lit.js) side by side and find each of these:

| In vanilla you wrote... | In Lit you write... |
|:--|:--|
| `template.innerHTML` and `cloneNode()` | A `render()` method that returns `` html`...` `` |
| A `<style>` inside the template | `` static styles = css`...` `` |
| `static observedAttributes` and `attributeChangedCallback` | `static properties = { checked: { type: Boolean, reflect: true } }` |
| `this.button.setAttribute('aria-checked', ...)` | `` aria-checked=${String(this.checked)} `` in the template |
| `bind()`, `addEventListener`, `removeEventListener` | `` @click=${this._toggle} `` |
| `this.toggleAttribute('checked')` | `this.checked = !this.checked` |

Both files are about the same length. What Lit removes is **things to keep in sync**. With vanilla, you update the attribute, the ARIA state, and the listeners yourself. In Lit, you change a property and Lit re-renders.

### Exercise (25 min)

Rebuild **your** Component 1 in Lit, in a new file, for example `elements/fw-badge-lit.js`. Use the [Lit reference](lit-element.md) and `fw-toggle-lit.js` as guides.

**Done when:** the Lit version looks the same as your vanilla version, and its variant attribute works through `static properties`.

Then decide: will you build Component 2 in Lit or vanilla? Write one sentence in your design log explaining why.

---

## Part 4: Finish Component 2 (50 min)

This is your last work time before the deadline. Use the checklist from the [assignment](../assignments/web-components.md#component-2-an-interactive-component):

- [ ] Responds to clicks and keys (use a real `<button>` inside)
- [ ] Listeners added in `connectedCallback` and removed in `disconnectedCallback` (or Lit's `@event`)
- [ ] At least one observed attribute (or a Lit reactive property with `reflect: true`)
- [ ] Dispatches a `CustomEvent` with `bubbles: true`
- [ ] Every state in your state matrix looks different, including focus-visible
- [ ] Uses only tokens, with component tokens for theming
- [ ] On `web-components.html` with a usage example, and in your README

**Done when:** the checklist is complete, or you've written down what's left in your design log.

---

## After Class

- The [Web Components] assignment (both components) is due **Tue, Dec 8**.
- Tuesday: [View Transitions](view-transitions.md) and the final review.

## Resources

- [MDN: ::part()](https://developer.mozilla.org/en-US/docs/Web/CSS/::part)
- [MDN: :host](https://developer.mozilla.org/en-US/docs/Web/CSS/:host)
- [Web Awesome: customizing components](https://webawesome.com/docs/customizing): a real design system's theming API
- [Lit reference](lit-element.md)

[Web Components]: ../assignments/web-components.md
