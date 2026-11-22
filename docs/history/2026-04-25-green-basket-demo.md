# Green Basket Demo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a two-variant React/TypeScript demo of the Green Basket grocery store page where v1 uses modern browser APIs (Popover API, Embla, `<dialog>`) and v2 uses custom JS implementations (Swiper, custom JS menu, div-based modal).

**Architecture:** Single Vite project with two HTML entry points (`index-v1.html`, `index-v2.html`). Shared components, styles, and data live in `src/`. Three component slots (`MegaMenu`, `Carousel`, `Modal`) are injected as props into the shared `GreenBasketPage` template. Each entry point passes in its own variant implementations.

**Tech Stack:** React 18, TypeScript, Vite (multi-page), CSS Modules, `embla-carousel-react` (v1), `swiper` (v2)

**Reference:** Design spec at `docs/superpowers/specs/2026-04-25-green-basket-demo-design.md`. Visual reference in `accessu-demo.pen`.

**Browser note:** v1 requires Chrome 125+, Firefox 131+, or Safari 18.2+ for Popover API and CSS Anchor Positioning.

---

## File Map

```
/Users/pfox/sandbox/accessu-demo/
├── index-v1.html
├── index-v2.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.node.json
└── src/
    ├── styles/
    │   ├── tokens.css               # CSS custom properties: colors, spacing, radii
    │   └── global.css               # Reset + base element styles
    ├── types/
    │   └── index.ts                 # All shared TS interfaces
    ├── data/
    │   ├── products.ts              # 18 static products across 3 categories
    │   └── navigation.ts            # 5 nav categories + mega menu link columns
    ├── components/
    │   ├── shared/
    │   │   ├── Header/
    │   │   │   ├── Header.tsx               # Composes GlobalTopBar + NavBar
    │   │   │   ├── Header.module.css
    │   │   │   ├── GlobalTopBar.tsx          # Logo, search, in-store, cart
    │   │   │   ├── GlobalTopBar.module.css
    │   │   │   ├── NavBar.tsx               # Nav shell; renders MegaMenu prop + NavRight
    │   │   │   └── NavBar.module.css
    │   │   ├── ProductCard/
    │   │   │   ├── ProductCard.tsx
    │   │   │   └── ProductCard.module.css
    │   │   ├── PromoBanner/
    │   │   │   ├── PromoBanner.tsx
    │   │   │   └── PromoBanner.module.css
    │   │   ├── CarouselSection/
    │   │   │   ├── CarouselSection.tsx      # Title + "View all" + renders Carousel prop
    │   │   │   └── CarouselSection.module.css
    │   │   └── Footer/
    │   │       ├── Footer.tsx
    │   │       └── Footer.module.css
    │   ├── carousel/
    │   │   ├── EmblaCarousel.tsx            # v1
    │   │   ├── EmblaCarousel.module.css
    │   │   ├── SwiperCarousel.tsx           # v2
    │   │   └── SwiperCarousel.module.css
    │   ├── megamenu/
    │   │   ├── PopoverMegaMenu.tsx          # v1 — Popover API + CSS Anchor Positioning
    │   │   ├── PopoverMegaMenu.module.css
    │   │   ├── CustomMegaMenu.tsx           # v2 — JS mouseenter + absolute position
    │   │   └── CustomMegaMenu.module.css
    │   └── modal/
    │       ├── DialogModal.tsx              # v1 — native <dialog>
    │       ├── DialogModal.module.css
    │       ├── CustomModal.tsx              # v2 — div + ARIA + manual focus trap
    │       └── CustomModal.module.css
    ├── app/
    │   ├── GreenBasketPage.tsx              # Shared page template
    │   └── GreenBasketPage.module.css
    └── entries/
        ├── main-v1.tsx
        └── main-v2.tsx
```

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `index-v1.html`
- Create: `index-v2.html`
- Create: `.gitignore`

- [ ] **Step 1: Initialize git**

```bash
cd /Users/pfox/sandbox/accessu-demo
git init
```

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "green-basket-demo",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "embla-carousel-react": "^8.3.0",
    "swiper": "^11.1.4"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.3",
    "vite": "^5.3.1"
  }
}
```

- [ ] **Step 3: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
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

- [ ] **Step 4: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 5: Create `tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 6: Create `index-v1.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Green Basket — v1 (Modern APIs)</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/entries/main-v1.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Create `index-v2.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Green Basket — v2 (Custom JS)</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/entries/main-v2.tsx"></script>
  </body>
</html>
```

- [ ] **Step 8: Create `.gitignore`**

```
node_modules
dist
.DS_Store
*.local
```

- [ ] **Step 9: Install dependencies and verify**

```bash
npm install
npx tsc --noEmit
```

Expected: clean compile, no errors.

- [ ] **Step 10: Create all empty source directories**

```bash
mkdir -p src/styles src/types src/data src/app src/entries
mkdir -p src/components/shared/Header
mkdir -p src/components/shared/ProductCard
mkdir -p src/components/shared/PromoBanner
mkdir -p src/components/shared/CarouselSection
mkdir -p src/components/shared/Footer
mkdir -p src/components/carousel
mkdir -p src/components/megamenu
mkdir -p src/components/modal
```

- [ ] **Step 11: Commit**

```bash
git add .
git commit -m "feat: scaffold Vite + React + TypeScript project with two entry points"
```

---

## Task 2: CSS Tokens & Global Styles

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`

- [ ] **Step 1: Create `src/styles/tokens.css`**

```css
:root {
  /* Brand colors */
  --color-primary: #3d5e33;
  --color-primary-dark: #2e4a27;
  --color-primary-light: #4a7a3a;
  --color-primary-subtle: #c5d9be;
  --color-promo-bg: #edece8;

  /* Neutrals */
  --color-white: #ffffff;
  --color-gray-50: #f7f7f5;
  --color-gray-100: #edece8;
  --color-gray-300: #dddddd;
  --color-gray-400: #aaaaaa;
  --color-gray-600: #888888;
  --color-gray-800: #444444;
  --color-gray-900: #333333;

  /* Typography */
  --font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-size-2xs: 10px;
  --font-size-xs: 11px;
  --font-size-sm: 13px;
  --font-size-base: 14px;
  --font-size-md: 15px;
  --font-size-lg: 18px;
  --font-size-xl: 22px;
  --font-size-2xl: 28px;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;

  /* Radii */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-card: 0 2px 8px rgba(0, 0, 0, 0.08);
  --shadow-menu: 0 4px 20px rgba(0, 0, 0, 0.12);
  --shadow-modal: 0 8px 40px rgba(0, 0, 0, 0.2);

  /* Layout */
  --header-top-height: 72px;
  --header-nav-height: 48px;
  --page-width: 1440px;
  --page-padding: var(--space-10);
}
```

- [ ] **Step 2: Create `src/styles/global.css`**

```css
@import './tokens.css';

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-family: var(--font-family);
  font-size: var(--font-size-base);
  color: var(--color-gray-900);
  background: var(--color-white);
  -webkit-font-smoothing: antialiased;
}

body {
  min-width: var(--page-width);
}

img {
  display: block;
  max-width: 100%;
}

button {
  font-family: inherit;
  cursor: pointer;
  border: none;
  background: none;
}

a {
  color: inherit;
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

ul,
ol {
  list-style: none;
}

/* Focus visible ring — shared across both variants */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/styles/
git commit -m "feat: add CSS design tokens and global styles"
```

---

## Task 3: TypeScript Types & Static Data

**Files:**
- Create: `src/types/index.ts`
- Create: `src/data/products.ts`
- Create: `src/data/navigation.ts`

- [ ] **Step 1: Create `src/types/index.ts`**

```ts
// ─── Product ────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  pricePerUnit: string;
  imageSrc: string;
  badge?: string;
}

// ─── Navigation / Mega Menu ──────────────────────────────────────────────────

export interface NavLink {
  label: string;
  href: string;
}

export interface NavColumn {
  heading: string;
  links: NavLink[];
}

export interface NavCategory {
  id: string;
  label: string;
  columns: NavColumn[];
  promo: {
    headline: string;
    body: string;
    ctaLabel: string;
  };
}

// ─── Promo Banner ────────────────────────────────────────────────────────────

export interface PromoCard {
  id: string;
  headline: string;
  subtext: string;
  ctaLabel: string;
  imageSrc: string;
  bgColor: string;
}

// ─── Variant component prop interfaces ───────────────────────────────────────

export interface MegaMenuProps {
  items: NavCategory[];
  activeCategory: string | null;
  onCategoryChange: (id: string | null) => void;
}

export interface CarouselProps {
  products: Product[];
  title: string;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab: 'signin' | 'signup';
}
```

