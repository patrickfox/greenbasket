import { useRef, useEffect } from 'react';
import { MegaMenuProps } from '../../../types';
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

      {/* Single shared panel — positioned fixed below the nav bar */}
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
