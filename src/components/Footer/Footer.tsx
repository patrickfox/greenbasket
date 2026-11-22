import styles from './Footer.module.css';

const footerColumns = [
  {
    heading: 'Shop',
    links: ['Fresh Produce', 'Meat & Seafood', 'Bakery', 'Beverages', 'Weekly Deals'],
  },
  {
    heading: 'Account',
    links: ['Sign In', 'Create Account', 'Shopping Lists', 'Order History', 'Accessibility'],
  },
  {
    heading: 'Help',
    links: ['FAQs', 'Contact Us', 'Store Locations', 'Delivery Info', 'Returns'],
  },
  {
    heading: 'Company',
    links: ['About Us', 'Careers', 'Sustainability', 'Press', 'Privacy Policy'],
  },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.logoCol}>
          <span className={styles.logoMark}>GB</span>
          <p className={styles.tagline}>
            Fresh groceries delivered to your door or ready for curbside pickup.
          </p>
        </div>
        {footerColumns.map((col) => (
          <nav key={col.heading} aria-label={col.heading} className={styles.col}>
            <h3 className={styles.colHeading}>{col.heading}</h3>
            <ul className={styles.colLinks}>
              {col.links.map((link) => (
                <li key={link}>
                  <a href="#" className={styles.link}>{link}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className={styles.bottom}>
        <div className={styles.bottomInner}>
          <p>© 2026 Green Basket. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