- [ ] **Step 2: Create `src/data/products.ts`**

```ts
import { Product } from '../types';

export const fruits: Product[] = [
  {
    id: 'f1',
    name: 'Green Basket Fresh Cut Pineapple, 20 oz',
    price: 4.98,
    unit: 'each',
    pricePerUnit: '$0.25/oz',
    imageSrc: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=200&h=200&fit=crop',
  },
  {
    id: 'f2',
    name: 'Organic Fuji Apples, 3 lb bag',
    price: 5.48,
    unit: 'bag',
    pricePerUnit: '$1.83/lb',
    imageSrc: 'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=200&h=200&fit=crop',
    badge: 'Organic',
  },
  {
    id: 'f3',
    name: 'Driscoll\'s Strawberries, 16 oz',
    price: 3.98,
    unit: 'each',
    pricePerUnit: '$0.25/oz',
    imageSrc: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=200&h=200&fit=crop',
  },
  {
    id: 'f4',
    name: 'Hass Avocados, each',
    price: 0.98,
    unit: 'each',
    pricePerUnit: '$0.98 ea',
    imageSrc: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=200&h=200&fit=crop',
  },
  {
    id: 'f5',
    name: 'Blueberries, 18 oz',
    price: 5.98,
    unit: 'each',
    pricePerUnit: '$0.33/oz',
    imageSrc: 'https://images.unsplash.com/photo-1498557850523-fd3d118b962e?w=200&h=200&fit=crop',
  },
  {
    id: 'f6',
    name: 'Navel Oranges, 4 lb bag',
    price: 4.48,
    unit: 'bag',
    pricePerUnit: '$1.12/lb',
    imageSrc: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=200&h=200&fit=crop',
  },
];

export const vegetables: Product[] = [
  {
    id: 'v1',
    name: 'Organic Broccoli Crowns, per lb',
    price: 1.78,
    unit: 'lb',
    pricePerUnit: '$1.78/lb',
    imageSrc: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=200&h=200&fit=crop',
    badge: 'Organic',
  },
  {
    id: 'v2',
    name: 'Roma Tomatoes, per lb',
    price: 1.48,
    unit: 'lb',
    pricePerUnit: '$1.48/lb',
    imageSrc: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200&h=200&fit=crop',
  },
  {
    id: 'v3',
    name: 'Baby Carrots, 16 oz',
    price: 2.28,
    unit: 'each',
    pricePerUnit: '$0.14/oz',
    imageSrc: 'https://images.unsplash.com/photo-1447175008436-054170c2e979?w=200&h=200&fit=crop',
  },
  {
    id: 'v4',
    name: 'Organic Spinach, 10 oz',
    price: 3.48,
    unit: 'each',
    pricePerUnit: '$0.35/oz',
    imageSrc: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=200&h=200&fit=crop',
    badge: 'Organic',
  },
  {
    id: 'v5',
    name: 'Sweet Potatoes, per lb',
    price: 0.98,
    unit: 'lb',
    pricePerUnit: '$0.98/lb',
    imageSrc: 'https://images.unsplash.com/photo-1596097635121-14b63b7a0c19?w=200&h=200&fit=crop',
  },
  {
    id: 'v6',
    name: 'Yellow Onions, 3 lb bag',
    price: 2.98,
    unit: 'bag',
    pricePerUnit: '$0.99/lb',
    imageSrc: 'https://images.unsplash.com/photo-1508747703725-719777637510?w=200&h=200&fit=crop',
  },
];

export const bakery: Product[] = [
  {
    id: 'b1',
    name: 'Sourdough Round Loaf',
    price: 4.98,
    unit: 'each',
    pricePerUnit: '$4.98 ea',
    imageSrc: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200&h=200&fit=crop',
  },
  {
    id: 'b2',
    name: 'Blueberry Muffins, 4 ct',
    price: 4.78,
    unit: 'each',
    pricePerUnit: '$1.20 ea',
    imageSrc: 'https://images.unsplash.com/photo-1558303671-9f3f2734c25b?w=200&h=200&fit=crop',
  },
  {
    id: 'b3',
    name: 'Butter Croissants, 6 ct',
    price: 4.98,
    unit: 'each',
    pricePerUnit: '$0.83 ea',
    imageSrc: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=200&h=200&fit=crop',
  },
  {
    id: 'b4',
    name: 'Whole Wheat Sandwich Bread',
    price: 3.78,
    unit: 'each',
    pricePerUnit: '$3.78 ea',
    imageSrc: 'https://images.unsplash.com/photo-1598373182133-52452f7691ef?w=200&h=200&fit=crop',
  },
  {
    id: 'b5',
    name: 'Cinnamon Rolls, 4 ct',
    price: 5.98,
    unit: 'each',
    pricePerUnit: '$1.50 ea',
    imageSrc: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?w=200&h=200&fit=crop',
  },
  {
    id: 'b6',
    name: 'Plain Bagels, 6 ct',
    price: 3.98,
    unit: 'each',
    pricePerUnit: '$0.66 ea',
    imageSrc: 'https://images.unsplash.com/photo-1585535804598-db11a7d46d5c?w=200&h=200&fit=crop',
  },
];
```

- [ ] **Step 3: Create `src/data/navigation.ts`**

