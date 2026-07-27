# Phoenix Static Kit

A beginner-friendly, dependency-free vanilla JavaScript SDK for static
websites. No framework, no backend, no database — just small ES modules
you drop into any HTML page.

**AI is optional.** Every example below works with plain HTML, CSS, and
JavaScript. You do not need Claude, an AI assistant, or any code generator
to use this SDK — AI is only useful if you *want* help learning it.

[Live demo](./demo/index.html) · [MIT Licensed](./LICENSE)

## Features

| Module | What it does |
| --- | --- |
| `mobile-menu` | Accessible responsive nav toggle with focus handling |
| `dark-mode` | Persisted light/dark theme with system-preference detection |
| `seo` | Sets title, meta description, canonical URL, robots tag |
| `open-graph` | Sets `og:*` and `twitter:*` social preview metadata |
| `copyright-year` | Keeps a footer copyright year current automatically |
| `form-validation` | Accessible, data-attribute driven form validation |
| `accessibility` | Skip link, live-region announcer, focus trap, accessible modal |

Every module is a plain ES module with zero dependencies. Import only
what you use — the package has `"sideEffects": false` and per-module
entry points, so bundlers (Vite, webpack, Rollup, esbuild) will
tree-shake away anything you don't import.

## Quick start

### Option 1 — no build step (plain HTML)

Import straight from a CDN as an ES module. No npm install required:

```html
<script type="module">
  import { initDarkMode, initMobileMenu } from 'https://cdn.jsdelivr.net/npm/phoenix-static-kit/src/index.js';

  initDarkMode();
  initMobileMenu();
</script>
```

### Option 2 — npm + bundler (Next.js, Astro, Vite, etc.)

```bash
npm install phoenix-static-kit
```

```js
import { initDarkMode, initMobileMenu } from 'phoenix-static-kit';
// or, for a smaller import in a bundler that tree-shakes per-module:
import { initDarkMode } from 'phoenix-static-kit/dark-mode';

initDarkMode();
initMobileMenu();
```

### Option 3 — single `<script>` tag, no modules

A pre-built, minified bundle is included for pages that don't use
`type="module"`. It exposes a `PhoenixStaticKit` global:

```html
<script src="https://cdn.jsdelivr.net/npm/phoenix-static-kit/dist/phoenix-static-kit.min.js"></script>
<script>
  PhoenixStaticKit.initDarkMode();
  PhoenixStaticKit.initMobileMenu();
</script>
```

## Modules

### Mobile Menu

```html
<button data-menu-toggle aria-expanded="false" aria-controls="site-menu">Menu</button>
<nav id="site-menu" data-menu>
  <a href="/">Home</a>
  <a href="/about">About</a>
</nav>
```

```js
import { initMobileMenu } from 'phoenix-static-kit/mobile-menu';

initMobileMenu();
// or override any default:
initMobileMenu({
  toggleSelector: '[data-menu-toggle]',
  menuSelector: '[data-menu]',
  openClass: 'is-open',      // class toggled on <html> and the menu
  closeOnLinkClick: true,     // close when a nav link is clicked
  closeOnOutsideClick: true,
  lockScroll: true,           // prevent body scroll while open
});
```

Handles `aria-expanded`, moves focus into the menu on open and back to
the toggle on close, and closes on <kbd>Escape</kbd>. Style `.is-open`
in your CSS to actually show/hide the menu.

### Dark Mode

```html
<button data-theme-toggle aria-pressed="false">Toggle theme</button>
```

```css
:root[data-theme='dark'] {
  --color-bg: #111318;
  --color-text: #f3f4f6;
}
```

```js
import { initDarkMode } from 'phoenix-static-kit/dark-mode';

const theme = initDarkMode();
theme.set('dark');    // or 'light'
theme.toggle();
theme.get();           // 'dark' | 'light'
```

Respects the visitor's OS preference (`prefers-color-scheme`) on first
visit, then remembers their explicit choice in `localStorage`.

