# Web Components 2: Interactive Components

Last week you built a **static** component: it looked right, but it didn't do anything. Today you'll build one that **responds**: it listens for clicks and keys, keeps track of its state, and tells the page when something changes. That's everything you need for Component 2 of the [Web Components] assignment.

## Today

| Time | What |
|:--|:--|
| 30 min | **Show and tell:** your CSS Framework v1.0 |
| 10 min | **Recap:** Part 1 in five minutes |
| 15 min | **Part 1: Concepts** |
| 70 min | **Part 2: Build-along** (self-paced) |
| 10 min | Break |
| 30 min | **Part 3: Start your Component 2** |

## Learning Objectives

1. Choose the right lifecycle callback for setup and cleanup
2. Use attributes as a component's public API, and style state with `:host([...])`
3. Handle events inside a component, and send a `CustomEvent` out to the page
4. Make an interactive component keyboard accessible

---

## Show and tell (30 min)

Each person gets about **1 minute**: show your framework v1.0. Show one component, and your real-world test: what broke when you linked your framework to a page you didn't write?

---

## Recap: Part 1 (10 min)

Every component from last week had the same shape:

```js
const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host { display: block; background: var(--color-surface); }   /* tokens cross the shadow boundary */
  </style>
  <slot></slot> <!-- the page's content goes here -->
`;

class FwCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });                        // a private DOM
    this.shadowRoot.append(template.content.cloneNode(true));  // a copy of the template
  }
}

customElements.define('fw-card', FwCard);   // the name needs a hyphen
```

- Load components with `<script type="module">`, and open the page with **Live Server**.
- Your framework's **rules** don't reach inside the shadow DOM. Its **tokens** (custom properties) do.
- **Slotted** content stays in the page, so your framework still styles it.
- `:host([variant="elevated"])` styles the element based on its attributes.

**Check yourself:**

1. Your framework sets `h3 { color: var(--color-accent); }`. An `<h3>` typed into a component's template is not the accent color. Why?
2. Why does `<fw-card>` need `:host { display: block; }`?

<details>
<summary>Answers</summary>

1. The template's `<h3>` is inside the shadow DOM, so the framework's `h3` rule can't reach it. An `<h3>` passed in through a slot would be the accent color.
2. Custom elements are `display: inline` by default.
</details>

---

## Part 1: Concepts (15 min)

### See it first

Open [web-components-examples/toggle.html](web-components-examples/toggle.html) with Live Server. Click the switches, press **Tab** and **Space**, and watch the log. Then read [fw-toggle.js](web-components-examples/fw-toggle.js): it's about 60 lines of JavaScript, most of it comments.

### 1. Lifecycle: when your code runs

| Callback | Runs when | Use it to |
|:--|:--|:--|
| `constructor()` | The element is created | Attach the shadow root and copy the template |
| `connectedCallback()` | It's added to the page | **Start** things: add event listeners, start timers |
| `disconnectedCallback()` | It's removed from the page | **Stop** things: remove listeners, clear timers |
| `attributeChangedCallback()` | An observed attribute changes | Update the inside to match |

Whatever you start in `connectedCallback`, stop in `disconnectedCallback`. Otherwise a removed component keeps running in the background.

### 2. Attributes are the component's API

A developer controls your component with attributes, just like `<input disabled>` or `<details open>`:

```html
<fw-toggle checked>Dark mode</fw-toggle>
```

To react when an attribute changes, list it in `observedAttributes`:

```js
static observedAttributes = ['checked', 'disabled'];

