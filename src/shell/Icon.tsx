import type { CSSProperties } from 'react';
import styles from './Icon.module.css';

/**
 * A decorative Lucide icon from Figma, drawn as a CSS mask so it takes the
 * text color: it follows the guide's dark theme and forced colors, which an
 * <img> with a baked-in stroke can't.
 */
export function Icon({ src, size, className }: { src: string; size: number; className?: string }) {
  const style = { '--icon': `url("${src}")`, width: size, height: size } as CSSProperties;
  return <span className={[styles.icon, className].filter(Boolean).join(' ')} style={style} aria-hidden="true" />;
}
