import { Link } from 'react-router';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Page not found</h1>
      <p>
        <Link to="/" className={styles.link}>
          Go to the Green Basket home page
        </Link>
      </p>
    </main>
  );
}