**Avoiding a flash of the wrong theme:** run a tiny inline script in
`<head>`, before your CSS, that reads `localStorage` and sets the
`data-theme` attribute immediately — then `initDarkMode()` (loaded as a
module later) just picks up the existing value:

```html
<script>
  (function () {
    var saved = localStorage.getItem('phoenix-theme');
    var theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

### SEO Helper

```js
import { setSEO } from 'phoenix-static-kit/seo';

setSEO({
  title: 'About Us — Acme Co.',
  description: 'Learn about Acme Co. and what we do.',
  canonical: 'https://acme.example/about',
  robots: 'index, follow',
  lang: 'en',
});
```

Useful for pages whose content (and metadata) is generated client-side.
For plain static HTML, prefer setting these tags directly in your
`<head>` — search engines read the HTML before JavaScript runs.

### Open Graph

```js
import { setOpenGraph } from 'phoenix-static-kit/open-graph';

setOpenGraph({
  title: 'About Us — Acme Co.',
  description: 'Learn about Acme Co. and what we do.',
  image: 'https://acme.example/og-image.png',
  url: 'https://acme.example/about',
  siteName: 'Acme Co.',
});
```

Sets both `og:*` tags and the matching `twitter:*` tags so link
previews look right on every platform.

### Copyright Year

```html
<footer>&copy; <span data-copyright-year></span> Acme Co.</footer>
```

```js
import { initCopyrightYear } from 'phoenix-static-kit/copyright-year';

initCopyrightYear();
// or render a range, e.g. "2020–2026":
initCopyrightYear({ startYear: 2020 });
```

### Form Validation

```html
<label for="email">Email</label>
<input id="email" name="email" type="email" data-validate="required|email" />
<span id="email-error" class="field-error" aria-live="polite"></span>
```

```js
import { initFormValidation } from 'phoenix-static-kit/form-validation';

initFormValidation('#signup-form', {
  onValid(form) {
    // called instead of a normal submit — do your fetch() here
    console.log('valid!', new FormData(form));
  },
});
```

Built-in rules (combine with `|` in `data-validate`):

- `required`
- `email`
- `minlength:N`
- `maxlength:N`
- `pattern:REGEX`
- `match:#otherFieldSelector` (e.g. confirm-password)

Add your own rules:

```js
initFormValidation('#signup-form', {
  rules: {
    username: (value) => /^[a-z0-9_]{3,20}$/i.test(value) || 'Letters, numbers, and _ only.',
  },
});
```

Errors are written into the element referenced by `aria-describedby`
(or auto-created if missing), and the invalid field gets
`aria-invalid="true"` — so screen readers announce the error the
same way sighted users see it.

### Accessibility Helpers

```js
import { injectSkipLink, announce, initModal } from 'phoenix-static-kit/accessibility';

injectSkipLink();          // adds a "Skip to content" link targeting <main>
announce('Saved!');        // reads a message to screen reader users
initModal('#my-modal');    // wires up open/close/focus-trap for a dialog
```

Modal markup contract:

```html
<button data-modal-open="my-modal">Open</button>
<div id="my-modal" data-modal role="dialog" aria-modal="true" aria-labelledby="my-modal-title" hidden>
  <h2 id="my-modal-title">Title</h2>
  <button data-modal-close>Close</button>
</div>
```

## Demo site

The `/demo` folder is a complete example page using every module,
built to WCAG 2.2 AA and tested at 320px–1440px with no horizontal
scroll. Run it locally:

```bash
npm install
npm run demo
```

Then open <http://localhost:8080>.

## Building the bundled dist files

The `/src` modules are the source of truth and need no build step.
`dist/phoenix-static-kit.min.js` (global) and
`dist/phoenix-static-kit.esm.min.js` (minified ESM) are generated with:

```bash
npm run build
```

## Browser support

Modern evergreen browsers (Chrome, Firefox, Safari, Edge). Uses
standard ES2019+ features — no polyfills included.

## License

MIT © Marimer Cruz