```ts
import { NavCategory } from '../types';

export const navCategories: NavCategory[] = [
  {
    id: 'shop',
    label: 'Shop',
    columns: [
      {
        heading: 'SHOP ALL',
        links: [
          { label: 'Weekly Deals', href: '#' },
          { label: 'New Arrivals', href: '#' },
          { label: 'Best Sellers', href: '#' },
          { label: 'Clearance', href: '#' },
          { label: 'Seasonal Items', href: '#' },
        ],
      },
      {
        heading: 'SHOP BY DIET',
        links: [
          { label: 'Organic', href: '#' },
          { label: 'Gluten-Free', href: '#' },
          { label: 'Vegan', href: '#' },
          { label: 'Keto-Friendly', href: '#' },
          { label: 'Diabetic-Friendly', href: '#' },
        ],
      },
      {
        heading: 'QUICK PICKS',
        links: [
          { label: 'Easy Dinners', href: '#' },
          { label: 'Meal Kits', href: '#' },
          { label: 'Snack Bundles', href: '#' },
          { label: 'Local Favorites', href: '#' },
          { label: 'Gift Baskets', href: '#' },
        ],
      },
      {
        heading: 'SERVICES',
        links: [
          { label: 'Home Delivery', href: '#' },
          { label: 'Curbside Pickup', href: '#' },
          { label: 'In-Store Shopping', href: '#' },
          { label: 'Gift Cards', href: '#' },
          { label: 'Catering', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Fresh Savings Every Week',
      body: 'Up to 30% off seasonal produce and local favorites',
      ctaLabel: 'Shop Deals',
    },
  },
  {
    id: 'produce',
    label: 'Produce',
    columns: [
      {
        heading: 'VEGETABLES',
        links: [
          { label: 'Leafy Greens', href: '#' },
          { label: 'Root Vegetables', href: '#' },
          { label: 'Squash & Gourds', href: '#' },
          { label: 'Peppers & Onions', href: '#' },
          { label: 'Mushrooms', href: '#' },
        ],
      },
      {
        heading: 'FRUITS',
        links: [
          { label: 'Citrus Fruits', href: '#' },
          { label: 'Berries & Grapes', href: '#' },
          { label: 'Tropical Fruits', href: '#' },
          { label: 'Apples & Pears', href: '#' },
          { label: 'Stone Fruits', href: '#' },
        ],
      },
      {
        heading: 'HERBS & MORE',
        links: [
          { label: 'Fresh Herbs', href: '#' },
          { label: 'Sprouts & Microgreens', href: '#' },
          { label: 'Pre-Cut Produce', href: '#' },
          { label: 'Garlic & Ginger', href: '#' },
          { label: 'Edamame & Peas', href: '#' },
        ],
      },
      {
        heading: 'SPECIALTY',
        links: [
          { label: 'Organic Produce', href: '#' },
          { label: 'Local Farm Picks', href: '#' },
          { label: 'Heirloom Varieties', href: '#' },
          { label: 'Exotic Produce', href: '#' },
          { label: 'Seasonal Items', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Farm to Table Freshness',
      body: 'New organic arrivals sourced daily from local farms',
      ctaLabel: 'Shop Produce',
    },
  },
  {
    id: 'meat',
    label: 'Meat & Seafood',
    columns: [
      {
        heading: 'BEEF & LAMB',
        links: [
          { label: 'Ground Beef', href: '#' },
          { label: 'Steaks & Roasts', href: '#' },
          { label: 'Lamb Chops', href: '#' },
          { label: 'Stew Meats', href: '#' },
          { label: 'Burgers & Patties', href: '#' },
        ],
      },
      {
        heading: 'POULTRY',
        links: [
          { label: 'Chicken Breasts', href: '#' },
          { label: 'Whole Chicken', href: '#' },
          { label: 'Turkey', href: '#' },
          { label: 'Ground Poultry', href: '#' },
          { label: 'Duck & Game', href: '#' },
        ],
      },
      {
        heading: 'PORK',
        links: [
          { label: 'Pork Chops', href: '#' },
          { label: 'Bacon & Sausage', href: '#' },
          { label: 'Ham', href: '#' },
          { label: 'Ribs & Belly', href: '#' },
          { label: 'Pulled Pork', href: '#' },
        ],
      },
      {
        heading: 'SEAFOOD',
        links: [
          { label: 'Salmon & Tuna', href: '#' },
          { label: 'Shrimp & Scallops', href: '#' },
          { label: 'White Fish', href: '#' },
          { label: 'Shellfish', href: '#' },
          { label: 'Smoked Fish', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Fresh & Sustainably Sourced',
      body: 'Wild-caught and responsibly raised, delivered fresh daily',
      ctaLabel: 'Shop Meat & Seafood',
    },
  },
  {
    id: 'bakery',
    label: 'Bakery',
    columns: [
      {
        heading: 'BREADS',
        links: [
          { label: 'Sourdough', href: '#' },
          { label: 'Whole Grain', href: '#' },
          { label: 'Baguettes', href: '#' },
          { label: 'Rolls & Buns', href: '#' },
          { label: 'Rye & Multigrain', href: '#' },
        ],
      },
      {
        heading: 'PASTRIES',
        links: [
          { label: 'Croissants', href: '#' },
          { label: 'Muffins & Scones', href: '#' },
          { label: 'Danishes', href: '#' },
          { label: 'Donuts', href: '#' },
          { label: 'Cinnamon Rolls', href: '#' },
        ],
      },
      {
        heading: 'SWEETS',
        links: [
          { label: 'Layer Cakes', href: '#' },
          { label: 'Pies & Tarts', href: '#' },
          { label: 'Cookies', href: '#' },
          { label: 'Brownies', href: '#' },
          { label: 'Seasonal Specialties', href: '#' },
        ],
      },
      {
        heading: 'SPECIALTY',
        links: [
          { label: 'Gluten-Free Bakery', href: '#' },
          { label: 'Vegan Baked Goods', href: '#' },
          { label: 'Custom Orders', href: '#' },
          { label: 'Mini Pastries', href: '#' },
          { label: 'Breakfast Breads', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Baked Fresh Every Morning',
      body: 'Order custom cakes and pastries for any occasion',
      ctaLabel: 'Shop Bakery',
    },
  },
  {
    id: 'beverages',
    label: 'Beverages',
    columns: [
      {
        heading: 'HOT DRINKS',
        links: [
          { label: 'Coffee Beans', href: '#' },
          { label: 'Ground Coffee', href: '#' },
          { label: 'Tea & Herbal', href: '#' },
          { label: 'Espresso', href: '#' },
          { label: 'Hot Cocoa', href: '#' },
        ],
      },
      {
        heading: 'COLD DRINKS',
        links: [
          { label: 'Fresh Juice', href: '#' },
          { label: 'Sparkling Water', href: '#' },
          { label: 'Iced Tea', href: '#' },
          { label: 'Lemonade', href: '#' },
          { label: 'Cold Brew', href: '#' },
        ],
      },
      {
        heading: 'ENERGY & MORE',
        links: [
          { label: 'Energy Drinks', href: '#' },
          { label: 'Sports Drinks', href: '#' },
          { label: 'Beer & Cider', href: '#' },
          { label: 'Wine & Spirits', href: '#' },
          { label: 'Kombucha', href: '#' },
        ],
      },
      {
        heading: 'HEALTH',
        links: [
          { label: 'Non-Dairy Milk', href: '#' },
          { label: 'Protein Shakes', href: '#' },
          { label: 'Coconut Water', href: '#' },
          { label: 'Electrolyte Drinks', href: '#' },
          { label: 'Smoothie Kits', href: '#' },
        ],
      },
    ],
    promo: {
      headline: 'Stock Up & Save Big',
      body: 'Mix any 6 bottles and save 20% on your order',
      ctaLabel: 'Shop Beverages',
    },
  },
];
```

- [ ] **Step 4: Commit**

```bash
git add src/types/ src/data/
git commit -m "feat: add TypeScript types and static product/navigation data"
```

---

## Task 4: ProductCard Component

**Files:**
- Create: `src/components/shared/ProductCard/ProductCard.tsx`
- Create: `src/components/shared/ProductCard/ProductCard.module.css`

- [ ] **Step 1: Create `src/components/shared/ProductCard/ProductCard.tsx`**

```tsx
import { Product } from '../../../types';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className={styles.card}>
      {product.badge && (
        <span className={styles.badge}>{product.badge}</span>
      )}
      <div className={styles.imageWrap}>
        <img
          src={product.imageSrc}
          alt={product.name}
          className={styles.image}
          loading="lazy"
        />
      </div>
      <div className={styles.body}>
        <p className={styles.price}>
          <span className={styles.priceMain}>${product.price.toFixed(2)}</span>
          {' '}
          <span className={styles.priceUnit}>{product.unit}</span>
          {' '}
          <span className={styles.pricePerUnit}>({product.pricePerUnit})</span>
        </p>
        <p className={styles.name}>{product.name}</p>
        <p className={styles.location}>In Produce on the Front Wall</p>
      </div>
      <button className={styles.addButton} type="button">
        Add to cart
      </button>
    </article>
  );
}
```

- [ ] **Step 2: Create `src/components/shared/ProductCard/ProductCard.module.css`**

```css
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 200px;
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-3);
  flex-shrink: 0;
}

.badge {
  position: absolute;
  top: var(--space-2);
  right: var(--space-2);
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-2xs);
  font-weight: 700;
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.imageWrap {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  overflow: hidden;
  margin: 0 auto var(--space-3);
  background: var(--color-gray-50);
}

.image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.body {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-bottom: var(--space-3);
}

.price {
  font-size: var(--font-size-base);
}

.priceMain {
  font-weight: 700;
  font-size: var(--font-size-md);
}

.priceUnit {
  color: var(--color-gray-600);
  font-size: var(--font-size-sm);
}

.pricePerUnit {
  color: var(--color-gray-600);
  font-size: var(--font-size-sm);
}

.name {
  font-size: var(--font-size-sm);
  font-weight: 600;
  line-height: 1.4;
  color: var(--color-gray-900);
}

.location {
  font-size: var(--font-size-sm);
  color: var(--color-gray-600);
}

.addButton {
  width: 100%;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-sm);
  font-weight: 700;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  transition: background 0.15s;
}

.addButton:hover {
  background: var(--color-primary-dark);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/shared/ProductCard/
git commit -m "feat: add ProductCard component"
```

---

## Task 5: GlobalTopBar Component

**Files:**
- Create: `src/components/shared/Header/GlobalTopBar.tsx`
- Create: `src/components/shared/Header/GlobalTopBar.module.css`

- [ ] **Step 1: Create `src/components/shared/Header/GlobalTopBar.tsx`**

