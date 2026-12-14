/**
 * The guide's topics per page, in page order with page-wide topics first.
 *
 * Interim registry for the panel and tour (#4). The content pipeline (#5)
 * replaces `summary` with the Markdown entries in src/content/guide/ and
 * checks the ids against them. Summaries here are drafts.
 */

export type TopicKind =
  /** Landmarks, headings, skip link, title: nothing single to highlight (Q3). */
  | 'page'
  /** A component on the page: highlighted and scrolled into view. */
  | 'component'
  /** Lives inside the sign-in dialog: the guide points at what opens it (Q1). */
  | 'dialog';

export interface Topic {
  id: string;
  title: string;
  /** Where it is, shown in the list: "Page-wide", "Header", "Fresh Fruits"... */
  location: string;
  wcag: string[];
  kind: TopicKind;
  summary: string;
  /** Finds the element to highlight. Absent for page-wide topics. */
  target?: () => Element | null;
  /** Lower-case name for "Move focus to the …". */
  focusName?: string;
}

/** The first rendered element marked with `data-guide-target="<name>"`. */
function byTarget(name: string): () => Element | null {
  return () => document.querySelector(`[data-guide-target="${name}"]`);
}

/**
 * The first product card in the first carousel. Product cards come from the
 * variant files (which carry no guide markers), so find the card as the
 * largest ancestor of the first "Add to cart" button that holds only one.
 */
function firstProductCard(): Element | null {
  const carousel = document.querySelector('[data-guide-target="carousel"]');
  const button = [...(carousel?.querySelectorAll('button') ?? [])].find((b) =>
    b.textContent?.includes('Add to cart'),
  );
  let card: Element | null | undefined = button;
  while (card?.parentElement && card.parentElement !== carousel) {
    const parentButtons = [...card.parentElement.querySelectorAll('button')].filter((b) =>
      b.textContent?.includes('Add to cart'),
    );
    if (parentButtons.length > 1) break;
    card = card.parentElement;
  }
  return card ?? null;
}

const HOME: Topic[] = [
  {
    id: 'landmarks',
    title: 'Landmarks',
    location: 'Page-wide',
    wcag: ['1.3.1', '2.4.1'],
    kind: 'page',
    summary: 'Header, navigation, main content and footer regions that let people jump straight to a part of the page.',
  },
  {
    id: 'headings',
    title: 'Headings',
    location: 'Page-wide',
    wcag: ['1.3.1', '2.4.6'],
    kind: 'page',
    summary: 'One h1 and a heading outline that matches how the page looks, so people can skim it by heading.',
  },
  {
    id: 'skip-link',
    title: 'Skip link',
    location: 'Page-wide',
    wcag: ['2.4.1'],
    kind: 'page',
    summary: 'The first thing Tab reaches: a link that jumps past the header to the main content.',
  },
  {
    id: 'page-title',
    title: 'Page title',
    location: 'Page-wide',
    wcag: ['2.4.2'],
    kind: 'page',
    summary: "The browser tab's title, which names the page and is the first thing a screen reader says after it loads.",
  },
  {
    id: 'mega-menu',
    title: 'Mega menu',
    location: 'Header',
    wcag: ['2.1.1', '1.4.13', '4.1.2'],
    kind: 'component',
    summary:
      'A navigation bar where each top-level category is a button that opens a large panel of grouped links.',
    target: byTarget('mega-menu'),
    focusName: 'mega menu',
  },
  {
    id: 'carousel',
    title: 'Carousel',
    location: 'Fresh Fruits',
    wcag: ['2.1.1', '2.2.2', '4.1.2'],
    kind: 'component',
    summary: 'A row of product cards you move through with Previous and Next buttons.',
    target: byTarget('carousel'),
    focusName: 'carousel',
  },
  {
    id: 'product-card',
    title: 'Product card',
    location: 'Fresh Fruits',
    wcag: ['1.1.1', '2.5.3', '4.1.2'],
    kind: 'component',
    summary: 'A product image, name, price and an "Add to cart" button that says which product it adds.',
    target: firstProductCard,
    focusName: 'product card',
  },
  {
    id: 'sign-in-dialog',
    title: 'Sign in dialog',
    location: 'Account button',
    wcag: ['2.4.3', '4.1.2'],
    kind: 'dialog',
    summary: 'A modal dialog with sign-in and sign-up forms. Focus moves into it, stays inside it, and returns when it closes.',
    target: byTarget('sign-in-dialog'),
    focusName: 'Account button',
  },
  {
    id: 'tabs',
    title: 'Tabs',
    location: 'Sign in dialog',
    wcag: ['2.1.1', '4.1.2'],
    kind: 'dialog',
    summary: 'The "Sign In" and "Sign Up" tabs inside the sign-in dialog.',
    target: byTarget('sign-in-dialog'),
    focusName: 'Account button',
  },
  {
    id: 'forms',
    title: 'Forms & validation',
    location: 'Sign in dialog',
    wcag: ['1.3.5', '3.3.1', '3.3.3'],
    kind: 'dialog',
    summary: 'Labelled fields and error messages that say what went wrong and how to fix it.',
    target: byTarget('sign-in-dialog'),
    focusName: 'Account button',
  },
];

const TOPICS_BY_PATH: Record<string, Topic[]> = { '/': HOME };

export function topicsFor(pathname: string): Topic[] {
  return TOPICS_BY_PATH[pathname] ?? [];
}
