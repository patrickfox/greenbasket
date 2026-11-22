import { Product } from '../../../types';
import styles from '../shared/ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCardV1({ product }: ProductCardProps) {
  return (
    <div className={styles.card}>
      {product.badge && (
        <span className={styles.badge}>{product.badge}</span>
      )}
      <button
        className={styles.addToListButton}
        type="button"
        aria-label={`Add ${product.name} to list`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>
          <line x1="12" y1="7" x2="12" y2="13"/>
          <line x1="9" y1="10" x2="15" y2="10"/>
        </svg>
      </button>
      <a href={`/products/${product.id}`} className={styles.productLink}>
        <div className={styles.imageWrap}>
          <img
            src={product.imageSrc}
            alt={product.name}
            className={styles.image}
            loading="lazy"
          />
        </div>
        <p className={styles.price}>
          <span className={styles.priceMain}>${product.price.toFixed(2)}</span>
          {' '}
          <span className={styles.priceUnit}>{product.unit}</span>
          {' '}
          <span className={styles.pricePerUnit}>({product.pricePerUnit})</span>
        </p>
        <p className={styles.name}>{product.name}</p>
      </a>
      <div className={styles.body}>
        {product.location && (
          <button
            type="button"
            className={styles.location}
            aria-label={`${product.location}, view store map for ${product.name}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            {product.location}
          </button>
        )}
      </div>
      <button
        className={styles.addButton}
        type="button"
        aria-label={`Add to cart, ${product.name}`}
      >
        Add to cart
      </button>
    </div>
  );
}
