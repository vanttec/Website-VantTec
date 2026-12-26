import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// Where a page opens:
// - Arriving from a link (a PUSH navigation): at the top.
// - Coming back with the browser's back/forward buttons, or reloading (a POP):
//   where the visitor was last time on this page, in this browser tab.
//
// React Router's <ScrollRestoration> only works with its "data routers";
// this site uses <HashRouter>, so we keep the positions ourselves in
// sessionStorage (cleared when the browser tab closes).
//
// The key is the pathname only, not ?tab= or ?view=, so switching tabs or
// design options inside a page never resets the scroll.

const PREFIX = 'rb27-scroll:';

const read = (key) => {
  try {
    const v = Number(sessionStorage.getItem(PREFIX + key));
    return Number.isFinite(v) ? v : 0;
  } catch {
    return 0; // storage can be blocked (private modes, strict settings)
  }
};

const write = (key, y) => {
  try {
    sessionStorage.setItem(PREFIX + key, String(Math.round(y)));
  } catch {
    /* nothing to do: the page still works, it just won't remember */
  }
};

export const useScrollMemory = () => {
  const { pathname } = useLocation();
  const navigation = useNavigationType();

  // useLayoutEffect runs before the browser paints, so there's no visible jump.
  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

    const saved = navigation === 'POP' ? read(pathname) : 0;
    let frame = 0;
    let tries = 0;
    // Images and lazy sections can still be growing the page; retry for about
    // a second until the saved position exists.
    const restore = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.min(saved, Math.max(0, max)));
      if (saved > max && tries++ < 60) frame = requestAnimationFrame(restore);
    };
    restore();

    // Save while scrolling, at most once per frame.
    let pending = false;
    const onScroll = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        write(pathname, window.scrollY);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
    // Only when the page itself changes; navigation is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
};

/**
 * The same thing as a component, for pages written as a single JSX
 * expression: drop <ScrollMemory /> anywhere inside the page. Renders nothing.
 */
export const ScrollMemory = () => {
  useScrollMemory();
  return null;
};