```tsx
import styles from './GlobalTopBar.module.css';

export function GlobalTopBar() {
  return (
    <div className={styles.topBar}>
      <div className={styles.inner}>
        {/* Logo */}
        <a href="#" className={styles.logo} aria-label="Green Basket home">
          <span className={styles.logoMark}>GB</span>
        </a>

        {/* Search */}
        <div className={styles.searchWrap}>
          <label htmlFor="site-search" className={styles.srOnly}>
            Search products
          </label>
          <svg className={styles.searchIcon} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            id="site-search"
            type="search"
            placeholder="Search products..."
            className={styles.searchInput}
          />
        </div>

        {/* Right actions */}
        <div className={styles.actions}>
          <button type="button" className={styles.inStoreBtn}>
            <span className={styles.inStoreCircle}>G</span>
            <span>In-store at Downtown</span>
          </button>
          <button type="button" className={styles.cartBtn} aria-label="Shopping cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/shared/Header/GlobalTopBar.module.css`**

```css
.topBar {
  background: var(--color-primary);
  height: var(--header-top-height);
  display: flex;
  align-items: center;
}

.inner {
  width: 100%;
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 var(--page-padding);
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.logo {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.logoMark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 38px;
  background: var(--color-white);
  border-radius: var(--radius-full);
  color: var(--color-primary);
  font-size: var(--font-size-lg);
  font-weight: 800;
}

.srOnly {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

.searchWrap {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.searchIcon {
  position: absolute;
  left: var(--space-4);
  color: var(--color-gray-600);
  pointer-events: none;
}

.searchInput {
  width: 100%;
  height: 44px;
  background: var(--color-white);
  border: none;
  border-radius: var(--radius-full);
  padding: 0 var(--space-4) 0 44px;
  font-family: inherit;
  font-size: var(--font-size-md);
  color: var(--color-gray-900);
}

.searchInput::placeholder {
  color: var(--color-gray-400);
}

.searchInput:focus {
  outline: 2px solid var(--color-white);
  outline-offset: 2px;
}

.actions {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  flex-shrink: 0;
}

.inStoreBtn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-white);
  font-size: var(--font-size-sm);
}

.inStoreCircle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: var(--color-white);
  border-radius: 50%;
  color: var(--color-primary);
  font-weight: 700;
  font-size: var(--font-size-sm);
}

.cartBtn {
  color: var(--color-white);
  display: flex;
  align-items: center;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/shared/Header/GlobalTopBar.tsx src/components/shared/Header/GlobalTopBar.module.css
git commit -m "feat: add GlobalTopBar component"
```

---

## Task 6: NavBar & Header Components

**Files:**
- Create: `src/components/shared/Header/NavBar.tsx`
- Create: `src/components/shared/Header/NavBar.module.css`
- Create: `src/components/shared/Header/Header.tsx`
- Create: `src/components/shared/Header/Header.module.css`

- [ ] **Step 1: Create `src/components/shared/Header/NavBar.tsx`**

```tsx
import { MegaMenuProps } from '../../../types';
import styles from './NavBar.module.css';

interface NavBarProps {
  MegaMenu: React.ComponentType<MegaMenuProps>;
  megaMenuProps: MegaMenuProps;
  onSignInClick: () => void;
}

export function NavBar({ MegaMenu, megaMenuProps, onSignInClick }: NavBarProps) {
  return (
    <nav className={styles.navBar} aria-label="Main">
      <div className={styles.inner}>
        <div className={styles.navLeft}>
          <MegaMenu {...megaMenuProps} />
        </div>
        <div className={styles.navRight}>
          <button
            type="button"
            className={styles.navAction}
            onClick={onSignInClick}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            Sign up or sign in
          </button>
          <button type="button" className={styles.navAction}>Shopping lists</button>
          <button type="button" className={styles.navAction}>Help &amp; FAQs</button>
        </div>
      </div>
    </nav>
  );
}
```

- [ ] **Step 2: Create `src/components/shared/Header/NavBar.module.css`**

```css
.navBar {
  background: var(--color-primary-dark);
  height: var(--header-nav-height);
}

.inner {
  width: 100%;
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 var(--page-padding);
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.navLeft {
  display: flex;
  align-items: center;
  flex: 1;
}

.navRight {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.navAction {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 0 var(--space-3);
  height: var(--header-nav-height);
  color: var(--color-white);
  font-size: var(--font-size-sm);
  white-space: nowrap;
}

.navAction:hover {
  background: rgba(255, 255, 255, 0.1);
}
```

- [ ] **Step 3: Create `src/components/shared/Header/Header.tsx`**

```tsx
import { MegaMenuProps } from '../../../types';
import { GlobalTopBar } from './GlobalTopBar';
import { NavBar } from './NavBar';
import styles from './Header.module.css';

interface HeaderProps {
  MegaMenu: React.ComponentType<MegaMenuProps>;
  megaMenuProps: MegaMenuProps;
  onSignInClick: () => void;
}

export function Header({ MegaMenu, megaMenuProps, onSignInClick }: HeaderProps) {
  return (
    <header className={styles.header}>
      <GlobalTopBar />
      <NavBar
        MegaMenu={MegaMenu}
        megaMenuProps={megaMenuProps}
        onSignInClick={onSignInClick}
      />
    </header>
  );
}
```

- [ ] **Step 4: Create `src/components/shared/Header/Header.module.css`**

```css
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/shared/Header/
git commit -m "feat: add NavBar and Header components"
```

---

## Task 7: PromoBanner Component

**Files:**
- Create: `src/components/shared/PromoBanner/PromoBanner.tsx`
- Create: `src/components/shared/PromoBanner/PromoBanner.module.css`

- [ ] **Step 1: Create `src/components/shared/PromoBanner/PromoBanner.tsx`**

```tsx
import styles from './PromoBanner.module.css';

const promos = [
  {
    id: 'p1',
    headline: 'Stock up on fresh essentials',
    ctaLabel: 'Shop now',
    bgColor: '#3d5e33',
    imageSrc: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&h=160&fit=crop',
  },
  {
    id: 'p2',
    headline: 'Weekly deals on organic produce',
    ctaLabel: 'Shop deals',
    bgColor: '#2e4a27',
    imageSrc: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=300&h=160&fit=crop',
  },
  {
    id: 'p3',
    headline: 'Summer grilling favorites',
    ctaLabel: 'Shop now',
    bgColor: '#4a5e33',
    imageSrc: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300&h=160&fit=crop',
  },
];

export function PromoBanner() {
  return (
    <section className={styles.banner} aria-label="Promotional offers">
      <div className={styles.inner}>
        {promos.map((promo) => (
          <article
            key={promo.id}
            className={styles.card}
            style={{ backgroundColor: promo.bgColor }}
          >
            <img src={promo.imageSrc} alt="" className={styles.image} aria-hidden="true" />
            <div className={styles.content}>
              <p className={styles.headline}>{promo.headline}</p>
              <a href="#" className={styles.cta}>{promo.ctaLabel}</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/shared/PromoBanner/PromoBanner.module.css`**

```css
.banner {
  background: var(--color-gray-100);
  padding: var(--space-6) 0;
}

.inner {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 var(--page-padding);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
}

.card {
  border-radius: var(--radius-lg);
  overflow: hidden;
  height: 160px;
  position: relative;
  display: flex;
  align-items: flex-end;
}

.image {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.6;
}

.content {
  position: relative;
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.headline {
  color: var(--color-white);
  font-size: var(--font-size-md);
  font-weight: 700;
  line-height: 1.3;
}

.cta {
  display: inline-flex;
  align-items: center;
  background: var(--color-white);
  color: var(--color-primary-dark);
  font-size: var(--font-size-sm);
  font-weight: 700;
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  width: fit-content;
}

.cta:hover {
  text-decoration: none;
  background: var(--color-gray-50);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/shared/PromoBanner/
git commit -m "feat: add PromoBanner component"
```

---

## Task 8: CarouselSection Wrapper & Footer

**Files:**
- Create: `src/components/shared/CarouselSection/CarouselSection.tsx`
- Create: `src/components/shared/CarouselSection/CarouselSection.module.css`
- Create: `src/components/shared/Footer/Footer.tsx`
- Create: `src/components/shared/Footer/Footer.module.css`

- [ ] **Step 1: Create `src/components/shared/CarouselSection/CarouselSection.tsx`**

