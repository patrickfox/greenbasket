import { MegaMenuProps } from '../../types';
import { GlobalTopBar } from './GlobalTopBar';
import { NavBar } from './NavBar';
import styles from './Header.module.css';

interface HeaderProps {
  MegaMenu: React.ComponentType<MegaMenuProps>;
  megaMenuProps: MegaMenuProps;
  onSignInClick: () => void;
}

export function Header({ MegaMenu, megaMenuProps, onSignInClick }: HeaderProps) {
  return (
    <header className={styles.header}>
      <GlobalTopBar />
      <NavBar
        MegaMenu={MegaMenu}
        megaMenuProps={megaMenuProps}
        onSignInClick={onSignInClick}
      />
    </header>
  );
}
