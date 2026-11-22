import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { CarouselProps } from '../../../types';
import { ProductCardV2 as ProductCard } from '../../product-card/inaccessible/ProductCardV2';
import styles from './SwiperCarousel.module.css';

export function SwiperCarousel({ products }: CarouselProps) {
  return (
    <div className={styles.root}>
      <Swiper
        modules={[Navigation]}
        navigation
        slidesPerView="auto"
        slidesPerGroupAuto
        spaceBetween={16}
        grabCursor
        className={styles.swiper}
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className={styles.slide}>
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