```tsx
import { CarouselProps } from '../../../types';
import styles from './CarouselSection.module.css';

interface CarouselSectionProps {
  title: string;
  Carousel: React.ComponentType<CarouselProps>;
  carouselProps: CarouselProps;
}

export function CarouselSection({ title, Carousel, carouselProps }: CarouselSectionProps) {
  return (
    <section className={styles.section} aria-labelledby={`section-${title.replace(/\s+/g, '-').toLowerCase()}`}>
      <div className={styles.header}>
        <div className={styles.inner}>
          <h2 id={`section-${title.replace(/\s+/g, '-').toLowerCase()}`} className={styles.title}>
            {title}
          </h2>
          <a href="#" className={styles.viewAll}>View all</a>
        </div>
      </div>
      <div className={styles.carouselWrap}>
        <Carousel {...carouselProps} />
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/shared/CarouselSection/CarouselSection.module.css`**

```css
.section {
  padding: var(--space-6) 0;
}

.header {
  margin-bottom: var(--space-4);
}

.inner {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 var(--page-padding);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.title {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: var(--color-gray-900);
}

.viewAll {
  font-size: var(--font-size-sm);
  color: var(--color-primary);
  text-decoration: underline;
  font-weight: 600;
}

.carouselWrap {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: 0 var(--page-padding);
}
```

- [ ] **Step 3: Create `src/components/shared/Footer/Footer.tsx`**

```tsx
import styles from './Footer.module.css';

const footerColumns = [
  {
    heading: 'Shop',
    links: ['Fresh Produce', 'Meat & Seafood', 'Bakery', 'Beverages', 'Weekly Deals'],
  },
  {
    heading: 'Account',
    links: ['Sign In', 'Create Account', 'Shopping Lists', 'Order History', 'Accessibility'],
  },
  {
    heading: 'Help',
    links: ['FAQs', 'Contact Us', 'Store Locations', 'Delivery Info', 'Returns'],
  },
  {
    heading: 'Company',
    links: ['About Us', 'Careers', 'Sustainability', 'Press', 'Privacy Policy'],
  },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.logoCol}>
          <span className={styles.logoMark}>GB</span>
          <p className={styles.tagline}>
            Fresh groceries delivered to your door or ready for curbside pickup.
          </p>
        </div>
        {footerColumns.map((col) => (
          <div key={col.heading} className={styles.col}>
            <h3 className={styles.colHeading}>{col.heading}</h3>
            <ul className={styles.colLinks}>
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#" className={styles.link}>{link}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={styles.bottom}>
        <div className={styles.bottomInner}>
          <p>© 2026 Green Basket. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
```

- [ ] **Step 4: Create `src/components/shared/Footer/Footer.module.css`**

```css
.footer {
  background: var(--color-primary-dark);
  color: var(--color-white);
  margin-top: var(--space-8);
}

.inner {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: var(--space-10) var(--page-padding);
  display: grid;
  grid-template-columns: 240px repeat(4, 1fr);
  gap: var(--space-10);
}

.logoCol {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.logoMark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 34px;
  background: var(--color-white);
  border-radius: var(--radius-full);
  color: var(--color-primary);
  font-size: var(--font-size-lg);
  font-weight: 800;
}

.tagline {
  font-size: var(--font-size-sm);
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.5;
}

.col {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.colHeading {
  font-size: var(--font-size-sm);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: rgba(255, 255, 255, 0.5);
}

.colLinks {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.link {
  font-size: var(--font-size-sm);
  color: rgba(255, 255, 255, 0.85);
}

.link:hover {
  color: var(--color-white);
  text-decoration: underline;
}

.bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.bottomInner {
  max-width: var(--page-width);
  margin: 0 auto;
  padding: var(--space-4) var(--page-padding);
  font-size: var(--font-size-sm);
  color: rgba(255, 255, 255, 0.5);
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/shared/CarouselSection/ src/components/shared/Footer/
git commit -m "feat: add CarouselSection wrapper and Footer components"
```

---

## Task 9: GreenBasketPage Template

**Files:**
- Create: `src/app/GreenBasketPage.tsx`
- Create: `src/app/GreenBasketPage.module.css`

- [ ] **Step 1: Create `src/app/GreenBasketPage.tsx`**

```tsx
import { useState } from 'react';
import { MegaMenuProps, CarouselProps, ModalProps } from '../types';
import { navCategories } from '../data/navigation';
import { fruits, vegetables, bakery } from '../data/products';
import { Header } from '../components/shared/Header/Header';
import { PromoBanner } from '../components/shared/PromoBanner/PromoBanner';
import { CarouselSection } from '../components/shared/CarouselSection/CarouselSection';
import { Footer } from '../components/shared/Footer/Footer';
import styles from './GreenBasketPage.module.css';

interface GreenBasketPageProps {
  MegaMenu: React.ComponentType<MegaMenuProps>;
  Carousel: React.ComponentType<CarouselProps>;
  Modal: React.ComponentType<ModalProps>;
}

export function GreenBasketPage({ MegaMenu, Carousel, Modal }: GreenBasketPageProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'signin' | 'signup'>('signin');

  function handleSignInClick() {
    setModalTab('signin');
    setModalOpen(true);
  }

  const megaMenuProps: MegaMenuProps = {
    items: navCategories,
    activeCategory,
    onCategoryChange: setActiveCategory,
  };

  return (
    <div className={styles.page}>
      <Header
        MegaMenu={MegaMenu}
        megaMenuProps={megaMenuProps}
        onSignInClick={handleSignInClick}
      />

      <main>
        <PromoBanner />

        <CarouselSection
          title="Fresh Fruits"
          Carousel={Carousel}
          carouselProps={{ products: fruits, title: 'Fresh Fruits' }}
        />
        <CarouselSection
          title="Fresh Vegetables"
          Carousel={Carousel}
          carouselProps={{ products: vegetables, title: 'Fresh Vegetables' }}
        />
        <CarouselSection
          title="Bakery"
          Carousel={Carousel}
          carouselProps={{ products: bakery, title: 'Bakery' }}
        />
      </main>

      <Footer />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialTab={modalTab}
      />
    </div>
  );
}
```

- [ ] **Step 2: Create `src/app/GreenBasketPage.module.css`**

```css
.page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.page main {
  flex: 1;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/
git commit -m "feat: add shared GreenBasketPage template"
```

---

## Task 10: EmblaCarousel (v1)

**Files:**
- Create: `src/components/carousel/EmblaCarousel.tsx`
- Create: `src/components/carousel/EmblaCarousel.module.css`

- [ ] **Step 1: Create `src/components/carousel/EmblaCarousel.tsx`**

```tsx
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import { CarouselProps } from '../../types';
import { ProductCard } from '../shared/ProductCard/ProductCard';
import styles from './EmblaCarousel.module.css';

export function EmblaCarousel({ products }: CarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    containScroll: 'trimSnaps',
  });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={`${styles.arrow} ${styles.arrowPrev}`}
        onClick={scrollPrev}
        aria-label="Scroll left"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <div className={styles.viewport} ref={emblaRef}>
        <div className={styles.container}>
          {products.map((product) => (
            <div key={product.id} className={styles.slide}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        className={`${styles.arrow} ${styles.arrowNext}`}
        onClick={scrollNext}
        aria-label="Scroll right"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/carousel/EmblaCarousel.module.css`**

```css
.root {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.viewport {
  overflow: hidden;
  flex: 1;
}

.container {
  display: flex;
  gap: var(--space-4);
  touch-action: pan-y pinch-zoom;
}

.slide {
  flex: 0 0 auto;
}

.arrow {
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1.5px solid var(--color-gray-300);
  background: var(--color-white);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-gray-800);
  transition: border-color 0.15s, color 0.15s;
  box-shadow: var(--shadow-card);
}

.arrow:hover {
  border-color: var(--color-primary);
  color: var(--color-primary);
}

.arrow:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/carousel/EmblaCarousel.tsx src/components/carousel/EmblaCarousel.module.css
git commit -m "feat: add EmblaCarousel (v1)"
```

---

## Task 11: SwiperCarousel (v2)

**Files:**
- Create: `src/components/carousel/SwiperCarousel.tsx`
- Create: `src/components/carousel/SwiperCarousel.module.css`

- [ ] **Step 1: Create `src/components/carousel/SwiperCarousel.tsx`**

