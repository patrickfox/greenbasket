import type { ComponentType } from 'react';
import { CarouselProps } from '../../types';
import styles from './CarouselSection.module.css';

interface CarouselSectionProps {
  title: string;
  Carousel: ComponentType<CarouselProps>;
  carouselProps: CarouselProps;
}

export function CarouselSection({ title, Carousel, carouselProps }: CarouselSectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <div className={styles.inner}>
          <h2 className={styles.title}>
            {title}
          </h2>
          <a href="#" className={styles.viewAll} aria-label={`View all ${title}`}>View all</a>
        </div>
      </div>
      <div className={styles.carouselWrap} data-guide-target="carousel">
        <Carousel {...carouselProps} />
      </div>
    </section>
  );
}
