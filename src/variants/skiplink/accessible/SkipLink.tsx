import type { SkipLinkProps } from '../../../types';
import styles from './SkipLink.module.css';

/**
 * The first focusable element on the page. Hidden until it receives focus,
 * then jumps past the header to the main landmark. Landmarks already let
 * screen reader users skip the header (WCAG 2.4.1 accepts either), but a
 * skip link also serves sighted keyboard users, who have no landmark keys.
 */
// guide:start skip-link
export function SkipLink({ targetId }: SkipLinkProps) {
  return (
    <a href={`#${targetId}`} className={styles.skipLink}>
      Skip to main content
    </a>
  );
}
// guide:end
