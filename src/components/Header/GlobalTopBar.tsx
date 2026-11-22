import styles from './GlobalTopBar.module.css';

export function GlobalTopBar() {
  return (
    <div className={styles.topBar}>
      <div className={styles.inner}>
        {/* Logo */}
        {/* The text mark stands in for a logo image until there is a real one.
            role="img" makes "GB" presentational and gives the link its name. */}
        <a href="/" className={styles.logo}>
          <span className={styles.logoMark} role="img" aria-label="Green Basket home">
            GB
          </span>
        </a>

        {/* Search */}
        <div className={styles.searchWrap}>
          <label htmlFor="site-search" className={styles.srOnly}>
            Search products
          </label>
          <svg className={styles.searchIcon} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            id="site-search"
            type="search"
            placeholder="Search products..."
            className={styles.searchInput}
          />
        </div>

        {/* Right actions */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.inStoreBtn}
            aria-label="Store location: In-store at Downtown, change location"
          >
            <span className={styles.inStoreCircle} aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </span>
            <span className={styles.inStoreLabel}>In-store at Downtown</span>
          </button>
          <button type="button" className={styles.cartBtn} aria-label="Shopping cart">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
