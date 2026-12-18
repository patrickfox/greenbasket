import type { ComponentType } from 'react';
import type { CarouselProps, MegaMenuProps, ModalProps, SkipLinkProps } from '../types';
import type { Mode } from '../mode/resolveMode';
import { useMode } from '../mode/ModeProvider';
import { PopoverMegaMenu } from './megamenu/accessible/PopoverMegaMenu';
import { CustomMegaMenu } from './megamenu/inaccessible/CustomMegaMenu';
import { EmblaCarousel } from './carousel/accessible/EmblaCarousel';
import { SwiperCarousel } from './carousel/inaccessible/SwiperCarousel';
import { DialogModal } from './modal/accessible/DialogModal';
import { CustomModal } from './modal/inaccessible/CustomModal';
import { ProductCardV1 } from './product-card/accessible/ProductCardV1';
import { ProductCardV2 } from './product-card/inaccessible/ProductCardV2';
import { SkipLink } from './skiplink/accessible/SkipLink';
import { NoSkipLink } from './skiplink/inaccessible/NoSkipLink';

type Pair<P> = Record<Mode, ComponentType<P>>;
type ProductCardProps = Parameters<typeof ProductCardV1>[0];

interface VariantProps {
  megaMenu: MegaMenuProps;
  carousel: CarouselProps;
  modal: ModalProps;
  productCard: ProductCardProps;
  skipLink: SkipLinkProps;
}

export type VariantId = keyof VariantProps;

/**
 * Every swappable component, keyed by id. Both implementations of a pair take
 * the same props, so switching modes swaps the component without losing any
 * state held above it.
 *
 * Files under `variants/<id>/inaccessible/` are intentionally inaccessible.
 * Don't fix them; their failures are what the guide teaches.
 */
export const variants: { [K in VariantId]: Pair<VariantProps[K]> } = {
  megaMenu: { accessible: PopoverMegaMenu, inaccessible: CustomMegaMenu },
  carousel: { accessible: EmblaCarousel, inaccessible: SwiperCarousel },
  modal: { accessible: DialogModal, inaccessible: CustomModal },
  productCard: { accessible: ProductCardV1, inaccessible: ProductCardV2 },
  skipLink: { accessible: SkipLink, inaccessible: NoSkipLink },
};

/** The implementation of `id` for the current mode. */
export function useVariant<K extends VariantId>(id: K): ComponentType<VariantProps[K]> {
  const { mode } = useMode();
  return variants[id][mode];
}
