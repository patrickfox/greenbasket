# Green Basket Demo — Design Spec
**Date:** 2026-04-25  
**Project:** AccessU 2026 Conference Demo  
**Talk:** "Accessible by Default: Crafting Modern UI Patterns That Just Work"

---

## Overview

A one-page React demo of the Green Basket grocery store (based on the Pencil design in `accessu-demo.pen`). Two self-contained HTML pages share the vast majority of code — layout, styles, static data, and most components — but swap out three specific interactive components to compare implementation approaches side by side:

| Component | v1 (modern APIs) | v2 (custom JS) |
|---|---|---|
| **Carousel** | Embla Carousel | Swiper |
| **Mega menu** | Popover API + CSS Anchor Positioning | Custom JS show/hide + positioning |
| **Sign in / Sign up modal** | Native `<dialog>` element | Div-based + manual ARIA + focus trap |

The visual appearance is identical between both versions. The difference is entirely in implementation.

---

## Tech Stack

- **Framework:** React 18 with TypeScript
- **Build tool:** Vite (multi-page mode)
- **Styling:** CSS Modules + global CSS custom properties for the Green Basket token set
- **v1 carousel:** `embla-carousel-react`
- **v2 carousel:** `swiper`
- No routing library, no state management library, no component library

---

## Project Structure

```
green-basket-demo/
├── index-v1.html              # Entry HTML → Embla + Popover API + <dialog>
├── index-v2.html              # Entry HTML → Swiper + custom JS + custom modal
├── vite.config.ts
├── tsconfig.json
├── package.json
└── src/
    ├── entries/
    │   ├── main-v1.tsx        # Mounts GreenBasketPage with v1 variants
    │   └── main-v2.tsx        # Mounts GreenBasketPage with v2 variants
    ├── app/
    │   └── GreenBasketPage.tsx  # Shared page template, receives variants as props
    ├── components/
    │   ├── shared/
    │   │   ├── Header/          # GlobalTopBar + NavBar shell
    │   │   ├── ProductCard/     # Individual product tile
    │   │   ├── PromoBanner/     # 3-card promotional strip
    │   │   ├── CarouselSection/ # Section wrapper (title + carousel variant)
    │   │   └── Footer/
    │   ├── carousel/
    │   │   ├── EmblaCarousel.tsx
    │   │   └── SwiperCarousel.tsx
    │   ├── megamenu/
    │   │   ├── PopoverMegaMenu.tsx   # Uses Popover API + CSS Anchor Positioning
    │   │   └── CustomMegaMenu.tsx    # Custom JS mouseenter/mouseleave + absolute positioning
    │   └── modal/
    │       ├── DialogModal.tsx       # Native <dialog>, showModal(), ::backdrop
    │       └── CustomModal.tsx       # Div overlay, aria-modal, manual focus trap
    ├── data/
    │   ├── products.ts        # Static product arrays (fruits, vegetables, bakery)
    │   └── navigation.ts      # Nav categories + mega menu column/link definitions
    ├── types/
    │   └── index.ts           # All shared TypeScript interfaces
    └── styles/
        ├── global.css         # CSS reset + base element styles
        └── tokens.css         # CSS custom properties: colors, spacing, radii, shadows
```

---

## Component Architecture

### Page Template

`GreenBasketPage` accepts the three swappable components as props and is otherwise version-agnostic:

```tsx
interface GreenBasketPageProps {
  MegaMenu: React.ComponentType<MegaMenuProps>;
  Carousel: React.ComponentType<CarouselProps>;
  Modal: React.ComponentType<ModalProps>;
}
```

Entry points pass in the right variants:

```tsx
// main-v1.tsx
<GreenBasketPage MegaMenu={PopoverMegaMenu} Carousel={EmblaCarousel} Modal={DialogModal} />

// main-v2.tsx
<GreenBasketPage MegaMenu={CustomMegaMenu} Carousel={SwiperCarousel} Modal={CustomModal} />
```

### Variant Prop Interfaces

All three interfaces are defined in `types/index.ts` and implemented identically by each variant pair:

```tsx
interface MegaMenuProps {
  items: NavCategory[];          // 5 categories, each with 4 column groups of 5 links
  activeCategory: string | null;
  onCategoryChange: (id: string | null) => void;
}

interface CarouselProps {
  products: Product[];
  title: string;
}

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'signin' | 'signup';
}
```

### Shared State

`GreenBasketPage` owns two pieces of state:

- `modalOpen: boolean` + `modalTab: 'signin' | 'signup'` — lifted here, passed down to `Modal` and to the Header's sign-in nav item trigger
- `activeMegaMenuCategory: string | null` — passed to `MegaMenu`

No global state store needed.

---

## Page Layout

Matches the Pencil design (`accessu-demo.pen`, frame `bi8Au`):

```
<Header>
  <GlobalTopBar />          ← logo, search bar, in-store location, cart icon
  <NavBar>
    <MegaMenu ... />        ← variant rendered inside nav
    <NavRight />            ← sign in trigger, lists, help
  </NavBar>
</Header>

<main>
  <PromoBanner />           ← 3 promotional cards

  <CarouselSection title="Fresh Fruits">
    <Carousel products={fruits} />
  </CarouselSection>

  <CarouselSection title="Vegetables">
    <Carousel products={vegetables} />
  </CarouselSection>

  <CarouselSection title="Bakery">
    <Carousel products={bakery} />
  </CarouselSection>
</main>

<Footer />

<Modal isOpen={modalOpen} onClose={...} initialTab={modalTab} />
```

---

## Data Layer

Two static TypeScript files — no API calls, no network dependencies.

### `products.ts`

Three named arrays: `fruits`, `vegetables`, `bakery`. Each item:

```ts
interface Product {
  id: string;
  name: string;           // e.g. "Green Basket Fresh Cut Pineapple, 20 oz"
  price: number;          // e.g. 4.98
  unit: string;           // e.g. "each"
  pricePerUnit: string;   // e.g. "$0.25/oz"
  imageSrc: string;       // path to image asset
  badge?: string;         // optional e.g. "Sale" | "New"
}
```

~6 products per category (18 total).

### `navigation.ts`

```ts
interface NavCategory {
  id: string;             // e.g. "produce"
  label: string;          // e.g. "Produce"
  columns: NavColumn[];   // 4 columns per category
  promo: {
    headline: string;     // e.g. "Farm to Table Freshness"
    body: string;         // e.g. "New organic arrivals sourced daily from local farms"
    ctaLabel: string;     // e.g. "Shop Produce"
  };
}

interface NavColumn {
  heading: string;        // e.g. "VEGETABLES"
  links: NavLink[];       // 5 links per column
}

interface NavLink {
  label: string;
  href: string;
}
```

Five categories matching the Pencil design: Shop, Produce, Meat & Seafood, Bakery, Beverages — each with 4 columns of 5 links, plus promo headline/body copy per category.

---

## Build Configuration

```ts
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        v1: resolve(__dirname, 'index-v1.html'),
        v2: resolve(__dirname, 'index-v2.html'),
      },
    },
  },
});
```

Dev server: `http://localhost:5173/index-v1.html` and `http://localhost:5173/index-v2.html`  
Production build: `dist/` with both entry points and their respective chunks.

---

## Variant Implementation Notes

### Mega Menu

| | PopoverMegaMenu (v1) | CustomMegaMenu (v2) |
|---|---|---|
| Trigger | `popovertarget` attribute | `onMouseEnter` / `onFocus` event handlers |
| Positioning | CSS Anchor Positioning (`anchor-name`, `position-anchor`) | `position: absolute` with JS offset calculation |
| Dismiss | Light-dismiss built into Popover API | `onMouseLeave`, document click handler |
| Keyboard | Native popover keyboard behavior | Manual `Escape` key listener |

### Carousel

| | EmblaCarousel (v1) | SwiperCarousel (v2) |
|---|---|---|
| Library | `embla-carousel-react` | `swiper/react` |
| Loop | Configurable, no clone issues | Built-in loop mode |
| Controls | Custom prev/next buttons using Embla API | Swiper navigation module |
| Touch | Built-in | Built-in |

### Modal

| | DialogModal (v1) | CustomModal (v2) |
|---|---|---|
| Element | `<dialog>` | `<div role="dialog" aria-modal="true">` |
| Open method | `dialogRef.current.showModal()` | `useState` + conditional render |
| Backdrop | CSS `::backdrop` pseudo-element | Separate backdrop `<div>` |
| Focus trap | Native browser behavior | Manual `tabindex` + `keydown` listener |
| Close on backdrop | Click listener on `<dialog>` | Click listener on backdrop div |
| Escape key | Native | Manual `keydown` listener |

---

## Out of Scope

- Routing / multiple pages beyond the two demo variants
- Real product data or API integration
- Shopping cart functionality (cart icon is decorative)
- User authentication
- Responsive / mobile layout (desktop-only demo)
- Automated tests