```tsx
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { CarouselProps } from '../../types';
import { ProductCard } from '../shared/ProductCard/ProductCard';
import styles from './SwiperCarousel.module.css';

export function SwiperCarousel({ products }: CarouselProps) {
  return (
    <div className={styles.root}>
      <Swiper
        modules={[Navigation]}
        navigation
        slidesPerView="auto"
        spaceBetween={16}
        grabCursor
        className={styles.swiper}
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className={styles.slide}>
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/carousel/SwiperCarousel.module.css`**

```css
.root {
  position: relative;
}

.swiper {
  width: 100%;
  overflow: visible;
}

.slide {
  width: auto !important;
}

/* Override Swiper navigation button styles to match Green Basket design */
.root :global(.swiper-button-prev),
.root :global(.swiper-button-next) {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1.5px solid var(--color-gray-300);
  background: var(--color-white);
  box-shadow: var(--shadow-card);
  top: 50%;
}

.root :global(.swiper-button-prev::after),
.root :global(.swiper-button-next::after) {
  font-size: 14px;
  color: var(--color-gray-800);
  font-weight: 700;
}

.root :global(.swiper-button-prev:hover),
.root :global(.swiper-button-next:hover) {
  border-color: var(--color-primary);
}

.root :global(.swiper-button-prev:hover::after),
.root :global(.swiper-button-next:hover::after) {
  color: var(--color-primary);
}

.root :global(.swiper-button-disabled) {
  opacity: 0.3;
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/carousel/SwiperCarousel.tsx src/components/carousel/SwiperCarousel.module.css
git commit -m "feat: add SwiperCarousel (v2)"
```

---

## Task 12: PopoverMegaMenu — v1 (Popover API + CSS Anchor Positioning)

**Files:**
- Create: `src/components/megamenu/PopoverMegaMenu.tsx`
- Create: `src/components/megamenu/PopoverMegaMenu.module.css`

**Requires:** Chrome 125+, Firefox 131+, Safari 18.2+ for Popover API and CSS Anchor Positioning.

- [ ] **Step 1: Create `src/components/megamenu/PopoverMegaMenu.tsx`**

```tsx
import { MegaMenuProps } from '../../types';
import styles from './PopoverMegaMenu.module.css';

// Extend HTMLElement typings for popover attributes not yet in all TS versions
declare module 'react' {
  interface HTMLAttributes<T> {
    popover?: 'auto' | 'manual';
    popovertarget?: string;
    popovertargetaction?: 'show' | 'hide' | 'toggle';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    [key: string]: any;
  }
}

export function PopoverMegaMenu({ items }: MegaMenuProps) {
  return (
    <div className={styles.menuBar}>
      {items.map((category) => {
        const popoverId = `mega-menu-${category.id}`;
        const anchorName = `--anchor-${category.id}`;

        return (
          <div
            key={category.id}
            className={styles.navItem}
            style={{ anchorName } as React.CSSProperties}
          >
            <button
              type="button"
              className={styles.trigger}
              popovertarget={popoverId}
              popovertargetaction="toggle"
            >
              {category.label}
              <svg className={styles.chevron} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <div
              id={popoverId}
              popover="auto"
              className={styles.panel}
              style={{ positionAnchor: anchorName } as React.CSSProperties}
            >
              <div className={styles.panelInner}>
                <div className={styles.columns}>
                  {category.columns.map((col) => (
                    <div key={col.heading} className={styles.column}>
                      <p className={styles.columnHeading}>{col.heading}</p>
                      <div className={styles.separator} />
                      <ul className={styles.linkList}>
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <a href={link.href} className={styles.link}>{link.label}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className={styles.promo}>
                  <p className={styles.promoBadge}>MEMBER DEAL</p>
                  <p className={styles.promoHeadline}>{category.promo.headline}</p>
                  <p className={styles.promoBody}>{category.promo.body}</p>
                  <a href="#" className={styles.promoCta}>{category.promo.ctaLabel}</a>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/megamenu/PopoverMegaMenu.module.css`**

```css
.menuBar {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.navItem {
  position: relative;
}

.trigger {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: 0 var(--space-3);
  height: var(--header-nav-height);
  color: var(--color-white);
  font-size: var(--font-size-base);
  font-weight: 600;
  white-space: nowrap;
}

.trigger:hover,
.trigger:focus-visible {
  background: rgba(255, 255, 255, 0.1);
  outline: none;
}

.trigger:focus-visible {
  outline: 2px solid var(--color-white);
  outline-offset: -2px;
}

.chevron {
  transition: transform 0.15s;
}

/* When the popover is open, rotate the chevron */
:popover-open ~ * .chevron,
.trigger[aria-expanded='true'] .chevron {
  transform: rotate(180deg);
}

/* ── Popover panel ── */

.panel {
  /* Reset browser popover defaults */
  border: none;
  padding: 0;
  margin: 0;
  background: transparent;

  /* Position using CSS Anchor Positioning */
  position: fixed;
  position-anchor: var(--position-anchor, --anchor-shop);
  top: anchor(bottom);
  left: 0;
  right: 0;
  width: 100vw;
  max-width: var(--page-width);
  margin-inline: auto;

  /* Appearance */
  background: var(--color-white);
  box-shadow: var(--shadow-menu);
  border-top: 3px solid var(--color-primary);

  /* Hidden by default — browser handles show/hide */
  opacity: 0;
  transition: opacity 0.15s, display 0.15s allow-discrete;
}

.panel:popover-open {
  opacity: 1;
}

@starting-style {
  .panel:popover-open {
    opacity: 0;
  }
}

.panelInner {
  display: flex;
  gap: var(--space-10);
  padding: var(--space-8) var(--page-padding);
  align-items: flex-start;
}

.columns {
  display: flex;
  flex: 1;
  gap: var(--space-8);
  align-items: flex-start;
}

.column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.columnHeading {
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: var(--color-primary);
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.separator {
  height: 1px;
  background: var(--color-primary-subtle);
  margin-bottom: var(--space-1);
}

.linkList {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.link {
  font-size: var(--font-size-base);
  color: var(--color-gray-800);
  line-height: 1.4;
}

.link:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

/* ── Promo panel ── */

.promo {
  width: 272px;
  flex-shrink: 0;
  background: var(--color-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.promoBadge {
  display: inline-block;
  font-size: var(--font-size-2xs);
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--color-white);
  background: rgba(255, 255, 255, 0.2);
  padding: 3px var(--space-2);
  border-radius: var(--radius-full);
  width: fit-content;
}

.promoHeadline {
  font-size: var(--font-size-md);
  font-weight: 700;
  color: var(--color-white);
  line-height: 1.3;
}

.promoBody {
  font-size: var(--font-size-sm);
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.5;
}

.promoCta {
  display: inline-flex;
  align-items: center;
  background: var(--color-white);
  color: var(--color-primary);
  font-size: var(--font-size-sm);
  font-weight: 700;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  width: fit-content;
  margin-top: auto;
}

.promoCta:hover {
  text-decoration: none;
  background: var(--color-gray-50);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/megamenu/PopoverMegaMenu.tsx src/components/megamenu/PopoverMegaMenu.module.css
git commit -m "feat: add PopoverMegaMenu using Popover API and CSS Anchor Positioning (v1)"
```

---

## Task 13: CustomMegaMenu — v2 (Custom JS)

**Files:**
- Create: `src/components/megamenu/CustomMegaMenu.tsx`
- Create: `src/components/megamenu/CustomMegaMenu.module.css`

- [ ] **Step 1: Create `src/components/megamenu/CustomMegaMenu.tsx`**

