import { useState } from 'react';
import type { MegaMenuProps } from '../types';
import { useVariant } from '../variants/registry';
import { navCategories } from '../data/navigation';
import { fruits, vegetables, bakery } from '../data/products';
import { Header } from '../components/Header/Header';
import { PromoBanner } from '../components/PromoBanner/PromoBanner';
import { CarouselSection } from '../components/CarouselSection/CarouselSection';
import { Footer } from '../components/Footer/Footer';
import styles from './HomePage.module.css';

export function HomePage() {
  const MegaMenu = useVariant('megaMenu');
  const Carousel = useVariant('carousel');
  const Modal = useVariant('modal');
  const SkipLink = useVariant('skipLink');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'signin' | 'signup'>('signin');

  function handleSignInClick() {
    setModalTab('signin');
    setModalOpen(true);
  }

  const megaMenuProps: MegaMenuProps = {
    items: navCategories,
    activeCategory,
    onCategoryChange: setActiveCategory,
  };

  return (
    <div className={styles.page}>
      <SkipLink targetId="main" />
      <Header
        MegaMenu={MegaMenu}
        megaMenuProps={megaMenuProps}
        onSignInClick={handleSignInClick}
      />

      <main id="main" tabIndex={-1}>
        <PromoBanner />

        <CarouselSection
          title="Fresh Fruits"
          Carousel={Carousel}
          carouselProps={{ products: fruits, title: 'Fresh Fruits' }}
        />
        <CarouselSection
          title="Fresh Vegetables"
          Carousel={Carousel}
          carouselProps={{ products: vegetables, title: 'Fresh Vegetables' }}
        />
        <CarouselSection
          title="Bakery"
          Carousel={Carousel}
          carouselProps={{ products: bakery, title: 'Bakery' }}
        />
      </main>

      <Footer />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialTab={modalTab}
      />
    </div>
  );
}
