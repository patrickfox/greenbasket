/**
 * Scrolls the page so `el` sits in the part of the viewport the guide leaves
 * visible: below the sticky store header and, on small screens, above the
 * guide sheet. Instant when the person prefers reduced motion.
 */
export function scrollIntoGuideView(el: Element, panel: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const header = document.querySelector('header');
  const top = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
  const panelRect = panel.getBoundingClientRect();
  // The desktop panel sits beside the store; only the mobile sheet covers it.
  const bottom = panelRect.left <= 0 ? panelRect.top : window.innerHeight;
  const band = bottom - top;
  const offset = rect.height < band ? (band - rect.height) / 2 : 16;
  const y = window.scrollY + rect.top - top - offset;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'instant' : 'smooth' });
}
