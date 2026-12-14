import { MegaMenuProps } from '../../types';
import styles from './NavBar.module.css';

interface NavBarProps {
  MegaMenu: React.ComponentType<MegaMenuProps>;
  megaMenuProps: MegaMenuProps;
  onSignInClick: () => void;
}

export function NavBar({ MegaMenu, megaMenuProps, onSignInClick }: NavBarProps) {
  return (
    <nav className={styles.navBar} aria-label="Main">
      <div className={styles.inner}>
        <div className={styles.navLeft} data-guide-target="mega-menu">
          <MegaMenu {...megaMenuProps} />
        </div>
        <div className={styles.navRight}>
          <button
            type="button"
            className={styles.navAction}
            onClick={onSignInClick}
            data-guide-target="sign-in-dialog"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span className={styles.navActionLabel}>Account</span>
          </button>
          <button type="button" className={`${styles.navAction} ${styles.navActionSecondary}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/>
              <rect x="9" y="3" width="6" height="4" rx="1"/>
              <path d="M9 12h6 M9 16h6"/>
            </svg>
            <span className={styles.navActionLabel}>Lists</span>
          </button>
          <button type="button" className={`${styles.navAction} ${styles.navActionSecondary}`}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <span className={styles.navActionLabel}>Help</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
