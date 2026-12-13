import { useState } from 'react';
import { useMode } from '../mode/ModeProvider';
import type { Mode } from '../mode/resolveMode';
import bookOpenIcon from './icons/book-open.svg';
import triangleAlertIcon from './icons/triangle-alert.svg';
import styles from './Dock.module.css';

const OPTIONS: { value: Mode; label: string }[] = [
  { value: 'accessible', label: 'Accessible' },
  { value: 'inaccessible', label: 'Inaccessible' },
];

const ANNOUNCEMENTS: Record<Mode, string> = {
  accessible: 'Now showing the accessible version.',
  inaccessible: 'Now showing the inaccessible version.',
};

/**
 * Floating demo controls, fixed bottom-center on every page (Figma
 * Shell/Dock). Part of the shell: never swapped by the mode and accessible in
 * both modes, so people using assistive technology can always switch back.
 *
 * The selected Inaccessible option, in the warning color with its icon, is the
 * always-visible inaccessible-mode indicator (MS-5).
 */
export function Dock() {
  const { mode, setMode } = useMode();
  const [announcement, setAnnouncement] = useState('');
  // The guide panel arrives with #4. Until then the button only tracks its
  // own state; aria-controls is added once there is a panel to point at.
  const [guideOpen, setGuideOpen] = useState(false);

  function choose(next: Mode) {
    setMode(next);
    setAnnouncement(ANNOUNCEMENTS[next]);
  }

  return (
    <section className={styles.dock} aria-label="Demo controls">
      {/* aria-label keeps the group named "Version" on compact screens,
          where the legend is not shown (Q9). */}
      <fieldset className={styles.switch} aria-label="Version">
        <legend className={styles.legend}>Version</legend>
        <div className={styles.options}>
          {OPTIONS.map((option) => (
            <label key={option.value} className={styles.option}>
              <input
                type="radio"
                name="greenbasket-mode"
                value={option.value}
                checked={mode === option.value}
                onChange={() => choose(option.value)}
                className={styles.radio}
              />
              <span className={styles.segment} data-value={option.value}>
                {option.value === 'inaccessible' && (
                  <img src={triangleAlertIcon} alt="" width={14} height={14} className={styles.warnIcon} />
                )}
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.divider} aria-hidden="true" />

      <button
        type="button"
        className={styles.guideButton}
        aria-expanded={guideOpen}
        onClick={() => setGuideOpen((open) => !open)}
      >
        <img src={bookOpenIcon} alt="" width={18} height={18} className={styles.guideIcon} />
        Guide
      </button>

      <p role="status" className="visually-hidden">
        {announcement}
      </p>
    </section>
  );
}
