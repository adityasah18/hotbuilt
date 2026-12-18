# HOT.BUILT — Technical Documentation

This document explains **how the code works** — architecture, features, data flow, and the logic behind each interactive piece. For instructions on changing colors/text/products, see `CUSTOMIZATION_GUIDE.md` instead.

## Overview

HOT.BUILT is a static marketing/e-commerce landing page for a hot-sauce-kit brand. It's built with plain HTML, CSS, and vanilla JavaScript — no framework, no build step, no bundler. Two external libraries are pulled from a CDN:

- **GSAP** + **ScrollTrigger** — powers all entrance/scroll animations
- **Font Awesome 6.5.2** — icon set used throughout

There is **no backend**. All "server" behavior (sign in, sign up, checkout) is simulated in the browser with `setTimeout` delays and fake success states. Nothing is persisted between page loads — refreshing the page empties the cart and resets everything.

## File structure

```
index.html      → markup for every section (nav, hero, features, kits, process, CTA, footer, modals)
style.css        → all visual styling, responsive breakpoints, animation keyframes
script.js        → all interactivity: animations, carousel, modals, cart, fire effect
/assets/img/     → product bottle images
```

`script.js` is organized as a sequence of independent blocks, roughly in this order:

1. Reduced-motion handling
2. Hero entrance animation (GSAP timeline)
3. Tab visibility pause/resume
4. Hamburger menu / mobile drawer
5. Bottle carousel
6. Floating pepper background decoration
7. Sticky nav on scroll
8. Scroll-triggered section reveals (features, kits, process, CTA)
9. Fire/ember particle canvas effect
10. Sign-in / sign-up modal (self-contained IIFE)
11. Cart system (self-contained IIFE)

Each block operates independently and mostly doesn't depend on the others, which is why they're written as separate top-level statements or IIFEs rather than one shared module.

---

## 1. Accessibility: reduced motion

```javascript
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

This reads the OS/browser-level "reduce motion" accessibility setting once, on page load. If it's on, every element that would otherwise animate in is immediately snapped to its final visible state (`opacity: 1`, no transform), and the GSAP entrance timeline for the hero is skipped entirely. Scroll-triggered reveals later in the file still register their `ScrollTrigger`s, but since elements start fully visible, the reveal has no visible effect (this is intentional — it avoids duplicating the reduced-motion check in every single animation block).

## 2. Hero entrance animation

Runs once on page load (only if reduced motion is off). It's a single GSAP timeline with staggered, overlapping tweens (using negative `-=` offsets so animations start before the previous one finishes, for a fluid feel):

badge → left headline → bottle showcase → right headline → bottle label → carousel dots → subtext → CTA buttons

Everything is set to invisible/offset with `gsap.set(...)` first, then animated to its resting position.

## 3. Tab visibility

```javascript
document.addEventListener('visibilitychange', () => { ... });
```

When the browser tab is hidden (user switches tabs/apps), `gsap.globalTimeline` is paused — this stops *all* GSAP-driven animation (hero entrance, floating peppers, scroll reveals, hover tweens) simultaneously. It resumes when the tab becomes visible again. This is a performance/battery optimization, not a visual feature.

## 4. Hamburger menu / mobile drawer

Simple toggle: clicking `#nav-hamburger` toggles the `.open` class on `#nav-drawer` (CSS handles the show/hide via `display: flex`). Scrolling the page also force-closes the drawer (`closeDrawer()` runs on every scroll event) so the drawer doesn't stay open while the user browses content behind it. This function is also called elsewhere (from cart/checkout buttons inside the drawer) via `window`-scoped access, since it's declared at the top level.

## 5. Bottle carousel

The hero's rotating 3D-ish bottle display. Key pieces:

- `bottleData` — array of `{ label, glow }` describing each bottle (color for the ambient glow + text label).
- `slots` — the `.bottle-slot` DOM elements (one per bottle image).
- `current` — index of the currently active/front bottle.

**Positioning logic (`getClass`)**: for each slot, it computes the circular distance (`d`) from `current`. `d === 0` → `active` (front and center), `d === 1` → `next` (peeking in from the right), `d === total - 1` → `prev` (peeking in from the left), anything else → `hidden`. This is what makes only 3 states visible even if you add more bottles — with only 3 total slots, only `active`/`prev`/`next` exist and `hidden` never triggers; adding a 4th bottle would introduce genuinely hidden bottles until they rotate into range.

