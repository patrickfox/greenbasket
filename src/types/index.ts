// ─── Product ────────────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  pricePerUnit: string;
  imageSrc: string;
  badge?: string;
  location?: string;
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

export interface SkipLinkProps {
  /** id of the element the link jumps to, usually the main landmark. */
  targetId: string;
}