```tsx
import { useRef, useEffect } from 'react';
import { MegaMenuProps } from '../../types';
import styles from './CustomMegaMenu.module.css';

export function CustomMegaMenu({ items, activeCategory, onCategoryChange }: MegaMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onCategoryChange(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onCategoryChange(null);
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onCategoryChange]);

  const activeItem = items.find((item) => item.id === activeCategory);

  return (
    <div ref={menuRef} className={styles.menuBar}>
      {items.map((category) => {
        const isOpen = activeCategory === category.id;
        return (
          <div
            key={category.id}
            className={styles.navItem}
            onMouseEnter={() => onCategoryChange(category.id)}
            onMouseLeave={() => onCategoryChange(null)}
          >
            <button
              type="button"
              className={`${styles.trigger} ${isOpen ? styles.triggerOpen : ''}`}
              aria-expanded={isOpen}
              aria-controls={`custom-menu-${category.id}`}
              onClick={() => onCategoryChange(isOpen ? null : category.id)}
            >
              {category.label}
              <svg
                className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </div>
        );
      })}

      {/* Single shared panel — positioned absolutely below the nav bar */}
      {activeItem && (
        <div
          id={`custom-menu-${activeItem.id}`}
          role="region"
          aria-label={`${activeItem.label} menu`}
          className={styles.panel}
          onMouseEnter={() => onCategoryChange(activeItem.id)}
          onMouseLeave={() => onCategoryChange(null)}
        >
          <div className={styles.panelInner}>
            <div className={styles.columns}>
              {activeItem.columns.map((col) => (
                <div key={col.heading} className={styles.column}>
                  <p className={styles.columnHeading}>{col.heading}</p>
                  <div className={styles.separator} />
                  <ul className={styles.linkList}>
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <a href={link.href} className={styles.link}>{link.label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className={styles.promo}>
              <p className={styles.promoBadge}>MEMBER DEAL</p>
              <p className={styles.promoHeadline}>{activeItem.promo.headline}</p>
              <p className={styles.promoBody}>{activeItem.promo.body}</p>
              <a href="#" className={styles.promoCta}>{activeItem.promo.ctaLabel}</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Create `src/components/megamenu/CustomMegaMenu.module.css`**

```css
.menuBar {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.navItem {
  position: relative;
}

.trigger {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: 0 var(--space-3);
  height: var(--header-nav-height);
  color: var(--color-white);
  font-size: var(--font-size-base);
  font-weight: 600;
  white-space: nowrap;
}

.trigger:hover,
.triggerOpen {
  background: rgba(255, 255, 255, 0.1);
}

.chevron {
  transition: transform 0.15s;
}

.chevronOpen {
  transform: rotate(180deg);
}

.panel {
  position: fixed;
  top: calc(var(--header-top-height) + var(--header-nav-height));
  left: 0;
  right: 0;
  width: 100%;
  max-width: var(--page-width);
  margin-inline: auto;
  background: var(--color-white);
  box-shadow: var(--shadow-menu);
  border-top: 3px solid var(--color-primary);
  z-index: 200;
}

.panelInner {
  display: flex;
  gap: var(--space-10);
  padding: var(--space-8) var(--page-padding);
  align-items: flex-start;
}

.columns {
  display: flex;
  flex: 1;
  gap: var(--space-8);
  align-items: flex-start;
}

.column {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.columnHeading {
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: var(--color-primary);
  letter-spacing: 1.5px;
  text-transform: uppercase;
}

.separator {
  height: 1px;
  background: var(--color-primary-subtle);
  margin-bottom: var(--space-1);
}

.linkList {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.link {
  font-size: var(--font-size-base);
  color: var(--color-gray-800);
}

.link:hover {
  color: var(--color-primary);
  text-decoration: underline;
}

.promo {
  width: 272px;
  flex-shrink: 0;
  background: var(--color-primary);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.promoBadge {
  display: inline-block;
  font-size: var(--font-size-2xs);
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--color-white);
  background: rgba(255, 255, 255, 0.2);
  padding: 3px var(--space-2);
  border-radius: var(--radius-full);
  width: fit-content;
}

.promoHeadline {
  font-size: var(--font-size-md);
  font-weight: 700;
  color: var(--color-white);
  line-height: 1.3;
}

.promoBody {
  font-size: var(--font-size-sm);
  color: rgba(255, 255, 255, 0.75);
  line-height: 1.5;
}

.promoCta {
  display: inline-flex;
  align-items: center;
  background: var(--color-white);
  color: var(--color-primary);
  font-size: var(--font-size-sm);
  font-weight: 700;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  width: fit-content;
  margin-top: auto;
}

.promoCta:hover {
  text-decoration: none;
  background: var(--color-gray-50);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/megamenu/CustomMegaMenu.tsx src/components/megamenu/CustomMegaMenu.module.css
git commit -m "feat: add CustomMegaMenu using JS event handlers and absolute positioning (v2)"
```

---

## Task 14: DialogModal — v1 (Native `<dialog>`)

**Files:**
- Create: `src/components/modal/DialogModal.tsx`
- Create: `src/components/modal/DialogModal.module.css`

- [ ] **Step 1: Create `src/components/modal/DialogModal.tsx`**

```tsx
import { useEffect, useRef, useState } from 'react';
import { ModalProps } from '../../types';
import styles from './DialogModal.module.css';

export function DialogModal({ isOpen, onClose, initialTab }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<'signin' | 'signup'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  // Close when clicking the backdrop (the <dialog> element itself)
  function handleDialogClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onClose={onClose}
      onClick={handleDialogClick}
      aria-labelledby="modal-title"
    >
      <div className={styles.panel}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close dialog"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Branding */}
        <div className={styles.branding}>
          <span className={styles.logoMark}>GB</span>
          <h2 id="modal-title" className={styles.title}>
            {tab === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className={styles.subtitle}>
            {tab === 'signin' ? 'Sign in to your Green Basket account' : 'Join Green Basket today'}
          </p>
        </div>

        {/* Tab strip */}
        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            className={`${styles.tab} ${tab === 'signin' ? styles.tabActive : ''}`}
            onClick={() => setTab('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`}
            onClick={() => setTab('signup')}
          >
            Sign Up
          </button>
        </div>

        {tab === 'signin' ? <SignInForm /> : <SignUpForm />}
      </div>
    </dialog>
  );
}

function SignInForm() {
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <div className={styles.field}>
        <label htmlFor="signin-email" className={styles.label}>Email address</label>
        <input id="signin-email" type="email" className={styles.input} autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="signin-password" className={styles.label}>Password</label>
        <input id="signin-password" type="password" className={styles.input} autoComplete="current-password" required />
      </div>
      <button type="submit" className={styles.submitBtn}>Sign In</button>
    </form>
  );
}

function SignUpForm() {
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor="signup-first" className={styles.label}>First name</label>
          <input id="signup-first" type="text" className={styles.input} autoComplete="given-name" required />
        </div>
        <div className={styles.field}>
          <label htmlFor="signup-last" className={styles.label}>Last name</label>
          <input id="signup-last" type="text" className={styles.input} autoComplete="family-name" required />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor="signup-email" className={styles.label}>Email address</label>
        <input id="signup-email" type="email" className={styles.input} autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="signup-password" className={styles.label}>Password</label>
        <input id="signup-password" type="password" className={styles.input} autoComplete="new-password" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="signup-confirm" className={styles.label}>Confirm password</label>
        <input id="signup-confirm" type="password" className={styles.input} autoComplete="new-password" required />
      </div>
      <button type="submit" className={styles.submitBtn}>Create Account</button>
    </form>
  );
}
```

- [ ] **Step 2: Create `src/components/modal/DialogModal.module.css`**

```css
.dialog {
  border: none;
  border-radius: var(--radius-lg);
  padding: 0;
  width: 480px;
  max-width: calc(100vw - var(--space-8));
  box-shadow: var(--shadow-modal);
}

.dialog::backdrop {
  background: rgba(0, 0, 0, 0.5);
}

.panel {
  position: relative;
  padding: var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.closeBtn {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--color-gray-600);
}

.closeBtn:hover {
  background: var(--color-gray-100);
}

.branding {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
}

.logoMark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 34px;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  color: var(--color-white);
  font-size: var(--font-size-lg);
  font-weight: 800;
}

.title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-gray-900);
}

.subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-gray-600);
}

.tabs {
  display: flex;
  background: var(--color-gray-100);
  border-radius: var(--radius-full);
  padding: 3px;
  gap: 3px;
}

.tab {
  flex: 1;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-gray-600);
  transition: background 0.15s, color 0.15s;
}

.tabActive {
  background: var(--color-primary);
  color: var(--color-white);
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.fieldRow {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.label {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-gray-800);
}

.input {
  height: 44px;
  border: 1.5px solid var(--color-gray-300);
  border-radius: var(--radius-md);
  padding: 0 var(--space-3);
  font-family: inherit;
  font-size: var(--font-size-base);
  color: var(--color-gray-900);
  transition: border-color 0.15s;
}

.input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.submitBtn {
  height: 48px;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-base);
  font-weight: 700;
  border-radius: var(--radius-full);
  margin-top: var(--space-1);
  transition: background 0.15s;
}

