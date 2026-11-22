import styles from './PromoBanner.module.css';

const promos = [
  {
    id: 'p1',
    headline: 'Stock up on fresh essentials',
    ctaLabel: 'Shop now',
    bgColor: '#3d5e33',
    imageSrc: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&h=160&fit=crop',
  },
  {
    id: 'p2',
    headline: 'Weekly deals on organic produce',
    ctaLabel: 'Shop deals',
    bgColor: '#2e4a27',
    imageSrc: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=300&h=160&fit=crop',
  },
  {
    id: 'p3',
    headline: 'Summer grilling favorites',
    ctaLabel: 'Shop now',
    bgColor: '#4a5e33',
    imageSrc: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300&h=160&fit=crop',
  },
];

export function PromoBanner() {
  return (
    <section className={styles.banner} aria-label="Promotional offers">
      <div className={styles.inner}>
        {promos.map((promo) => (
          <div
            key={promo.id}
            className={styles.card}
            style={{ backgroundColor: promo.bgColor }}
          >
            <img src={promo.imageSrc} alt="" className={styles.image} aria-hidden="true" />
            <div className={styles.content}>
              <p className={styles.headline}>{promo.headline}</p>
              <a href="#" className={styles.cta} aria-label={`${promo.ctaLabel} — ${promo.headline}`}>
                {promo.ctaLabel}
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
