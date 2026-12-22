import { Icon } from './Icon';
import { GUIDE_ID, useShell } from './ShellProvider';
import { VersionSwitch } from './VersionSwitch';
import bookOpenIcon from './icons/book-open.svg';
import styles from './Dock.module.css';

/**
 * Floating demo controls, fixed bottom-center on every page (Figma
 * Shell/Dock). Part of the shell: never swapped by the mode and accessible in
 * both modes, so people using assistive technology can always switch back.
 * On small screens it's hidden while the guide sheet is open; the sheet's top
 * bar holds the version switch instead (MS-1).
 */
export function Dock() {
  const { guideOpen, openGuide, closeGuide, guideButtonRef } = useShell();

  return (
    <section className={styles.dock} aria-label="Demo controls" data-guide-open={guideOpen || undefined}>
      <VersionSwitch showLegend className={styles.switch} />

      <div className={styles.divider} aria-hidden="true" />

      <button
        ref={guideButtonRef}
        type="button"
        className={styles.guideButton}
        aria-expanded={guideOpen}
        aria-controls={GUIDE_ID}
        onClick={guideOpen ? closeGuide : openGuide}
      >
        <Icon src={bookOpenIcon} size={18} className={styles.guideIcon} />
        Guide
      </button>
    </section>
  );
}
