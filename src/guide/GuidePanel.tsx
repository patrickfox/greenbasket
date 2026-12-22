import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useLocation } from 'react-router';
import { useMode } from '../mode/ModeProvider';
import { Icon } from '../shell/Icon';
import { GUIDE_ID, useShell } from '../shell/ShellProvider';
import { VersionSwitch } from '../shell/VersionSwitch';
import arrowLeftIcon from '../shell/icons/arrow-left.svg';
import chevronLeftIcon from '../shell/icons/chevron-left.svg';
import chevronRightIcon from '../shell/icons/chevron-right.svg';
import circleHelpIcon from '../shell/icons/circle-help.svg';
import focusIcon from '../shell/icons/focus.svg';
import xIcon from '../shell/icons/x.svg';
import { Highlight } from './Highlight';
import { scrollIntoGuideView } from './scrollIntoGuideView';
import { topicsFor } from './topics';
import type { Topic } from './topics';
import styles from './GuidePanel.module.css';

type SheetSize = 'peek' | 'half' | 'full';
const NEXT_SIZE: Record<SheetSize, SheetSize> = { half: 'full', full: 'peek', peek: 'half' };
const SIZE_NAMES: Record<SheetSize, string> = { peek: 'small', half: 'half height', full: 'full height' };

const PAGE_NAMES: Record<string, string> = { '/': 'Home page' };

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

function isRendered(el: Element) {
  return el.getClientRects().length > 0;
}

/**
 * The accessibility guide (Figma "Guide panel (aside)" and "Guide sheet
 * (aside)"). Non-modal in both layouts: from 960px it's a 400px panel on the
 * right that pushes the store narrower; below that it's a bottom sheet whose
 * dark top bar holds the version switch, since the dock is hidden while the
 * sheet is open. Part of the shell, so it's accessible in both modes.
 *
 * Two views: the page's topic list, and one topic's entry with tour controls.
 * The guide never opens, closes or scrolls a component's own content (Q4).
 */
