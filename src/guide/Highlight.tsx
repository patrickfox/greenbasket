import { useEffect, useRef, useState } from 'react';
import styles from './Highlight.module.css';

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PAD = 6;

/** Width taken by the open desktop guide panel (0 when it doesn't push). */
function guideInset() {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--guide-inset')) || 0;
}

function sameBox(a: Box | null, b: Box | null) {
  return a === b || (!!a && !!b && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height);
}

/**
 * The ring drawn around the component the guide is showing. Decorative:
 * aria-hidden, never takes focus or pointer events, so it can't change how
 * the component behaves. Follows the element as the page scrolls or resizes.
 */
export function Highlight({ target, label }: { target: Element; label: string }) {
  const [box, setBox] = useState<Box | null>(null);
  const boxRef = useRef<Box | null>(null);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      const r = target.getBoundingClientRect();
      // Keep the ring inside the store's visible width: full-bleed components
      // (the carousels) would otherwise run under the guide panel.
      const storeRight = document.documentElement.clientWidth - guideInset();
      const left = Math.max(2, r.left - PAD);
      const right = Math.min(storeRight - 2, r.right + PAD);
      const next =
        r.width === 0 && r.height === 0
          ? null
          : { top: r.top - PAD, left, width: Math.max(0, right - left), height: r.height + PAD * 2 };
      if (!sameBox(next, boxRef.current)) {
        boxRef.current = next;
        setBox(next);
      }
      frame = requestAnimationFrame(measure);
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [target]);

  if (!box) return null;
  // The label sits above the ring, or inside its top edge when the target is
  // at the top of the viewport.
  const labelBelow = box.top < 28;
  return (
    <div className={styles.ring} style={box} aria-hidden="true">
      <span className={styles.label} data-below={labelBelow || undefined}>
        {label}
      </span>
    </div>
  );
}
