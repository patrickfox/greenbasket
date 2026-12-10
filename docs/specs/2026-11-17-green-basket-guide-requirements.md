# Green Basket Accessibility Guide — Migration Plan & Requirements

**Date:** 2026-11-17
**Status:** Phase 0 complete (2026-11-22); Phase 1 next

## Context

Green Basket started as the AccessU 2026 talk demo: one grocery home page built twice, with an accessible version (v1) and an intentionally inaccessible version (v2) that looks the same. It lives in `accessu-demo` alongside the Native UI Playground and is deployed to demos.a11yfox.com.

The next version turns it into a standalone teaching tool:

- **A small but realistic store:** home, product detail, cart, and a 3-step checkout.
- **A global mode switch** that flips every component between its accessible and inaccessible implementation in place, without losing what the user was doing.
- **A contextual guide**, available on every page, that walks through the components on the current page. For each one it explains the requirements, how to test it, what designers and developers commonly get wrong, and what is broken in the inaccessible version.

### Decisions made (2026-11-17)

| Topic | Decision |
|---|---|
| New repo | Fresh repo with copied code. `accessu-demo` stays frozen as the talk artifact. |
| Mode switch | One global switch, same URL. State persists across the switch. |
| Stack | React + Vite + TypeScript + React Router. Guide content in plain Markdown with fixed conventions (changed from MDX on 2026-12-07; see Entry format). |
| Hosting | Its own Vercel project at **greenbasket.a11yfox.com**. |
| Category page | In scope (PG-8). Mega menu links lead to real category pages. |
| Code view | Excerpts are pulled from the real source at build time (see 2.4, section 7). |
| Guide content | Claude drafts structure, requirements, WCAG mappings, and common mistakes. Patrick writes all screen reader and assistive technology notes from his own testing. Nobody invents screen reader output. |
| Guide features | Component highlighting, step-through tour, code view, landmarks/headings overlay. |
| Design | New pages are designed in the Green Basket Figma file before they're built. |
| Old v1/v2 pages | Stay live at demos.a11yfox.com, frozen. |
| Inaccessible mode | Looks identical to the accessible mode. Visual failures appear only where they are the lesson. |
| Checkout | 3 steps with fake data and no payment fields. |
| Devices | Desktop and mobile. |
| Timeline | No hard deadline. Build in phases. |

## Goals

- Anyone can shop the demo end to end (browse → product → cart → checkout → confirmation) in either mode.
- Switching modes at any point keeps the route, cart, form values, scroll position, and the open guide entry.
- The guide always knows which components are on the current page, and can point to them, step through them, and explain them.
- The accessible mode and everything outside the demo (the mode switch and the guide) meet WCAG 2.2 AA and are tested with real assistive technology.
- Guide content serves designers and developers, and each entry says who a point is for.

## Non-goals

- Real commerce: payments, accounts, inventory, or a backend.
- Search results, filtering, and faceted navigation (possible later phase).
- Changes to the frozen v1/v2 pages or the playground in `accessu-demo`.
- Automated screen reader output or AI-generated assistive technology transcripts.

---

# Part 1 — Migration plan

## 1.1 New repository

