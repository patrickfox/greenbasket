import { useId } from 'react';
import { useMode } from '../mode/ModeProvider';
import type { Mode } from '../mode/resolveMode';
import { Icon } from './Icon';
import { useShell } from './ShellProvider';
import triangleAlertIcon from './icons/triangle-alert.svg';
import styles from './VersionSwitch.module.css';

const OPTIONS: { value: Mode; label: string }[] = [
  { value: 'accessible', label: 'Accessible' },
  { value: 'inaccessible', label: 'Inaccessible' },
];

const ANNOUNCEMENTS: Record<Mode, string> = {
  accessible: 'Now showing the accessible version.',
  inaccessible: 'Now showing the inaccessible version.',
};

/**
 * The version switch (Figma Shell/Mode Switch): native radios in a fieldset.
 * Used in the dock and in the mobile guide sheet's top bar. The selected
 * Inaccessible option, in the warning color with its icon, is the
 * always-visible inaccessible-mode indicator (MS-5).
 *
 * `showLegend` hides the visible "Version" legend where it doesn't fit; the
 * fieldset's aria-label keeps the group named "Version" either way (Q9).
 */
export function VersionSwitch({ showLegend, className }: { showLegend: boolean; className?: string }) {
  const { mode, setMode } = useMode();
  const { announce } = useShell();
  // Each switch needs its own radio group name, or the dock's and the
  // sheet's radios would form one group.
  const name = useId();

  function choose(next: Mode) {
    setMode(next);
    announce(ANNOUNCEMENTS[next]);
  }

  return (
    <fieldset className={[styles.switch, className].filter(Boolean).join(' ')} aria-label="Version">
      {showLegend && <legend className={styles.legend}>Version</legend>}
      <div className={styles.options}>
        {OPTIONS.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={mode === option.value}
              onChange={() => choose(option.value)}
              className={styles.radio}
            />
            <span className={styles.segment} data-value={option.value}>
              {option.value === 'inaccessible' && (
                <Icon src={triangleAlertIcon} size={14} className={styles.warnIcon} />
              )}
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