attributeChangedCallback(name) {
  if (name === 'checked') { /* update the inside */ }
}
```

- Attribute values are **strings**. For on/off attributes, check `this.hasAttribute('checked')`.
- `attributeChangedCallback` runs for attributes **already in the HTML**, before `connectedCallback`. Create everything it needs in the constructor.
- **Keep state in the attribute.** When the user flips the switch, set the attribute with `this.toggleAttribute('checked')`. Then CSS can style the state with `:host([checked])`, and the developer can read it like any other attribute.

### 3. Events: in and out

**In:** the component listens to its own inside, such as a click on its button.

**Out:** the component tells the page what happened with a `CustomEvent`:

```js
this.dispatchEvent(new CustomEvent('fw-change', {
  bubbles: true,                                   // so the page can listen on a parent
  detail: { checked: this.hasAttribute('checked') } // data for the listener
}));
```

The page listens like it would for any event:

```js
document.addEventListener('fw-change', (event) => {
  console.log(event.detail.checked);
});
```

### 4. Use a real `<button>` inside

Put a real `<button>` inside the shadow DOM, and you get keyboard support **for free**: Tab focuses it, Enter and Space click it, and `disabled` makes it skip focus. Add ARIA to describe what kind of control it is, for example `role="switch"` with `aria-checked="true"` or `"false"`.

### 5. Shadow DOM or light DOM?

Both are allowed for Component 2.

- **Shadow DOM:** the inside is private and predictable. Style it with your tokens.
- **Light DOM** (no `attachShadow`, build children with `this.innerHTML` or `this.append(...)`): your framework styles everything inside, but page CSS can also break it.

Use shadow DOM unless you have a reason not to.

---

## Part 2: Build-along (70 min)

Build `<fw-toggle>`, a switch, in your framework repo. Each step ends with **Done when**. If you get stuck, compare with [fw-toggle.js](web-components-examples/fw-toggle.js).

### Setup (5 min)

1. Create `elements/fw-toggle.js` (use your prefix).
2. In `web-components.html`, load it and add three toggles:
   ```html
   <script type="module" src="elements/fw-toggle.js"></script>
   ```
   ```html
   <p><fw-toggle>Email me updates</fw-toggle></p>
   <p><fw-toggle checked>Dark mode</fw-toggle></p>
   <p><fw-toggle disabled>Not available</fw-toggle></p>
   ```

**Done when:** the page opens in Live Server and shows the three labels as plain text.

### Step 1: The template (15 min)

Build the template and class the same way as last week, with a `<button>` inside:

```js
const template = document.createElement('template');

template.innerHTML = `
  <style>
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

    .track {
      box-sizing: border-box;
      width: 2.75rem;
      height: 1.5rem;
      padding: 0.25rem;
      border-radius: var(--radius-full);
      background: var(--color-fg-muted);
    }

    .thumb {
      display: block;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: white;
    }
  </style>

  <button type="button" role="switch" aria-checked="false">
    <span class="track"><span class="thumb"></span></span>
    <slot></slot>
  </button>
`;
```

Notice `box-sizing: border-box` on `.track`: your framework's reset doesn't reach inside the shadow DOM either.

**Done when:** three switches appear, and pressing **Tab** moves focus from one to the next, before you've written any event code.

### Step 2: Listen for clicks (15 min)

1. In the constructor, after copying the template, save the button and a **bound** copy of the click handler:
   ```js
   this.button = this.shadowRoot.querySelector('button');
   this.handleClick = this.handleClick.bind(this);
   ```
   `removeEventListener` only works with the **same** function that was added. `bind()` creates one function you can add and remove, and keeps `this` pointing at the component.
2. Add and remove the listener in the lifecycle callbacks:
   ```js
   connectedCallback() {
     this.button.addEventListener('click', this.handleClick);
   }

   disconnectedCallback() {
     this.button.removeEventListener('click', this.handleClick);
   }

   handleClick() {
     console.log('clicked');
   }
   ```

**Done when:** clicking a switch, or pressing Space while it's focused, logs `clicked`.

### Step 3: Keep state in an attribute (10 min)

1. In `handleClick`, replace the `console.log` with:
   ```js
   this.toggleAttribute('checked');
   ```
2. In the template's style, show the checked state:
   ```css
   :host([checked]) .track { background: var(--color-accent); }
   :host([checked]) .thumb { translate: 1.25rem 0; }
   ```
3. Add a transition to `.track` and `.thumb` with your motion tokens. Add a `prefers-reduced-motion` rule that removes the thumb's transition.

**Done when:** clicking flips the switch. "Dark mode" starts switched on, because it has `checked` in the HTML. In DevTools → Elements, the `checked` attribute appears and disappears as you click.

### Step 4: Observe attributes (10 min)

The button's `aria-checked` and `disabled` need to follow the component's attributes:

```js
static observedAttributes = ['checked', 'disabled'];

