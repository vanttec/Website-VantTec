import { useEffect, useRef, useState } from 'react';

// Hooks and class constants for the RoboBoat 2027 pages. Kept out of the
// component files so React Fast Refresh keeps working.
// Design guide: docs/roboboat-2027/DESIGN-GUIDE.md

/**
 * Enter pattern (guide §6): fade + 16px rise, once, at 20% in view.
 * Returns a ref to spread onto the element that carries `.enter`.
 */
export const useEnter = () => {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // No IntersectionObserver (old browser, jsdom): show the content rather
    // than leaving it invisible forever.
    if (typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-in');
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-in');
          io.disconnect();
        }
      },
      // threshold 0 + a bottom inset, instead of `threshold: 0.2`: a section
      // taller than the viewport can never show 20% of itself, so it would
      // stay invisible until you scrolled past it. This fires once the top
      // of the element reaches 88% of the viewport height, at any height.
      { threshold: 0, rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
};

/** Hover pattern (guide §6), for cards that are links. */
export const HOVER =
  'transition-all duration-hover ease-sea hover:-translate-y-0.5 hover:border-border-strong hover:shadow-float';

/** Keyboard focus ring (guide §10). */
export const FOCUS = 'focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2';

/** Tracks a horizontal scroller so arrow buttons can page through it. */
export const useScroller = () => {
  const ref = useRef(null);
  const scrollBy = (dir) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' });
  };
  return { ref, scrollBy };
};

/** Small state helper for carousels. */
export const useIndex = (length) => {
  const [index, setIndex] = useState(0);
  const safe = length ? Math.min(index, length - 1) : 0;
  const go = (delta) => setIndex((i) => (length ? (i + delta + length) % length : 0));
  return { index: safe, go, setIndex };
};
