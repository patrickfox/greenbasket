import { useState } from 'react';
import { useMode } from '../mode/ModeProvider';
import type { Mode } from '../mode/resolveMode';
import styles from './ShellBar.module.css';

const OPTIONS: { value: Mode; label: string }[] = [
  { value: 'accessible', label: 'Accessible' },
  { value: 'inaccessible', label: 'Inaccessible' },
];

const ANNOUNCEMENTS: Record<Mode, string> = {
  accessible: 'Now showing the accessible version.',
  inaccessible: 'Now showing the inaccessible version.',
};

/**
 * Demo controls that sit outside the store. This is part of the shell: it is
 * never swapped by the mode and must stay accessible in both modes, so people
 * using assistive technology can always switch back.
 */
export function ShellBar() {
  const { mode, setMode } = useMode();
  const [announcement, setAnnouncement] = useState('');

  function choose(next: Mode) {
    setMode(next);
    setAnnouncement(ANNOUNCEMENTS[next]);
  }

  return (
    <section className={styles.bar} aria-label="Demo controls" data-mode={mode}>
      <div className={styles.inner}>
        <p className={styles.title}>
          Green Basket <span className={styles.subtitle}>accessibility demo</span>
        </p>

        <fieldset className={styles.switch}>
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
                <span className={styles.optionLabel}>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {mode === 'inaccessible' && (
          <p className={styles.notice}>This version is intentionally inaccessible.</p>
        )}
      </div>
      <p role="status" className="visually-hidden">
        {announcement}
      </p>
    </section>
  );
}
