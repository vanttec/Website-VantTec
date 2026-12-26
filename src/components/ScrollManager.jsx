import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { scroller } from "react-scroll";

// HashRouter keeps the previous scroll position between pages and ignores the
// "#section" part of a link, so both are handled here.
const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return undefined;
    }
    // wait for the target page to lay out before scrolling to the section
    const timer = setTimeout(() => {
      scroller.scrollTo(hash.slice(1), { smooth: true, duration: 500, offset: -70 });
    }, 100);
    return () => clearTimeout(timer);
  }, [pathname, hash, key]);

  return null;
};

export default ScrollManager;
