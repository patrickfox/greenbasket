import useEmblaCarousel from 'embla-carousel-react';
import Accessibility from 'embla-carousel-accessibility';
import type { EmblaCarouselType } from 'embla-carousel';
import { useCallback, useEffect, useRef } from 'react';
import { CarouselProps } from '../../../types';
import { ProductCardV1 as ProductCard } from '../../product-card/accessible/ProductCardV1';
import styles from './EmblaCarousel.module.css';

function buildWrapperLabel(api: EmblaCarouselType, title: string) {
  const total = api.slideNodes().length;
  const snapIndex = api.selectedSnap();
  const { slidesBySnap } = api.internalEngine().scrollSnapList;
  const totalSnaps = slidesBySnap.length;
  const slidesInSnap = slidesBySnap[snapIndex] ?? [snapIndex];
  const first = slidesInSnap[0] + 1;
  const last = slidesInSnap[slidesInSnap.length - 1] + 1;
  const range = first === last ? `slide ${first}` : `slides ${first}–${last}`;
  const isGrouped = totalSnaps > 1;
  return isGrouped
    ? `${title}, showing ${range} of ${total}, group ${snapIndex + 1} of ${totalSnaps}`
    : `${title}, showing ${range} of ${total}`;
}

function applySlideLabels(api: EmblaCarouselType) {
  const slides = api.slideNodes();
  const total = slides.length;
  slides.forEach((slide, i) => {
    slide.setAttribute('aria-label', `${i + 1} of ${total}`);
  });
}

export function EmblaCarousel({ products, title }: CarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const prevButtonRef = useRef<HTMLButtonElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const liveRegionRef = useRef<HTMLDivElement>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: 'start',
      containScroll: 'trimSnaps',
      slidesToScroll: 'auto',
      breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
    },
    [
      Accessibility({
        announceChanges: true,
        // The plugin hard-codes its region attrs onto the viewport, but we
        // want them on the outer wrapper alongside the dynamic aria-label
        // (set in the useEffect below). Empty strings make the plugin skip
        // those sets so we can place role/roledescription in JSX instead.
        carouselRole: '',
        carouselAriaRoleDescription: '',
        carouselAriaLabel: '',
        // Slide labels are also owned imperatively below — the plugin's
        // callback only sees snap-level data and would clobber ours on focus.
        slideAriaLabel: () => '',
        previousButtonAriaLabel: `Previous ${title}`,
        nextButtonAriaLabel: `Next ${title}`,
      }),
    ]
  );

  useEffect(() => {
    if (!emblaApi) return;
    const connect = () => {
      const a11y = emblaApi.plugins().accessibility;
      if (!a11y) return;
      if (prevButtonRef.current && nextButtonRef.current) {
        a11y.setupPrevAndNextButtons(prevButtonRef.current, nextButtonRef.current);
      }
      if (liveRegionRef.current) {
        a11y.setupLiveRegion(liveRegionRef.current);
      }
    };
    connect();
    // A resize re-initialises Embla, and the plugin restores the buttons'
    // original attributes, which drops their names. Connect them again.
    emblaApi.on('reinit', connect);
    return () => {
      emblaApi.off('reinit', connect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi || !rootRef.current) return;

    const updateWrapperLabel = () => {
      rootRef.current?.setAttribute('aria-label', buildWrapperLabel(emblaApi, title));
    };
    const refreshAll = () => {
      applySlideLabels(emblaApi);
      updateWrapperLabel();
    };

    refreshAll();
    emblaApi.on('select', updateWrapperLabel);
    emblaApi.on('reinit', refreshAll);

    return () => {
      emblaApi.off('select', updateWrapperLabel);
      emblaApi.off('reinit', refreshAll);
    };
  }, [emblaApi, title]);

  const scrollPrev = useCallback(() => emblaApi?.goToPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.goToNext(), [emblaApi]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      role="region"
      aria-roledescription="carousel"
    >
      {/* Prev and Next are adjacent in DOM so keyboard/SR users can move between
          them without traversing every slide. Visual order is restored via flex
          `order` in the CSS module. */}
      <button
        ref={prevButtonRef}
        type="button"
        className={`${styles.arrow} ${styles.arrowPrev}`}
        onClick={scrollPrev}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <button
        ref={nextButtonRef}
        type="button"
        className={`${styles.arrow} ${styles.arrowNext}`}
        onClick={scrollNext}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      <div className={styles.viewport} ref={emblaRef}>
        <div className={styles.container}>
          {products.map((product) => (
            <div key={product.id} className={styles.slide}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      <div
        ref={liveRegionRef}
        className={styles.liveRegion}
        aria-live="polite"
        aria-atomic="true"
      />
    </div>
  );
}