- **Name:** placeholder `green-basket-guide` (open question Q1; the domain is decided, the repo name isn't).
- **Visibility:** public, matching the demos (open question Q6 covers the license).
- **Scaffold:** a fresh Vite React-TS template, then copy the source in. No history is carried over. The first commit message points back to `patrickfox/accessu-demo` at the commit it was copied from.

## 1.2 What moves, what stays

| Item | Moves? | Notes |
|---|---|---|
| `src/components/{carousel,megamenu,modal,shared}` | Yes | Reorganized into the variant structure in 1.3 |
| `src/app`, `src/data`, `src/types`, `src/styles` | Yes | `tokens.css` stays the source of truth for design tokens |
| `images/` | Only images still referenced | Audit with grep and drop the unused ones |
| Green Basket specs (`2026-04-25-*`, `2026-05-09-*`) | Yes, into `docs/history/` | Context for decisions already made |
| This spec | Yes, into `docs/specs/` | |
| `index-v1.html`, `index-v2.html`, `green-basket.html` | No | Replaced by a single SPA entry |
| `src/playground/`, `playground/`, `playground.pen` | No | Stay in `accessu-demo` |
| `accessu-demo.pen`, `untitled.pen` | No | Figma is now the design source of truth |
| `vercel.json` redirects (a11yto etc.) | No | Belong to demos.a11yfox.com |

## 1.3 Restructure on the way in

Today, v1 and v2 are wired up by two separate entry files (`main-v1.tsx` and `main-v2.tsx`). The new app needs to swap implementations at runtime instead:

```
src/
  app/            routes, layout, providers
  shell/          mode switch, guide panel, overlays. Always accessible; never swapped.
  variants/
    megamenu/     accessible.tsx, inaccessible.tsx, index.ts (registry entry)
    carousel/
    modal/
    product-card/
    tabs/ ...
  components/     shared, mode-independent pieces
  content/guide/  one Markdown file per guide topic
  data/           products, navigation, checkout options
```

- **`ModeProvider`:** owns `mode: 'accessible' | 'inaccessible'`. It reads `?mode=` first, then localStorage, then defaults to accessible.
- **`<Variant id="megamenu" ... />`:** picks the implementation for the current mode from the registry. Both implementations take the same props, so swapping one for the other keeps state.
- **Lifted state:** cart, checkout form values, and UI state that has to survive a switch live in context or stores above the variants, not inside them.

## 1.4 Tooling

- **Lint and format:** ESLint (including `jsx-a11y`) and Prettier. `jsx-a11y` is turned off for `variants/**/inaccessible.tsx` by an override, so the mistakes there are deliberate and documented rather than silently suppressed.
- **Unit tests:** Vitest and Testing Library, covering the mode provider, variant registry, cart math, and validation rules.
- **End-to-end tests:** Playwright plus `@axe-core/playwright`.
  - Accessible mode: zero axe violations on every route.
  - Inaccessible mode: a snapshot of the *expected* violations, so a test fails if a teaching bug is accidentally fixed or a new unplanned one appears.
  - Keyboard-only walkthrough of the full purchase flow in accessible mode.
- **CI:** GitHub Actions runs lint, typecheck, unit tests, and e2e tests on pull requests.
- **Deploy:** a new Vercel project with preview deploys on pull requests. Production deploys from `main` to greenbasket.a11yfox.com. Pushing to `main` publishes, so confirm before pushing, as today.

## 1.5 Migration acceptance checklist

- [x] The new repo builds, and the home page renders identically to today's v1 (accessible) and v2 (inaccessible) when the mode switches.
- [x] Switching modes on the home page keeps the scroll position. (An open mega menu can't survive a switch: both versions close it as soon as focus or a click leaves it, so it is never open while the switch is used.)
- [x] Axe has 0 violations in accessible mode, and the inaccessible mode snapshot is recorded.
- [ ] Vercel preview deploys work and the production domain is connected.

### Phase 0 findings (2026-11-22)

- **Talk-era axe failures fixed in the accessible version:** "Add to cart" names now start with the visible label (`aria-label="Add to cart, {product}"`); the "GB" logo mark is `role="img"` with the link name on it; the in-store button uses a location pin icon and `aria-label="Store location: In-store at Downtown, change location"`; location buttons have a 24px minimum height (2.5.8).
- **Axe finds nothing in the inaccessible version.** Its baseline snapshot is empty, even though the mega menu, carousel, modal and product card are all broken. That is useful guide content (what automated tools miss), and it means Phase 1 needs behavioral tests for each inaccessible failure (keyboard reachability, focus handling, names/roles), not just the axe snapshot.
- **Shell placement:** the mode switch sits in a bar above the site header. The site header is sticky and the mega menu panels are positioned against it, so the bar can't simply be made sticky too. Since the switch has to be reachable mid-page (MS-1/MS-2), Phase 1 design should consider a floating control that also opens the guide.
- **Dependencies:** swiper 11 had a critical advisory and moved to 14; dev tooling moved to vite 8, vitest 5 and plugin-react 6. React 18, React Router 7 and TypeScript 5 were kept; upgrading them is a separate decision.
- [ ] `accessu-demo` is untouched except for an optional "this demo has a new home" link (open question Q5).

---

# Part 2 — Requirements

Priority: **P1** = needed for the first public release. **P2** = planned soon after. **P3** = later or nice to have.

## 2.1 Pages and flows

| ID | Page | Requirement | Priority |
|---|---|---|---|
| PG-1 | Home | Today's page: header, mega menu, promo cards, 3 carousels, footer, sign in/sign up modal. | P1 |
| PG-2 | Product detail (`/product/:id`) | Breadcrumb, image, name, price and unit price, quantity stepper, Add to cart (status announced), product info tabs (Description / Nutrition / Reviews), "You may also like" carousel. | P1 |
| PG-3 | Cart (`/cart`) | Line items with image, name, unit price, quantity stepper, remove; subtotal; empty state; Continue shopping; Checkout. Removing an item moves focus to a sensible place. Totals update and are announced. | P1 |
| PG-4 | Checkout step 1: Contact & address | Name, email, phone, address fields. `autocomplete` attributes, visible labels, required indicators, inline and summary validation. | P1 |
| PG-5 | Checkout step 2: Delivery or pickup | Radio group for Delivery or Pickup; time slot choice (radio cards); store choice for pickup. | P1 |
| PG-6 | Checkout step 3: Review & place order | Read-only summary with Edit links back to each step; Place order. | P1 |
| PG-7 | Confirmation | Order number and summary. Focus and page title move to the confirmation heading. Cart clears. | P1 |
| PG-8 | Category listing (`/category/:id`) | Breadcrumb, category `h1`, product count, product grid (Product Card), "Sort by" custom menu that re-sorts the grid and announces the result. Every mega menu link leads to a real category page; subcategories filter the product data. Needs more product data than the current 18 items. | P1 |
| PG-9 | Header cart button | Shows the item count in its accessible name ("Cart, 3 items"). Updates when items are added. | P1 |
| PG-10 | Account menu | Header "My account" menu button (custom menu pattern) with a few fake actions. | P1 |
| PG-11 | Route changes | On navigation: update `document.title`, move focus to the new page's `h1` or main region, and announce the change. This is a major SPA lesson, so the inaccessible mode leaves it out. | P1 |

Checkout keeps its state in sessionStorage and the cart in localStorage. No real payment fields anywhere, and every page carries a visible "Demo store, no real orders" note.

## 2.2 Component and topic inventory

Every row has an accessible implementation, an inaccessible implementation, and a guide entry. The inaccessible column is the lesson. It should be a realistic mistake teams actually ship, not something cartoonish.

| Topic | Where | Accessible implementation | Inaccessible implementation (the lesson) | Key WCAG 2.2 SC | Priority |
|---|---|---|---|---|---|
| Landmarks | All | `header`, `nav` (labelled when more than one), `main`, `aside`, `footer` | All `div`s; unlabelled duplicate navs | 1.3.1, 2.4.1 | P1 |
| Headings & structure | All | One `h1` per page with a logical outline | Styled `div`s, skipped levels, multiple `h1`s used for size | 1.3.1, 2.4.6 | P1 |
| Skip link | All | "Skip to main content" | None | 2.4.1 | P1 |
| Page titles & route focus | All | See PG-11 | Static title; focus stays on the old link | 2.4.2, 2.4.3, 4.1.3 | P1 |
| Mega menu | Header | Existing Popover-based disclosure | Existing hover-driven menu | 2.1.1, 1.4.13, 4.1.2 | P1 |
| Custom menu (menu button) | Account menu, Sort by | APG menu button: arrow keys, Escape, focus return | `div` dropdown, mouse-only, no roles | 2.1.1, 4.1.2 | P1 |
| Carousel | Home, PDP | Existing Embla version | Existing Swiper version | 2.1.1, 2.2.2, 4.1.2 | P1 |
| Product card | Home, PDP, category | Existing V1 | Existing V2 | 1.1.1, 2.4.4, 4.1.2 | P1 |
| Modal dialog | Sign in/sign up | Existing `<dialog>` | Existing `div` modal | 2.4.3, 4.1.2 | P1 |
| Tabs | Sign in/up modal, PDP info | APG tabs with roving tabindex; automatic vs. manual activation explained | Clickable `div`s; tab state shown only by color | 2.1.1, 4.1.2, 1.4.1 | P1 |
| Forms | Sign in/up, checkout | Visible labels, `autocomplete`, `fieldset`/`legend` for groups, required in text | Placeholder as label, no `autocomplete`, ungrouped radios | 1.3.1, 1.3.5, 3.3.2 | P1 |
| Form validation | Sign in/up, checkout | Error summary that receives focus, linked inline errors (`aria-describedby`), `aria-invalid`, messages that say how to fix it | Red border only, errors not tied to fields, a toast that disappears, submit button disabled with no reason | 3.3.1, 3.3.3, 1.4.1, 4.1.3 | P1 |
| Quantity stepper | PDP, cart | Labelled −/+ buttons plus a labelled number input; value change announced | Icon-only `div`s, no name, silent | 4.1.2, 2.5.8 | P1 |
| Status messages | Add to cart, cart totals, remove | Polite live region | Silent visual change only | 4.1.3 | P1 |
| Radio cards | Checkout step 2 | Native radios styled as cards | Clickable `div`s with `aria-checked` that don't work by keyboard | 1.3.1, 2.1.1, 4.1.2 | P1 |
| Step indicator | Checkout | Ordered list with `aria-current="step"`, step count in page title | Color-only progress bar | 1.3.1, 1.4.1 | P1 |
| Breadcrumb | PDP, category | `nav` with a label, current page marked with `aria-current="page"` | Plain text with `>` separators read aloud | 1.3.1, 2.4.8 | P2 |
| Target size & focus | All | 24×24 minimum, visible `:focus-visible` | Only where it's the lesson (e.g. stepper, focus ring removed on radio cards) | 2.5.8, 2.4.7, 2.4.11 | P2 |

Rule for the inaccessible mode: it renders pixel-identical to the accessible mode unless a row above names a visual failure as the lesson. Each such exception is listed in that topic's guide entry.

## 2.3 Mode switch

| ID | Requirement | Priority |
|---|---|---|
| MS-1 | A single global switch ("Accessible" / "Inaccessible") is always reachable. It is the first item in the shell and stays visible in a persistent bar. | P1 |
| MS-2 | Switching keeps the route, cart, form values, scroll position, open guide entry, and open mega menu category or tab where both implementations support it. | P1 |
| MS-3 | The mode is reflected in `?mode=inaccessible` so links can be shared. Precedence is URL, then localStorage, then default (accessible). The open guide topic is kept in `?guide=` the same way (Q7, decided 2026-12-04). | P1 |
| MS-4 | A change is announced ("Now showing the inaccessible version") and keyboard focus stays on the switch. With a guide entry open, the same message also names what changed (Q5, decided 2026-12-01). | P1 |
| MS-5 | While the inaccessible mode is on, a visible, accessible indicator shows on every page. | P1 |
| MS-6 | The shell (switch, guide, overlays) is never swapped and always meets WCAG 2.2 AA, so assistive technology users can always get back out of the inaccessible mode. | P1 |
| MS-7 | Inaccessible components must not break the shell. Each one renders inside an error boundary, and no broken focus trap can capture focus permanently (document an escape route in the guide). | P1 |
| MS-8 | A first-visit explainer covers what the two modes are, why the inaccessible one is intentional, and how to switch. It can be dismissed and reopened. | P2 |

## 2.4 Guide

### Panel

| ID | Requirement | Priority |
|---|---|---|
| GD-1 | A guide toggle button is in the shell. The panel opens as a non-modal flyout (`aside` with label "Accessibility guide") on desktop, so the page stays usable while the guide is open. | P1 |
| GD-2 | Below 960px the panel becomes a non-modal bottom sheet (about 55% height by default; peek / half / full via a "Resize guide" button, so dragging is never required). Its top bar holds the version switch while the floating dock is hidden. Decided 2026-11-22: non-modal, matching desktop. | P1 |
| GD-3 | Open/closed state and the selected entry persist across routes and mode switches. | P1 |
| GD-4 | Opening the guide moves focus to the panel heading (the page name, `h2` with `tabindex="-1"`). The panel closes with its close button, the toggle, or Escape (when focus is inside it); focus returns to the toggle. Decided 2026-11-22. | P1 |
| GD-5 | The panel resizes or collapses on desktop, so it never covers content the user is trying to inspect. | P2 |

### Contextual contents

| ID | Requirement | Priority |
|---|---|---|
| GD-6 | The guide lists the topics present on the current page, in page order. Components register themselves (`useGuideTarget('tabs')`), so the list always matches what is rendered. | P1 |
| GD-7 | Page-wide topics (landmarks, headings, page title, skip link) are listed first on every page. | P1 |
| GD-8 | An "All topics" index links to every topic, including ones not on the current page, with a link to the page where each topic can be seen. | P2 |

### Entry content (Markdown, one file per topic)

Each entry has these sections. Sections marked *mode-aware* show different content depending on the current mode.

1. **What it is:** one short paragraph.
2. **Requirements:** a must-have checklist. Each item is tagged *Design*, *Dev*, or *Both* and linked to WCAG 2.2 success criteria and the APG pattern where one exists.
3. **What's broken here** *(mode-aware)*: in inaccessible mode, the specific failures on this page. In accessible mode, what the implementation does right. Written as one note per page the topic appears on (a `### <Page name> page` heading; see Entry format); the guide shows the current page's note (Q6, decided 2026-12-01). Each note is a list, one failure or fix per item (Q9, decided 2026-12-07).
4. **Common mistakes:** separate lists for designers and developers.
5. **How to test:** keyboard steps and a checklist for a quick automated plus manual check.
6. **Screen reader notes:** written only by Patrick. Each note records the assistive technology, browser, and versions tested, the page tested on, plus the test date. Until a note exists the section shows "Not yet tested" rather than placeholder output.
7. **Code** *(mode-aware)*: excerpts of the real implementation for each mode, pulled from the source at build time so they never drift from the code.
   - Source files mark excerpt regions with comments: `// guide:start tabs/keyboard` … `// guide:end`, and `{/* guide:… */}` in JSX.
   - A Vite plugin extracts the regions into a generated module. Entries reference them by id with an empty fenced block whose info string is `excerpt <id>`, e.g. ```` ```excerpt tabs/keyboard ````. The plugin strips the marker comments and dedents the code.
   - Lines can be flagged for emphasis with `// guide:mark` (rendered as highlighted lines). Emphasis must not rely on color alone.
   - The build fails if an entry references a region that doesn't exist, or if a region is defined but never used.

Frontmatter: `id`, `title`, `wcag: []`, `apg`, `audiences: [design, dev]`, `pages: []`, `status: draft|reviewed`.

### Entry format (decided 2026-12-07)

Entries are plain Markdown (CommonMark plus GitHub tables and task lists) with no JSX, so they open cleanly in a Notion-style editor. The structure comes from fixed headings and line patterns, which a build-time parser turns into the entry view. `src/content/guide/mega-menu.md` is the reference example.

- **Sections:** `##` headings with the exact names of the seven sections above, in that order.
- **Requirements:** one list item each, starting with `Design:`, `Dev:` or `Both:` and ending with the criteria in parentheses, e.g. `(WCAG 2.4.3)`, or `(APG)` for pattern guidance that isn't a WCAG criterion.
- **Page notes (section 3):** a `### <Page name> page` heading for each page in the frontmatter `pages` list, each with `#### Inaccessible version` and `#### Accessible version` lists, one failure or fix per item (Q9).
- **Common mistakes:** `### Designers` and `### Developers` lists.
- **How to test:** `### Keyboard` as a numbered list and `### Checklist` as a task list.
- **Screen reader notes:** one `###` heading per test session: assistive technology, browser, versions, page and date. With none, the section reads "Not yet tested."
- **Code:** `### Inaccessible version` and `### Accessible version`, each with one or more `excerpt` fences.

The build fails when a section is missing or out of order, a listed page has no note (or a note's page isn't listed), a requirement has no tag or no criterion, a WCAG number isn't a real 2.2 success criterion, an excerpt id doesn't exist, or a screen reader note heading is missing a field. This replaces the `<OnPage>` and `<Code>` components named in earlier decisions (Q6); what those decisions say about content is unchanged.

### Authoring workflow (decided 2026-12-07)

- **Editor:** Patrick writes in VS Code with the SlashMD extension (block-based, Notion-style editing that saves plain Markdown). Claude drafts in the same files.
- **Live preview:** with the dev server running, saving an entry updates the open guide entry next to the real component, in both versions.
- **Scaffold:** `npm run new-topic <id>` creates an entry with the frontmatter, every section heading and a page note for each listed page.
- **Content status:** a dev-only page lists every topic with each section's state (missing, draft, reviewed; screen reader notes tested or not), so remaining work is visible at a glance.
- **Checks:** the parser rules above run in the build and in CI.

### On-page features

| ID | Requirement | Priority |
|---|---|---|
| GD-9 | **Highlight:** choosing an entry scrolls to its component and draws a labelled outline overlay. The overlay is `aria-hidden` and doesn't take focus. A separate "Move focus to component" action is available. | P1 |
| GD-10 | **Step-through tour:** Previous/Next through the page's topics in order, with the position announced ("Tabs, 4 of 9"). The tour highlights each component but keeps focus in the guide. | P1 |
| GD-11 | **Code view:** see Entry section 7, with a toggle to compare both modes. In the panel the two versions are stacked, not side by side, and the code is the entry's last section, behind a "Show code" button (Q9, decided 2026-12-07). | P2 |
| GD-12 | **Landmarks & headings overlay:** a toggle draws labelled boxes for landmarks and heading-level badges on the page. The same information also appears as a text outline in the panel, because the overlay alone doesn't help screen reader users. Both update when the mode flips, so the two outlines can be compared. The panel outline moves to P1 with the page-wide topic entries (Q3, decided 2026-12-01); the on-page boxes stay P2. | P2 |
| GD-13 | Highlight and overlay styles work in forced-colors mode and respect `prefers-reduced-motion` (no animated scrolling). | P1 |

## 2.5 Non-functional requirements

| ID | Requirement | Priority |
|---|---|---|
| NF-1 | Accessible mode and the shell conform to WCAG 2.2 AA. | P1 |
| NF-2 | The layout works down to 320 CSS px without horizontal scrolling (except for content that needs two dimensions) and at 200% and 400% zoom. | P1 |
| NF-3 | Supports the latest 2 versions of Chrome, Edge, Firefox, and Safari, plus iOS Safari and Android Chrome. Popover and anchor positioning are feature-detected, never assumed. | P1 |
| NF-4 | Respects `prefers-reduced-motion` and forced colors (Windows High Contrast). The guide also follows `prefers-color-scheme`; the store stays light (Q8, decided 2026-12-04). | P1 |
| NF-5 | No backend and no third-party tracking (open question Q4 on analytics). | P1 |
| NF-6 | Manual assistive technology test matrix, run by Patrick: VoiceOver + Safari (macOS and iOS), NVDA + Firefox/Chrome, TalkBack + Chrome; JAWS + Chrome if available. | P1 |
| NF-7 | Performance: home page LCP under 2.5 s on a mid-range mobile device; product images responsive and lazy-loaded below the fold. | P2 |
| NF-8 | Fake data only. Product, address, and order data are clearly fictional. | P1 |

## 2.6 Design work (Figma first)

Designed in the Green Basket Figma file using the migrated tokens and components, approved, then built:

- **New components:** Tabs, Text Field (default, focus, error, disabled), Error Summary, Radio Card, Quantity Stepper, Step Indicator, Breadcrumb, Menu (button + list), Cart Line Item, Toast/status (visual only), Mode Switch, Guide Panel, Guide Entry, Highlight overlay, Landmark/Heading overlay badges.
- **Screens:** product detail, cart (full and empty), checkout steps 1–3 (default and error states), confirmation, the guide open on each, and mobile versions of each.
- **Doc pages:** fill in the 🎨 Foundations page (color, type, spacing, focus styles) so the guide can link to it.

---

# Part 3 — Phased roadmap

| Phase | Scope | Exit criteria |
|---|---|---|
| **0. Migrate** | Part 1: new repo, router, `ModeProvider`, variant registry, CI, Vercel preview | Migration checklist (1.5) passes |
| **1. Shell & guide MVP** | Mode switch (MS-1–7), guide panel (GD-1–4, 6, 7, 9, 10, 13), entries for the home page topics: landmarks, headings, skip link, mega menu, carousel, product card, modal, tabs, forms/validation in the modal | Usable on the home page in both modes; axe gates in CI |
| **2. Design** | Figma for every new component and screen in 2.6 | Patrick approves |
| **3. Catalog, product & cart** | Expanded product data; PG-8 category pages with Sort by menu; PG-2, PG-3, PG-9–11; quantity stepper, live regions, route focus | Every mega menu link resolves; purchase flow works up to the cart in both modes |
| **4. Checkout** | PG-4–7; validation, radio cards, step indicator | Full flow keyboard-tested in accessible mode |
| **5. Guide depth** | GD-5, 8, 11, 12; mobile sheet polish; first-visit explainer (MS-8) | All P2 guide features shipped |
| **6. Content & launch** | Content drafts reviewed, Patrick's screen reader notes, assistive technology test matrix, domain live | Every P1 topic has `status: reviewed` |

Phases 0–1 are a launchable first release on their own: today's home page plus the switch and guide.

---

## Phase 1 design (2026-11-22)

Designed in the Green Basket Figma file: A11yFox-branded shell ("Shell" variable collection with Light/Dark, Shell/* text styles and components), a floating bottom-center dock, a 400px guide panel that pushes the store, a topic list, a mode-aware entry view with highlight and tour, and a mobile bottom sheet. Behavior notes live next to the screens. The version switch on compact screens keeps its radios and is named with `aria-label="Version"` where the visible legend doesn't fit (Q9, decided 2026-12-07).

### Guide interaction decisions

- **Q1 · Topics inside the sign-in dialog (2026-11-26): prepare, open, debrief.** The entry lists short numbered things to try and an "Open the dialog" button that opens the real dialog. The guide stays inert while the modal is open (that pause is itself a lesson); when the dialog closes, focus returns to the button in the guide and the entry shows what you should have noticed. Tabs and Forms & validation are sub-topics of "Sign in dialog", each opening the dialog on the right tab. The tour stops at dialog topics and offers the Open button instead of opening the dialog itself. In the inaccessible version the entry points out that a screen reader can still reach the guide behind the open dialog, because nothing outside it is inert. Rejected: moving the guide inside the `<dialog>` (changes what's taught) and a static annotated preview (a copy to keep in sync).
- **Q2 · Open states that close on their own (2026-12-01): follow along.** Same steps and debrief as Q1, plus a passive follow-along while you use the real mega menu: the highlight follows the open panel and keyboard focus, and a status line says what just happened. The status line is not a live region, so it never talks over the menu; screen reader users get the same information in the debrief after the menu closes. The guide observes from outside (the popover's `toggle` event and `aria-expanded` for state, `focusin` on the document for focus), so neither implementation needs guide-specific code. The same observer can later follow other components, such as the carousel's current slide (Q4). Build note: with the guide open the store is 1040px wide, so check that both mega menu panels position correctly at that width. Rejected: try then debrief alone (A: the guide can't point at parts of the open panel, and the inaccessible version's failure, Tab skipping the panel's links, is easy to miss) and an inspection mode that keeps the panel open (C: changes the behavior being taught, since light dismiss and hover-close are part of the lesson, and puts inspection code in both implementations).
- **Q3 · Page-wide topics with nothing to highlight (2026-12-01): outline in the panel.** Landmarks, headings, skip link and page title entries show a live text outline built from the page's HTML: landmarks in page order, the heading tree, the page title and the skip link's target. Selecting a row highlights and scrolls to that one element, so there is still only ever one highlight. The outline is labelled as coming from the HTML and is never presented as screen reader output; screen reader notes stay separate. The entry keeps "Try this" steps under the outline (press Tab once for the skip link; open your screen reader's landmarks list). In the inaccessible version the same scan shows the gaps ("No landmarks found", duplicate `h1`s, skipped levels) without needing a screen reader. The scan skips the guide's and dock's own landmarks and headings. In the tour these steps highlight nothing on the page; the outline is the step's content. This brings the panel half of GD-12 into Phase 1; the on-page boxes stay P2 and reuse the same scan. Rejected: text and steps only (A: nothing to see without assistive technology, so the inaccessible version's failures stay invisible to designers) and the full on-page overlay now (C: all of GD-12 in Phase 1, boxes cover the store and crowd small screens, and it doesn't help screen reader users on its own).
- **Q4 · Tour across hidden or off-screen components (2026-12-01): highlight what's on screen.** The tour never opens, closes or scrolls a component's own content. Each step highlights the part that's on screen and shows the entry's "Try this" steps. Mega menu: the step highlights the category buttons; once you open a panel yourself, the Q2 follow-along highlights it. Carousel: the step highlights the visible slides and the Previous/Next buttons, with a status line saying which slides are in view, observed from outside so it works in both versions. Dialog topics stop with the Open button (Q1); page-wide topics show the outline with no highlight (Q3). Components below the fold are scrolled into view (GD-9), instantly with reduced motion; on mobile they're scrolled above the bottom sheet. A component that isn't displayed at the current width stays in the tour and says "Hidden at this screen size" instead of highlighting nothing. Rejected: the tour opening things for you (B: clicking Next is a click outside, so light dismiss closes the panel; needs hooks in both implementations; and opening the inaccessible panel by script hides its keyboard failure) and sub-steps with a static preview (C: pictures to keep in sync with both versions, and they show nothing about focus or keyboard behavior).
- **Q5 · Switching modes with an entry open (2026-12-01): announce and point.** Focus stays on the switch (MS-4), so you can flip back and forth to compare. When an entry is open, MS-4's single announcement also names what changed, e.g. "Now showing the inaccessible version. Mega menu: What's broken here changed." It stays one message: the entry never adds its own live region, so nothing talks over the switch. If the changed section is out of view, the panel scrolls to it (instantly with reduced motion) and marks it "Changed" until you scroll or change topic. The highlight re-attaches to the component in the new version, and Q2's follow-along and Q3's outline rescan the page. The topic, panel state and tour step are kept (MS-2, GD-3), and the mobile sheet's top-bar switch behaves the same. Rejected: a quiet swap (A: screen reader users aren't told the entry changed, and the changed section may be out of view) and moving focus to the entry (C: breaks MS-4, makes comparing slow because you have to find the switch each time, and focus jumps from the dock to the panel).
- **Q6 · One component on several pages (2026-12-01): one entry per topic, page notes inside.** Each topic has one MDX entry. The page-specific part lives in "What's broken here" as page notes, and the guide shows only the current page's note (example: the inaccessible product card gives every "Add to cart" button the same name, which on the category page repeats across a whole grid). The frontmatter's `pages` list says where a topic appears; each page note is a block keyed by page (e.g. `<OnPage page="category">`), and the build fails if a listed page has no note, like the code markers. The entry shows "Also on" links to the other pages where the topic can be seen, and the All topics index (GD-8) uses the same data, one row per topic. Several of the same component on one page (cards, the home page's carousels) are one topic in the list; the highlight goes to the first one on screen (Q4) and the entry says how many there are. Screen reader notes stay per topic, and each records the page tested along with the AT, browser and versions. The same entry can sit in different places: Tabs is a sub-topic of Sign in dialog on the home page (Q1) and a top-level topic on the product page. Rejected: an entry per page (B: requirements, mistakes and tests copied per page and drifting; screen reader notes multiplied; an index full of near-duplicates) and a short page entry plus the full topic (C: two levels to move between in the panel and mobile sheet, two kinds of content, and Q5's announcement and the tour would have to handle both levels).
- **Q7 · Deep links to topics (2026-12-04): the URL follows the guide.** `?guide=<topic>` always matches the open topic, the same way `?mode=` does (MS-3). Choosing a topic or tour step replaces the URL with `replaceState`, so Back still goes to the previous page; closing the guide removes the parameter. The hash stays free for the skip link and in-page anchors. On load, a `?guide=` link opens the guide on that entry and highlights the component, but doesn't move focus: focus starts where a normal page load puts it. Changing `?guide=` is never a route change, so PG-11's focus move, title update and announcement don't run for it in either mode. Dialog topics open the entry with its Open button, never the dialog itself (Q1), and mega menu panels stay closed (Q4). A topic that isn't on the current page opens its entry with "Not on this page" and Q6's "Also on" links; an unknown topic ID opens the topic list with a note. Each entry has a "Copy link" button (the address bar is hidden on mobile) that confirms in its own text. Rejected: reading `?guide=` only on load (A: the address bar stops matching what you're looking at, unlike the mode) and a page per topic (C: a second kind of page to design and build that shows the component only as text, overlaps the All topics index (GD-8), and its "See it live" link still needs A or B).
- **Q8 · Dark mode for the guide (2026-12-04): the guide follows the OS.** When `prefers-color-scheme` is dark, the guide panel, mobile sheet and topic list use the Shell Dark tokens. The store stays light in both versions; giving it a dark theme is out of scope, since it would double every store design. The dock, the highlight ring and its labels keep one set of colors in both themes (the Shell tokens already do this), because they sit on or over the light store. The guide's surfaces set `color-scheme` so their scrollbars and form controls match. Forced colors (NF-4, GD-13) overrides both themes and is tested on its own, and Shell contrast is checked in both themes (NF-1). There is no theme setting in Phase 1; if presenters or testers ask for one, it's added later as an "Appearance" setting (System, Light, Dark), never called a mode, because the dock's version switch is already the mode switch. Rejected: adding that setting now (B: one more control to build, store and test, and it keeps A's brightness jump and double contrast checks) and light only (C: ignores a preference people set for real reasons, which an accessibility guide shouldn't do).
- **Q9 · Smaller items (2026-12-07): 1a, 2b, 3a.** Three separate choices. **Code view placement (1a):** the code view is the entry's last section (Entry section 7), behind a "Show code" button with `aria-expanded`. "Compare both versions" stacks the other version's excerpt below, each under its own heading, because the 400px panel is too narrow for code side by side. Marked lines use a bar and weight, not color alone. Rejected: a Code tab (1b: a second level to move between in the panel and the mobile sheet) and a wide code view over the store (1c: covers the component and needs dialog focus handling). **Page notes as lists (2b):** "What's broken in this version" and "What this version does right" are lists, one failure or fix per item in plain words, even when there's only one, so they're easy to scan and screen readers announce the count. Rejected: a paragraph (2a: several failures run together) and pass/fail marks on the Requirements checklist instead of a note (2c: mixes requirements, which are the same on every page, with page notes, which aren't (Q6)). **Version switch on small screens (3a):** the sheet bar keeps the same two radios and labels as the desktop dock; with no room for the visible "Version" legend, the group is named with `aria-label="Version"`. The desktop dock keeps its visible legend. Rejected: a legend above the radios (3b: a taller bar leaves less room for the entry) and a single "Inaccessible version" switch (3c: a different control than on desktop, so instructions and tests differ).

## Open questions

- **Q1. Repo name:** the domain is greenbasket.a11yfox.com (decided 2026-11-20). Repo name still to confirm: `greenbasket` to match the domain?
- ~~Q2. Category page~~: in scope as P1 (decided 2026-11-20).
- ~~Q3. Code view source~~: pulled from source with marker comments (decided 2026-11-20).
- **Q4. Analytics:** none at all, or privacy-friendly page counts (e.g. Vercel Analytics)?
- **Q5. Link from the old demo:** add a "this demo has a new home" banner to the frozen v1/v2 pages once the new site launches?
- **Q6. Licensing:** open-source the code (MIT?) and license the guide content separately (CC BY?)?
- ~~Q7. Task tracking~~: the backlog lives in GitHub issues in `patrickfox/greenbasket`, not the Notion "Demo Issues" page (decided 2026-12-10).