attributeChangedCallback(name) {
  if (name === 'checked') {
    this.button.setAttribute('aria-checked', String(this.hasAttribute('checked')));
  }
  if (name === 'disabled') {
    this.button.disabled = this.hasAttribute('disabled');
  }
}
```

Then style the disabled state:

```css
:host([disabled]) button { opacity: 0.5; cursor: not-allowed; }
```

**Done when:** in DevTools, adding or removing `checked` on a `<fw-toggle>` flips the switch **and** changes `aria-checked` on its inner button. The disabled switch can't be clicked, and Tab skips it.

### Step 5: Tell the page (10 min)

1. At the end of `handleClick`, dispatch an event:
   ```js
   this.dispatchEvent(new CustomEvent('fw-change', {
     bubbles: true,
     detail: { checked: this.hasAttribute('checked') },
   }));
   ```
2. In `web-components.html`, add `<p id="log"></p>` and listen for the event:
   ```html
   <script>
     document.addEventListener('fw-change', (event) => {
       document.querySelector('#log').textContent =
         `${event.target.textContent.trim()}: ${event.detail.checked ? 'on' : 'off'}`;
     });
   </script>
   ```

**Done when:** flipping any switch updates the log with that switch's label and state. Changing the attribute in DevTools does **not** update the log. Can you explain why?

### Step 6: Check every state (5 min)

1. Add hover and focus-visible styles for the button inside the template. Use your tokens.
2. Write the toggle's **state matrix** in `DESIGN-LOG.md`: default, hover, focus-visible, checked, disabled.
3. Test with the keyboard only: Tab to each switch, press Space, and check the focus ring.

**Done when:** every row of your state matrix looks different on screen, and the whole component works without a mouse.

---

## Part 3: Start your Component 2 (30 min)

Component 2 must be **your own design**, not a copy of `fw-toggle`. Choose one:

| Component | Attribute | Event | Inner element |
|:--|:--|:--|:--|
| **Disclosure / accordion** | `open` | `fw-change` with `{ open }` | A `<button>` that shows or hides a slot |
| **Counter / stepper** | `value`, `min`, `max` | `fw-change` with `{ value }` | Two `<button>`s and an `<output>` |
| **Dismissible alert** | `variant`, `dismissed` | `fw-dismiss` | A close `<button>` |
| **Tabs** (harder) | `selected` | `fw-select` with `{ index }` | A `<button>` per tab, with arrow-key support |

1. Write its **state matrix** in `DESIGN-LOG.md` before you write code.
2. Build it with the steps from today: template → listener → attribute state → observed attributes → event.
3. Add it to `web-components.html` with a usage example.

**Done when:** you have a working first version that responds to a click or key and changes an attribute. You'll finish the rest of the checklist at home.

### Stretch

- **Property API:** add a `get checked()` and `set checked(value)` to your toggle, so JavaScript can write `toggle.checked = true`.
- **A "smart" component** (assignment stretch): a timer or carousel. Start its `setInterval` in `connectedCallback` and clear it in `disconnectedCallback`. The blink and slideshow examples in the [simple-component repo](https://github.com/Tech-at-DU/simple-component) show this pattern.
- **Form-associated:** make your toggle submit a value with its form. Search for "form-associated custom elements".

---

## After Class

- Finish **Component 2**. The [Web Components] assignment (both components) is due **Tue, Dec 8**.
- Thursday: [Styling Web Components](styling-web-components.md) (`::part()` and theming) and [Lit](lit-element.md).

## Using AI here

- **Review:** "Here is my component. Check it against this list: listeners added in connectedCallback and removed in disconnectedCallback, observedAttributes, a CustomEvent with bubbles, and keyboard support. List what's missing. No code."
- **Explain:** "Why does `removeEventListener` need the same function reference? Explain with my code."
- **Debug:** paste the console error and the code around it.

## Resources

- [MDN: Using custom elements (lifecycle callbacks)](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements#custom_element_lifecycle_callbacks)
- [MDN: Creating and dispatching events](https://developer.mozilla.org/en-US/docs/Web/Events/Creating_and_triggering_events)
- [MDN: ARIA switch role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/switch_role)
- [WAI-ARIA patterns](https://www.w3.org/WAI/ARIA/apg/patterns/) for accordions, tabs, and more

[Web Components]: ../assignments/web-components.md
