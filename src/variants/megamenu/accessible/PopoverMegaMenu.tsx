import { useRef, useEffect } from 'react';
import { MegaMenuProps } from '../../../types';
import styles from './PopoverMegaMenu.module.css';

export function PopoverMegaMenu({ items }: MegaMenuProps) {
  const menuBarRef = useRef<HTMLDivElement>(null);

  // When clicking one trigger while another panel is already open, suppress
  // entry/exit transitions for the swap so panels just snap rather than crossfade.
  useEffect(() => {
    const menuBar = menuBarRef.current;
    if (!menuBar) return;

    // Set the flag if this event targets a trigger for a different panel than the open one.
    function markSwap(e: Event) {
      const target = (e.target as HTMLElement).closest<HTMLButtonElement>('button[popovertarget]');
      if (!target || !menuBar) return;
      const open = menuBar.querySelector<HTMLElement>('[popover]:popover-open');
      if (open && open.id !== target.getAttribute('popovertarget')) {
        menuBar.dataset.instant = 'true';
      }
    }

    // Clear the flag after the swap has rendered.
    function releaseSwap() {
      if (!menuBar || !('instant' in menuBar.dataset)) return;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        delete menuBar.dataset.instant;
      }));
    }

    // Mouse, touch and pen: check on pointerdown. Light dismiss closes the open
    // panel on pointerup, before click fires, so a click check finds nothing open.
    // Keyboard: Enter/Space fire click with no pointer events and no light
    // dismiss, so the open panel is still there to find.
    function handleClick(e: MouseEvent) {
      markSwap(e);
      releaseSwap();
    }
    menuBar.addEventListener('pointerdown', markSwap, true);
    // pointerup/pointercancel also clear the flag if the pointer is released off
    // the trigger and no click follows.
    document.addEventListener('pointerup', releaseSwap);
    document.addEventListener('pointercancel', releaseSwap);
    menuBar.addEventListener('click', handleClick);

    // Per-panel focus management:
    // 1. When a panel opens, watch for focus to enter it.
    // 2. Once focus is inside the panel, switch to a focusout listener.
    // 3. When focus leaves THAT panel, close it.
    const panels = Array.from(menuBar.querySelectorAll<HTMLElement>('[popover]'));
    const panelCleanups: Array<() => void> = [];

    panels.forEach((panel) => {
      let focusInHandler: (() => void) | null = null;
      let focusOutHandler: ((e: FocusEvent) => void) | null = null;

      function detachFocusListeners() {
        if (focusInHandler) {
          panel.removeEventListener('focusin', focusInHandler);
          focusInHandler = null;
        }
        if (focusOutHandler) {
          panel.removeEventListener('focusout', focusOutHandler);
          focusOutHandler = null;
        }
      }

      function handleToggle(e: Event) {
        const newState = (e as Event & { newState?: string }).newState;
        if (newState === 'open') {
          // Wait for focus to enter this panel before arming focusout-to-close.
          focusInHandler = () => {
            if (focusInHandler) {
              panel.removeEventListener('focusin', focusInHandler);
              focusInHandler = null;
            }
            focusOutHandler = (fe: FocusEvent) => {
              const next = fe.relatedTarget as Node | null;
              if (next && panel.contains(next)) return; // focus stayed within this panel
              if (typeof (panel as HTMLElement & { hidePopover?: () => void }).hidePopover === 'function') {
                (panel as HTMLElement & { hidePopover: () => void }).hidePopover();
              }
            };
            panel.addEventListener('focusout', focusOutHandler);
          };
          panel.addEventListener('focusin', focusInHandler);
        } else {
          detachFocusListeners();
        }
      }

      panel.addEventListener('toggle', handleToggle);
      panelCleanups.push(() => {
        panel.removeEventListener('toggle', handleToggle);
        detachFocusListeners();
      });
    });

    return () => {
      menuBar.removeEventListener('pointerdown', markSwap, true);
      document.removeEventListener('pointerup', releaseSwap);
      document.removeEventListener('pointercancel', releaseSwap);
      menuBar.removeEventListener('click', handleClick);
      panelCleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div ref={menuBarRef} className={styles.menuBar}>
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
