import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import { Icon } from '../shell/Icon';
import { GUIDE_ID, useShell } from '../shell/ShellProvider';
import { VersionSwitch } from '../shell/VersionSwitch';
import xIcon from '../shell/icons/x.svg';
import styles from './GuidePanel.module.css';

type SheetSize = 'peek' | 'half' | 'full';
const NEXT_SIZE: Record<SheetSize, SheetSize> = { half: 'full', full: 'peek', peek: 'half' };
const SIZE_NAMES: Record<SheetSize, string> = { peek: 'small', half: 'half height', full: 'full height' };

const PAGE_NAMES: Record<string, string> = { '/': 'Home page' };

/**
 * The accessibility guide (Figma "Guide panel (aside)" and "Guide sheet
 * (aside)"). Non-modal in both layouts: from 960px it's a 400px panel on the
 * right that pushes the store narrower; below that it's a bottom sheet whose
 * dark top bar holds the version switch, since the dock is hidden while the
 * sheet is open. Part of the shell, so it's accessible in both modes.
 */
export function GuidePanel() {
  const { guideOpen, closeGuide, announce } = useShell();
  const { pathname } = useLocation();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [sheetSize, setSheetSize] = useState<SheetSize>('half');

  // Opening moves focus to the panel heading; closing returns it to the
  // dock's Guide button (closeGuide does that).
  useEffect(() => {
    if (guideOpen) headingRef.current?.focus();
  }, [guideOpen]);

  // The store is pushed narrower by the open panel (see global.css).
  useEffect(() => {
    const root = document.documentElement;
    if (guideOpen) root.dataset.guideOpen = '';
    else delete root.dataset.guideOpen;
    return () => {
      delete root.dataset.guideOpen;
    };
  }, [guideOpen]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      event.preventDefault();
      closeGuide();
    }
  }

  function resize() {
    const next = NEXT_SIZE[sheetSize];
    setSheetSize(next);
    announce(`Guide ${SIZE_NAMES[next]}.`);
  }

  return (
    // The keydown handler only catches Escape bubbling from the controls
    // inside; the aside itself is not interactive.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <aside
      id={GUIDE_ID}
      className={styles.panel}
      aria-label="Accessibility guide"
      hidden={!guideOpen}
      data-size={sheetSize}
      onKeyDown={onKeyDown}
    >
      <div className={styles.sheetBar}>
        {/* A real button, so resizing never needs dragging (WCAG 2.5.7). */}
        <button type="button" className={styles.resize} aria-label="Resize guide" onClick={resize}>
          <span className={styles.grip} />
        </button>
        <div className={styles.sheetControls}>
          <VersionSwitch showLegend={false} />
          <button type="button" className={styles.sheetClose} aria-label="Close guide" onClick={closeGuide}>
            <Icon src={xIcon} size={18} />
          </button>
        </div>
      </div>

      <header className={styles.header}>
        <div className={styles.topRow}>
          <p className={styles.eyebrow}>Accessibility guide</p>
          <button type="button" className={styles.close} aria-label="Close guide" onClick={closeGuide}>
            <Icon src={xIcon} size={18} />
          </button>
        </div>
        <h2 ref={headingRef} tabIndex={-1} className={styles.title}>
          {PAGE_NAMES[pathname] ?? 'This page'}
        </h2>
      </header>

      <div className={styles.body}>{/* Topics, entries and the tour come in the next slice of #4. */}</div>
    </aside>
  );
}