**`applySlide(idx)`** is the single function that changes the current bottle. It:
1. Wraps `idx` into a valid range with modulo arithmetic (`((idx % total) + total) % total`) so negative indices (e.g. going "previous" from bottle 0) wrap correctly instead of going negative.
2. Reassigns every slot's CSS class based on the new `current`.
3. Toggles the `.active` dot.
4. Fades the label text out, swaps the text, fades it back in (a manual crossfade rather than a CSS transition, since the *text content* itself needs to change mid-fade).
5. Tweens the ambient glow's background gradient to the new bottle's color.

**Triggers that call `applySlide`:**
- Clicking a **non-active** slot jumps directly to it; clicking the **active** slot advances by one (a "tap to cycle" affordance).
- Clicking a dot jumps to that index.
- Arrow keys (global `keydown` listener — works from anywhere on the page, not just when the carousel is focused).
- Swipe gestures (`touchstart`/`touchend`, threshold of 50px of horizontal movement).
- An auto-advance timer (`setInterval`, every 3.5s), which pauses while the mouse hovers the showcase and resumes on mouse-leave.

## 6. Floating pepper decorations

Purely decorative background elements (`.pepper-bg`). Each one gets an infinite GSAP yoyo tween moving it slightly up/down and left/right, with alternating directions and durations based on array index (`i % 2`) so they don't all move in sync.

## 7. Sticky nav

A plain scroll listener toggles the `.scrolled` class on `#nav` once `window.scrollY > 60`. CSS handles the actual visual change (background blur/opacity) via that class — the JS only tracks the threshold.

## 8. Scroll-triggered section reveals

Each major section (`#features`, `#kits`, `#process`, `#cta`) has a `ScrollTrigger.create()` call with `start: 'top 80%'` — meaning the animation fires once the section's top edge crosses 80% down the viewport (i.e., as it's about to enter view from the bottom). Each `onEnter` callback runs a staggered GSAP `.to()` tween that fades/slides the section's label, title, and content items into place.

The **kits section** additionally fills in each `.heat-fill` bar's width from its `data-width` attribute at this same moment — the bars start at `width: 0%` in CSS and only get their real width once triggered, producing a "fill up" animation the first time they scroll into view.

Kit cards and their hover scale effects (`mouseenter`/`mouseleave` → `gsap.to(el, {scale...})`) are handled separately from the scroll trigger and are always active regardless of scroll position.

## 9. Fire/ember particle effect

A self-contained IIFE that adds an animated canvas overlay to `#features` and `#process` (controlled by the `SECTIONS` array at the top of the block). Roughly:

- A `<canvas>` is created and inserted as the first child of each target section, absolutely positioned to cover it, with `pointer-events: none` so it never blocks clicks.
- A `Particle` object represents one ember: position, velocity, wobble phase, size, and lifespan. `spawnParticles()` creates a batch sized proportionally to the canvas's area (`W*H / 60000`), so bigger sections get more particles.
- Each animation frame (`requestAnimationFrame` loop), every particle is updated (drifts upward with slight horizontal wobble via a sine wave, decelerating vertically) and drawn as a radial gradient whose color shifts from pale yellow → orange → red → fading dark as its `life` progresses (simulating an ember cooling as it rises). Particles that finish their lifespan or drift off the top are recycled via `reset()` rather than removed/recreated (this avoids garbage-collection churn).
- An `IntersectionObserver` (with a `200px` margin) starts/stops the `requestAnimationFrame` loop depending on whether the section is actually on/near screen — this is the main performance safeguard, since canvas particle simulations are otherwise always running even when scrolled out of view.
- A `resize` listener (debounced 150ms) recalculates canvas dimensions and respawns particles at the new density if the window size changes.
- Both the animation loop and the observer are cleaned up on `beforeunload`.

## 10. Sign-in / sign-up modal

Self-contained IIFE, no dependency on the rest of the script.

- **Open/close**: `openModal()`/`closeModal()` toggle the `.open` class on the backdrop and lock page scroll (`document.body.style.overflow = 'hidden'`) while open. `openModal` is exposed on `window` so the mobile drawer's sign-in button (defined elsewhere in the HTML) can call it directly.
- **Panel switching**: `window.hbShowPanel('signin' | 'signup')` toggles `.active` on the corresponding form panel *and* the corresponding left-panel context blurb (`hbCtxSignin`/`hbCtxSignup`), keeping both sides of the modal in sync.
- **Password strength meter**: on every keystroke in the signup password field, a score (0–4) is computed from length and character-class checks (has a number+uppercase, has a symbol, etc.), then mapped to a fill count/color across four bar segments and a text label.
- **Form submission**: both forms `preventDefault()`, run simple regex/length validation, and if valid, disable the submit button, show a spinner via swapped inner HTML, `await` a fake delay (`wait(1400)` for sign-in, `1600` for sign-up), then show a toast notification and either close the modal (sign-in) or reset the form and switch to the sign-in panel (sign-up).
- **Toast**: a single reusable `<div id="hbToast">` — `hbToast(msg, isErr)` sets its text/class, forces a reflow (`void t.offsetWidth`) so the CSS transition retriggers even if the toast was already visible, then removes the `.show` class after 3 seconds.