.submitBtn:hover {
  background: var(--color-primary-dark);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/modal/DialogModal.tsx src/components/modal/DialogModal.module.css
git commit -m "feat: add DialogModal using native <dialog> element (v1)"
```

---

## Task 15: CustomModal — v2 (Div + ARIA + Manual Focus Trap)

**Files:**
- Create: `src/components/modal/CustomModal.tsx`
- Create: `src/components/modal/CustomModal.module.css`

- [ ] **Step 1: Create `src/components/modal/CustomModal.tsx`**

```tsx
import { useEffect, useRef, useState } from 'react';
import { ModalProps } from '../../types';
import styles from './CustomModal.module.css';

// All focusable element selectors for the manual focus trap
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

export function CustomModal({ isOpen, onClose, initialTab }: ModalProps) {
  const [tab, setTab] = useState<'signin' | 'signup'>(initialTab);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstFocusableRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  // Focus the panel when opening; restore focus to trigger when closing
  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement;

    const focusables = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    firstFocusableRef.current = focusables?.[0] ?? null;
    firstFocusableRef.current?.focus();

    return () => {
      previouslyFocused?.focus();
    };
  }, [isOpen]);

  // Manual focus trap
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (!focusables || focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose} aria-hidden="true">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-modal-title"
        className={styles.panel}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close dialog"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>

        <div className={styles.branding}>
          <span className={styles.logoMark}>GB</span>
          <h2 id="custom-modal-title" className={styles.title}>
            {tab === 'signin' ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className={styles.subtitle}>
            {tab === 'signin' ? 'Sign in to your Green Basket account' : 'Join Green Basket today'}
          </p>
        </div>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            className={`${styles.tab} ${tab === 'signin' ? styles.tabActive : ''}`}
            onClick={() => setTab('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            className={`${styles.tab} ${tab === 'signup' ? styles.tabActive : ''}`}
            onClick={() => setTab('signup')}
          >
            Sign Up
          </button>
        </div>

        {tab === 'signin' ? <SignInForm /> : <SignUpForm />}
      </div>
    </div>
  );
}

function SignInForm() {
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <div className={styles.field}>
        <label htmlFor="custom-signin-email" className={styles.label}>Email address</label>
        <input id="custom-signin-email" type="email" className={styles.input} autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="custom-signin-password" className={styles.label}>Password</label>
        <input id="custom-signin-password" type="password" className={styles.input} autoComplete="current-password" required />
      </div>
      <button type="submit" className={styles.submitBtn}>Sign In</button>
    </form>
  );
}

function SignUpForm() {
  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label htmlFor="custom-signup-first" className={styles.label}>First name</label>
          <input id="custom-signup-first" type="text" className={styles.input} autoComplete="given-name" required />
        </div>
        <div className={styles.field}>
          <label htmlFor="custom-signup-last" className={styles.label}>Last name</label>
          <input id="custom-signup-last" type="text" className={styles.input} autoComplete="family-name" required />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor="custom-signup-email" className={styles.label}>Email address</label>
        <input id="custom-signup-email" type="email" className={styles.input} autoComplete="email" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="custom-signup-password" className={styles.label}>Password</label>
        <input id="custom-signup-password" type="password" className={styles.input} autoComplete="new-password" required />
      </div>
      <div className={styles.field}>
        <label htmlFor="custom-signup-confirm" className={styles.label}>Confirm password</label>
        <input id="custom-signup-confirm" type="password" className={styles.input} autoComplete="new-password" required />
      </div>
      <button type="submit" className={styles.submitBtn}>Create Account</button>
    </form>
  );
}
```

- [ ] **Step 2: Create `src/components/modal/CustomModal.module.css`**

```css
/* Identical visual appearance to DialogModal — different HTML structure */

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 500;
}

.panel {
  position: relative;
  background: var(--color-white);
  border-radius: var(--radius-lg);
  padding: var(--space-8);
  width: 480px;
  max-width: calc(100vw - var(--space-8));
  box-shadow: var(--shadow-modal);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.closeBtn {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--color-gray-600);
}

.closeBtn:hover {
  background: var(--color-gray-100);
}

.branding {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  text-align: center;
}

.logoMark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 34px;
  background: var(--color-primary);
  border-radius: var(--radius-full);
  color: var(--color-white);
  font-size: var(--font-size-lg);
  font-weight: 800;
}

.title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-gray-900);
}

.subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-gray-600);
}

.tabs {
  display: flex;
  background: var(--color-gray-100);
  border-radius: var(--radius-full);
  padding: 3px;
  gap: 3px;
}

.tab {
  flex: 1;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-gray-600);
  transition: background 0.15s, color 0.15s;
}

.tabActive {
  background: var(--color-primary);
  color: var(--color-white);
}

.form {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.fieldRow {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-3);
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.label {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-gray-800);
}

.input {
  height: 44px;
  border: 1.5px solid var(--color-gray-300);
  border-radius: var(--radius-md);
  padding: 0 var(--space-3);
  font-family: inherit;
  font-size: var(--font-size-base);
  color: var(--color-gray-900);
  transition: border-color 0.15s;
}

.input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.submitBtn {
  height: 48px;
  background: var(--color-primary);
  color: var(--color-white);
  font-size: var(--font-size-base);
  font-weight: 700;
  border-radius: var(--radius-full);
  margin-top: var(--space-1);
  transition: background 0.15s;
}

.submitBtn:hover {
  background: var(--color-primary-dark);
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/modal/CustomModal.tsx src/components/modal/CustomModal.module.css
git commit -m "feat: add CustomModal using div + ARIA + manual focus trap (v2)"
```

---

## Task 16: Entry Points & Final Wiring

**Files:**
- Create: `src/entries/main-v1.tsx`
- Create: `src/entries/main-v2.tsx`

- [ ] **Step 1: Create `src/entries/main-v1.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/global.css';
import { GreenBasketPage } from '../app/GreenBasketPage';
import { EmblaCarousel } from '../components/carousel/EmblaCarousel';
import { PopoverMegaMenu } from '../components/megamenu/PopoverMegaMenu';
import { DialogModal } from '../components/modal/DialogModal';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <GreenBasketPage
      MegaMenu={PopoverMegaMenu}
      Carousel={EmblaCarousel}
      Modal={DialogModal}
    />
  </StrictMode>
);
```

- [ ] **Step 2: Create `src/entries/main-v2.tsx`**

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/global.css';
import { GreenBasketPage } from '../app/GreenBasketPage';
import { SwiperCarousel } from '../components/carousel/SwiperCarousel';
import { CustomMegaMenu } from '../components/megamenu/CustomMegaMenu';
import { CustomModal } from '../components/modal/CustomModal';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');

createRoot(root).render(
  <StrictMode>
    <GreenBasketPage
      MegaMenu={CustomMegaMenu}
      Carousel={SwiperCarousel}
      Modal={CustomModal}
    />
  </StrictMode>
);
```

- [ ] **Step 3: Run the dev server and verify both pages load**

```bash
npm run dev
```

Open `http://localhost:5173/index-v1.html` — verify:
- Green header renders with GB logo, search, in-store, cart
- Dark green nav bar renders with 5 nav items
- Hovering a nav item opens the Popover mega menu with 4 columns + promo
- 3 promo banners display
- 3 carousels with Embla prev/next arrows display product cards
- Footer renders
- Clicking "Sign up or sign in" opens native `<dialog>` modal with Sign In / Sign Up tabs

Open `http://localhost:5173/index-v2.html` — verify identical visual appearance with:
- Mouseenter opens the custom JS mega menu
- Swiper prev/next arrows on carousels
- Div-based modal opens with same visual design

- [ ] **Step 4: Type-check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add src/entries/
git commit -m "feat: wire entry points — v1 (Popover/Embla/dialog) and v2 (custom JS/Swiper/div modal) complete"
```

- [ ] **Step 6: Build for production**

```bash
npm run build
```

Expected: `dist/` directory created with `v1.html` and `v2.html` entries and their respective JS chunks.