export function GuidePanel() {
  const { guideOpen, closeGuide, announce } = useShell();
  const { mode } = useMode();
  const { pathname } = useLocation();
  const topics = topicsFor(pathname);
  const panelRef = useRef<HTMLElement>(null);
  const [sheetSize, setSheetSize] = useState<SheetSize>('half');
  /** The open entry, or null for the topic list. */
  const [current, setCurrent] = useState<number | null>(null);
  /** The last topic shown, marked aria-current in the list. */
  const [lastShown, setLastShown] = useState<number | null>(null);
  const [target, setTarget] = useState<Element | null>(null);
  const [hiddenHere, setHiddenHere] = useState(false);
  /** Where focus goes after the next render. */
  const pendingFocus = useRef<string | null>(null);

  const topic: Topic | null = current === null ? null : (topics[current] ?? null);

  const focusInPanel = useCallback((selector: string) => {
    // preventScroll: the panel resets its own scroll position per view.
    panelRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, []);

  // Each entry starts at its top, so its eyebrow and heading are in view.
  useEffect(() => {
    const body = panelRef.current?.querySelector('[data-guide-body]');
    if (body && current !== null) body.scrollTop = 0;
  }, [current]);

  // Opening moves focus to the panel heading; closing returns it to the
  // dock's Guide button (closeGuide does that).
  useEffect(() => {
    if (guideOpen) focusInPanel('h2');
  }, [guideOpen, focusInPanel]);

  useEffect(() => {
    if (pendingFocus.current) {
      focusInPanel(pendingFocus.current);
      pendingFocus.current = null;
    }
  });

  // The store is pushed narrower by the open panel (see global.css).
  useEffect(() => {
    const root = document.documentElement;
    if (guideOpen) root.dataset.guideOpen = '';
    else delete root.dataset.guideOpen;
    return () => {
      delete root.dataset.guideOpen;
    };
  }, [guideOpen]);

  // A new page has its own topics.
  useEffect(() => {
    setCurrent(null);
    setLastShown(null);
  }, [pathname]);

  // Find the topic's element. Runs again after a mode switch, because the
  // swapped-in implementation renders new elements.
  useEffect(() => {
    if (!guideOpen || !topic?.target) {
      setTarget(null);
      setHiddenHere(false);
      return;
    }
    const frame = requestAnimationFrame(() => {
      const el = topic.target?.() ?? null;
      const shown = !!el && isRendered(el);
      setTarget(shown ? el : null);
      setHiddenHere(!!el && !shown);
    });
    return () => cancelAnimationFrame(frame);
  }, [guideOpen, topic, mode]);

  function show(index: number, via: 'list' | 'tour' | 'start') {
    const next = topics[index];
    if (!next) return;
    setCurrent(index);
    setLastShown(index);
    const el = next.target?.();
    if (el && isRendered(el) && panelRef.current) scrollIntoGuideView(el, panelRef.current);
    if (via === 'list') {
      // Selecting a topic moves focus to its entry heading.
      pendingFocus.current = 'h2';
    } else {
      // Tour steps keep focus on the pressed button and announce the step.
      // "Start tour" is replaced by the entry view, so focus moves to Next.
      if (via === 'start') pendingFocus.current = '[data-tour="next"]';
      announce(`${next.title}, ${index + 1} of ${topics.length}`);
    }
  }

  function backToList() {
    setCurrent(null);
    pendingFocus.current = `[data-topic-index="${current ?? 0}"]`;
  }

  function moveFocusToTarget() {
    if (!target) return;
    const el = target.matches(FOCUSABLE) ? target : target.querySelector(FOCUSABLE);
    (el as HTMLElement | null)?.focus();
  }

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

  const total = topics.length;
  const closeButton = (
    <button type="button" className={styles.close} aria-label="Close guide" onClick={closeGuide}>
      <Icon src={xIcon} size={18} />
    </button>
  );

  return (
    <>
      {/* The keydown handler only catches Escape bubbling from the controls
          inside; the aside itself is not interactive. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <aside
        ref={panelRef}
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

        {topic === null ? (
          <>
            <header className={styles.header}>
              <div className={styles.topRow}>
                <p className={styles.eyebrow}>Accessibility guide</p>
                {closeButton}
              </div>
              <h2 tabIndex={-1} className={styles.title}>
                {PAGE_NAMES[pathname] ?? 'This page'}
              </h2>
              <p className={styles.summary}>
                {total} {total === 1 ? 'topic' : 'topics'} on this page
              </p>
            </header>

            <div className={styles.body}>
              <div className={styles.list}>
                <h3 className={styles.eyebrow} id="guide-on-this-page">
                  On this page
                </h3>
                <ol className={styles.topics} aria-labelledby="guide-on-this-page">
                  {topics.map((t, i) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        className={styles.topic}
                        data-topic-index={i}
                        aria-current={lastShown === i ? 'true' : undefined}
                        onClick={() => show(i, 'list')}
                      >
                        <span className={styles.number} aria-hidden="true">
                          {i + 1}
                        </span>
                        <span className={styles.topicText}>
                          <span className={styles.topicTitle}>{t.title}</span>
                          <span className={styles.topicMeta}>
                            {t.location} · {t.wcag.join(', ')}
                          </span>
                        </span>
                        <Icon src={chevronRightIcon} size={16} />
                      </button>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {total > 0 && (
              <div className={styles.tour}>
                <p className={styles.tourPosition}>
                  {total} {total === 1 ? 'topic' : 'topics'}
                </p>
                <button type="button" className={styles.primary} onClick={() => show(0, 'start')}>
                  Start tour
                  <Icon src={chevronRightIcon} size={16} />
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <div className={styles.entryNav}>
              <button type="button" className={styles.secondary} onClick={backToList}>
                <Icon src={arrowLeftIcon} size={16} />
                All topics
              </button>
              {closeButton}
            </div>

            <div className={styles.body} data-guide-body>
              <article className={styles.entry} aria-labelledby="guide-entry-title">
                <p className={styles.eyebrow}>
                  {current! + 1} of {total} · {topic.location}
                </p>
                <h2 id="guide-entry-title" tabIndex={-1} className={styles.entryTitle}>
                  {topic.title}
                </h2>
                <p className={styles.text}>{topic.summary}</p>
                {hiddenHere && <p className={styles.note}>Hidden at this screen size.</p>}
                {target && topic.focusName && (
                  <button type="button" className={styles.secondary} onClick={moveFocusToTarget}>
                    <Icon src={focusIcon} size={16} />
                    Move focus to the {topic.focusName}
                  </button>
                )}
                <section className={styles.section} aria-labelledby="guide-sr-notes">
                  <h3 id="guide-sr-notes" className={styles.sectionTitle}>
                    Screen reader notes
                  </h3>
                  <div className={styles.callout}>
                    <Icon src={circleHelpIcon} size={20} />
                    <div>
                      <p className={styles.calloutTitle}>Not yet tested</p>
                      <p className={styles.calloutBody}>
                        Screen reader notes are added after hands-on testing, with the screen reader, browser,
                        versions and date.
                      </p>
                    </div>
                  </div>
                </section>
              </article>
            </div>

            <div className={styles.tour}>
              {/* At either end the button is aria-disabled, not removed or
                  disabled, so focus isn't lost. */}
              <button
                type="button"
                className={styles.secondary}
                aria-disabled={current === 0 || undefined}
                onClick={() => current! > 0 && show(current! - 1, 'tour')}
              >
                <Icon src={chevronLeftIcon} size={16} />
                Previous
              </button>
              <p className={styles.tourPosition}>
                {current! + 1} of {total}
              </p>
              <button
                type="button"
                className={styles.primary}
                data-tour="next"
                aria-disabled={current === total - 1 || undefined}
                onClick={() => current! < total - 1 && show(current! + 1, 'tour')}
              >
                Next
                <Icon src={chevronRightIcon} size={16} />
              </button>
            </div>
          </>
        )}
      </aside>

      {guideOpen && target && topic && <Highlight target={target} label={topic.title} />}
    </>
  );
}