**Important:** this entire flow is a UI mock. No requests are sent anywhere, no real accounts exist, and no data is stored beyond the current page session.

## 11. Cart system

The largest and most stateful part of the script, also a self-contained IIFE. Unlike the other modules, this one **injects its own DOM** at runtime rather than relying on markup already in `index.html` — the cart button, cart drawer, and checkout modal don't exist in the HTML source; they're created by `init()` on page load.

### State
```javascript
let cart = []; // [{ kitId, qty }]
```
The only piece of persistent-during-session state. Cart contents are derived entirely from this array — there's no separate "rendered" state to keep in sync; every mutation calls `renderCart()` to fully redraw from `cart`.

### Data
`KITS` is a hardcoded array of the 6 products (id, name, heat description, price, image path, tier). This is intentionally decoupled from the HTML kit cards — see the customization guide for why the two must be kept in sync manually.

### DOM injection functions
- `injectNavBtn()` — adds the cart icon button into the nav bar.
- `injectDrawerBtn()` — adds an equivalent button into the mobile hamburger drawer.
- `injectKitButtons()` — walks the existing `.kit-card` elements in the HTML (in DOM order) and appends an "Add to cart" button to each, pairing it with the `KITS` array **by index** — this is why kit order must match between the two files.
- `injectCartDrawer()` — builds the sliding side panel and its overlay.
- `injectCheckoutModal()` — builds the checkout form modal, including live input formatting (auto-inserting spaces every 4 digits for card numbers, auto-inserting `/` for expiry dates).

### Cart logic
- `addToCart(kitId, btn)` — increments quantity if the item's already in the cart, otherwise pushes a new row. Also gives the clicked button temporary visual feedback (icon swap + "Added!" label) for 1.8s, and auto-opens the cart drawer if it wasn't already open.
- `removeFromCart` / `setQty` — straightforward array mutation followed by re-render. `setQty` clamps at a minimum of 1 (removing is a separate explicit action, not zero-quantity).
- Free shipping threshold (`FREE_SHIP_THRESHOLD = 50`) and flat shipping rate (`5.99`) are computed fresh on every render — there's no caching of totals.

### Rendering
`renderCart()` regenerates the entire cart drawer's item list and footer (summary, shipping message, checkout button) from scratch on every call using template strings. This is simple but means the whole cart re-renders on any single quantity change — acceptable given the small, bounded size of a shopping cart, but not a pattern to copy for a large/frequently-updating list.

Quantity and remove buttons in the rendered cart use inline `onclick="cartSetQty(...)"` / `cartRemove(...)` rather than addEventListener, because the buttons are recreated on every render — `window.cartSetQty`, `window.cartRemove`, and `window.closeCartFn` are explicitly exposed on `window` to make this possible.

### Checkout flow
`openCheckout()` closes the cart drawer, computes and renders an order summary (mirrors the cart totals), and resets the modal to its form view. `placeOrder()`:
1. Disables the submit button and shows a spinner.
2. `await`s a fake 1.8s delay.
3. Swaps the form view for a success view with a randomly generated order number (`#HB-` + random 5-digit number).
4. Empties `cart` and updates all count badges.

No validation is actually performed on the checkout form fields (unlike the sign-in/sign-up forms) — any input, including empty fields, will "succeed." No payment is processed and no data leaves the browser.

### Count badges
`updateCount()` keeps the nav and drawer cart-count bubbles in sync with `cartCount()` (sum of all quantities), and retriggers a small "bump" scale animation each time by removing and re-adding the `.bump` class (with a forced reflow via `void el.offsetWidth` in between, same trick as the toast).

---

## Cross-cutting notes

- **No module system / no bundler**: everything relies on `<script>` tag load order and global scope. `script.js` is loaded once, after GSAP/ScrollTrigger, at the end of `<body>`.
- **State is not persisted**: reloading the page always resets the cart, closes any open modal, and restarts the hero animation. There is no `localStorage`/`sessionStorage` usage and no backend calls anywhere in the codebase.
- **Icons are all Font Awesome classes**, not images — swapping an icon anywhere is a matter of changing the class on an `<i>` tag, no asset management involved.
- **Both major modals (auth + checkout) are structurally similar**: an overlay with an `.open` class toggled by JS, `document.body.style.overflow` locked while open, and a fake-latency `await wait(ms)` pattern used to simulate network/server round-trips before showing a result.
## Code by adityasah18
