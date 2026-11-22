# ProductCard v1/v2 Split — Design Spec

**Date:** 2026-05-09
**Status:** Approved, ready for implementation plan

## Context

The Green Basket demo contrasts an accessible v1 (`/v1.html`) against a less-accessible v2 (`/v2.html`). The codebase already pairs implementation choices per version: `PopoverMegaMenu` vs `CustomMegaMenu`, `EmblaCarousel` vs `SwiperCarousel`, `DialogModal` vs `CustomModal`. Each pair lets the demo highlight a specific accessibility contrast.

`ProductCard` is currently shared between v1 and v2 — both versions render the same component with the same `aria-label` strategy. This spec splits it into a v1/v2 pair so the v2 variant can illustrate a specific anti-pattern: **redundant and vague yet technically accessible labels**.

The motivating demo moment: a page contains ~20 product cards. With the v2 variant, a screen-reader user encountering each card hears "Add to cart, button" twenty times in a row — every label technically present, none useful.

## Anti-Patterns Being Demonstrated

The three actionable controls in each card lose their product-specific context in v2 — but in different ways, to show three flavors of the same problem:

| Control | V1 (current — accessible) | V2 (anti-pattern) | Why this is bad |
|---|---|---|---|
| Add to list (icon-only `<button>`) | `aria-label="Add ${product.name} to list"` | `aria-label="Add to list"` | Technically present, but every card sounds identical to a screen reader. The user hears 20 indistinguishable "Add to list" buttons with no way to know what they're adding. |
| Location / store map (`<button>` with visible location text) | `aria-label="${product.location}, view store map for ${product.name}"` | *(no `aria-label`)* | The visible text becomes the only label. Screen reader hears "Produce, front wall, button" — repeated for every produce item, no product context, no hint that it opens a store map. |
| Add to cart (`<button>` with visible "Add to cart") | `aria-label="Add ${product.name} to cart"` | *(no `aria-label`)* | Visible text becomes the only label. Screen reader hears "Add to cart, button" 20 times — completely uninformative. |

Together these illustrate the broader anti-pattern: **labels that pass automated checks but fail real users**. The v1 variant remains the example of how to do it right.

## Architecture

### File layout

Keep both component files in `src/components/shared/ProductCard/`. The CSS module is shared (no visual differences between variants), so the directory name remains accurate.

```
src/components/shared/ProductCard/
├── ProductCard.module.css   (unchanged — shared)
├── ProductCardV1.tsx        (renamed from ProductCard.tsx; behavior unchanged)
└── ProductCardV2.tsx        (new — anti-pattern variant)
```

### Wiring

The existing v1/v2 component pairing already flows through the carousels — `EmblaCarousel.tsx` is rendered only on v1, `SwiperCarousel.tsx` only on v2. Each carousel imports `ProductCard` directly and renders it inside its slides. Each will switch to the matching variant:

- `src/components/carousel/EmblaCarousel.tsx`: `import { ProductCardV1 as ProductCard } from '…/ProductCardV1';`
- `src/components/carousel/SwiperCarousel.tsx`: `import { ProductCardV2 as ProductCard } from '…/ProductCardV2';`

Aliasing to `ProductCard` at the import site keeps the JSX in each carousel readable and unchanged.

No prop changes on `GreenBasketPage` or the entry points (`main-v1.tsx`, `main-v2.tsx`) — the v1/v2 selection is already determined by which carousel each entry mounts.

### Component contract

Both components share the same exported props shape:

```ts
interface ProductCardProps {
  product: Product;
}
```

Both render the same JSX structure and class names. The only differences are the three `aria-label` attributes described above. No new props, no new state, no shared types extracted (would be over-engineering for two files of ~60 lines each).

## Diff Summary

Files touched:

1. **Rename** `src/components/shared/ProductCard/ProductCard.tsx` → `ProductCardV1.tsx`. The exported function name changes from `ProductCard` to `ProductCardV1`. Logic and aria-labels unchanged.
2. **Create** `src/components/shared/ProductCard/ProductCardV2.tsx`. Mirrors V1's JSX structure and class names. Differences from V1:
   - `addToListButton`: `aria-label="Add to list"` (no `${product.name}`)
   - Location button: remove the `aria-label` attribute entirely
   - `addButton`: remove the `aria-label` attribute entirely
3. **Update** `src/components/carousel/EmblaCarousel.tsx`: change import to `ProductCardV1` (aliased as `ProductCard` for minimal JSX churn).
4. **Update** `src/components/carousel/SwiperCarousel.tsx`: change import to `ProductCardV2` (aliased as `ProductCard`).

No changes to `ProductCard.module.css`, data, or any other component.

## Out of Scope

- Visual or styling changes
- New tests (no existing tests for this component to update)
- Changes to product data (`src/data/products.ts`)
- Changes to `GreenBasketPage`, entry points, or any other shared component
- Renaming the directory `src/components/shared/ProductCard/` — the CSS module is genuinely shared, so "shared" remains accurate
- Extracting a shared `ProductCardProps` type into a separate file — duplicating one interface across two files is fine

## Verification

After implementation:

1. `npm run build` (tsc + vite) passes cleanly.
2. Open `/v1.html` and inspect a product card with DevTools — the icon-only "Add to list" button has `aria-label="Add Hass Avocados to list"` (or whichever product); the location and cart buttons have product-specific aria-labels.
3. Open `/v2.html` and inspect a product card — the "Add to list" button has `aria-label="Add to list"` (no product name); the location and cart buttons have **no** `aria-label` attribute at all.
4. Use VoiceOver on `/v2.html`: navigating across multiple cards in the same carousel produces identical announcements ("Add to cart, button" / "Produce, front wall, button" / "Add to list, button") regardless of which product is in the card. This is the desired demo behavior — the anti-pattern is now audible.
5. Visual rendering of both pages is identical to before (same CSS module, same DOM structure).
