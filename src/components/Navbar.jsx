import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Link as ScrollLink } from "react-scroll";

import { navLinks } from "../constants";
// The VantTEC Original logo ("vant" + "TEC" in the chevron) from the design
// system, in white. It is cut from src/assets/logo.svg without its black
// background.
import vanttecLogo from "../assets/vanttec-logo.svg";

// Header modeled on waymo.com: a full-width bar that is clear over the hero
// and turns navy once the page scrolls, hides while you scroll down and comes
// back when you scroll up. The current section and the hovered link each
// carry the same 5px bar on the top edge of the link. Community opens a
// full-width panel on hover, and the page under it darkens.
//
// Colors and fonts come from the VantTec design system (the Mediabook):
// navy-abyss #00041D for the bar and the panel, white ink for all text,
// Glacial Indifference for the links, Garet Extra Bold for the panel title.
//
// React 18 passes inert="" through as the attribute, which turns it on.

const COMMUNITY = {
  id: "community",
  title: "Community",
  links: [
    { to: "/cima", title: "CIMA" },
    { to: "/smalc", title: "SMALC" },
  ],
};

// Pages that belong to a nav item, so the item stays marked on those pages.
const PROJECT_PAGES = ["/boat", "/drone", "/sdv", "/uuv"];

// Scroll distances in pixels. The bar turns navy past AT_TOP, and only hides
// once the page is past HIDE_AFTER, so the hero never loses its header.
const AT_TOP = 8;
const HIDE_AFTER = 120;
// The panel waits this long before it closes, so the pointer can cross a gap.
const CLOSE_DELAY = 120;
// A hidden header waits this long after you start to scroll up before it
// comes back, so it does not jump in at the first small move. With the 300ms
// slide of the header, it is fully visible 1 second after the first move up.
const SHOW_DELAY = 700;

const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";
const LINK_FONT = "font-['Glacial_Indifference',sans-serif] text-[15px] tracking-[0.02em]";
const MOBILE_LINK_FONT = "font-['Glacial_Indifference',sans-serif] text-[34px] leading-[1.15]";
const FOCUS =
  "outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white";

// The section in view on the home page: the last one whose top has passed a
// line at 35% of the screen height.
function sectionInView() {
  const line = window.innerHeight * 0.35;
  let current = null;
  let best = -Infinity;
  navLinks.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top <= line && top > best) {
      best = top;
      current = id;
    }
  });
  return current;
}

function Chevron({ open, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className={`transition-transform duration-200 ${EASE} motion-reduce:transition-none ${open ? "rotate-180" : ""} ${className}`}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
    </svg>
  );
}

// The 5px marker on the top edge of a link. It shows or hides at once, with
// no animation.
function Marker({ on }) {
  if (!on) return null;
  return <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[5px] bg-white" />;
}

// A home page section link: it scrolls on the home page and navigates
// elsewhere.
function SectionLink({ id, onHome, className, onClick, children, ...rest }) {
  if (onHome) {
    return (
      <ScrollLink
        to={id}
        href={`#${id}`}
        smooth
        duration={500}
        offset={-80}
        className={className}
        onClick={onClick}
        {...rest}
      >
        {children}
      </ScrollLink>
    );
  }
  return (
    <Link to={`/#${id}`} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}

const Navbar = ({ solid = false }) => {
  const { pathname } = useLocation();
  const path = pathname.toLowerCase();
  const onHome = path === "/";

  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [section, setSection] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCommunity, setMobileCommunity] = useState(false);
  const [linksWidth, setLinksWidth] = useState(0);

  const lastY = useRef(0);
  const closeTimer = useRef(null);
  const showTimer = useRef(null);
  const linksRef = useRef(null);
  const communityButton = useRef(null);

  // The nav item for the page or section you are on.
  let current = null;
  if (onHome) current = section;
  else if (PROJECT_PAGES.some((p) => path.startsWith(p))) current = "projects";
  else if (COMMUNITY.links.some((l) => path.startsWith(l.to))) current = COMMUNITY.id;

  // Scroll: navy past the top, hide on the way down, show on the way up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y <= AT_TOP);
      const dy = y - lastY.current;
      if (y <= AT_TOP) {
        // Back at the very top: the hero gets its header at once.
        clearTimeout(showTimer.current);
        showTimer.current = null;
        setHidden(false);
        lastY.current = y;
      } else if (Math.abs(dy) > 4) {
        if (dy > 0 && y > HIDE_AFTER) {
          // Scrolling down hides it and cancels a pending show.
          clearTimeout(showTimer.current);
          showTimer.current = null;
          setHidden(true);
        } else if (dy < 0 && !showTimer.current) {
          // Scrolling up shows it SHOW_DELAY after the first move up. More
          // scrolling up does not restart the wait.
          showTimer.current = setTimeout(() => {
            showTimer.current = null;
            setHidden(false);
          }, SHOW_DELAY);
        }
        lastY.current = y;
      }
      if (onHome) setSection(sectionInView());
    };
    lastY.current = window.scrollY;
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(showTimer.current);
      showTimer.current = null;
    };
  }, [onHome]);

  // A new page closes every menu.
  useEffect(() => {
    setPanelOpen(false);
    setMobileOpen(false);
    setMobileCommunity(false);
    setHovered(null);
  }, [pathname]);

  // The open mobile menu covers the page, so the page must not scroll under it.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  // Escape closes the panel and the mobile menu.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      if (panelOpen) communityButton.current?.focus();
      setPanelOpen(false);
      setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen]);

  // The panel's link column lines up with the nav links, as on waymo.com.
  useLayoutEffect(() => {
    const el = linksRef.current;
    if (!el) return undefined;
    const measure = () => setLinksWidth(el.offsetWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const openPanel = useCallback(() => {
    clearTimeout(closeTimer.current);
    setPanelOpen(true);
  }, []);

  const closePanelSoon = useCallback(() => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setPanelOpen(false), CLOSE_DELAY);
  }, []);

  const closePanelNow = useCallback(() => {
    clearTimeout(closeTimer.current);
    setPanelOpen(false);
  }, []);

  const isMouse = (e) => e.pointerType === "mouse";
  const navy = solid || !atTop || panelOpen || mobileOpen;
  const showHeader = !hidden || panelOpen || mobileOpen;
  // The current item and the hovered item each carry the same marker, so two
  // can show at once.
  const marked = (id) => current === id || hovered === id || (id === COMMUNITY.id && panelOpen);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-white transition-transform duration-300 ${EASE} motion-reduce:transition-none ${showHeader ? "translate-y-0" : "-translate-y-full"}`}
      onPointerLeave={(e) => {
        if (!isMouse(e)) return;
        setHovered(null);
        closePanelSoon();
      }}
    >
      {/* The bar */}
      <div
        className={`relative z-20 h-20 border-b transition-colors duration-200 lg:h-24 ${navy ? "border-white/10 bg-[#00041D]" : "border-transparent bg-transparent"}`}
      >
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-6 lg:px-12">
          <Link
            to="/"
            aria-label="VantTEC home"
            className={`flex items-center ${FOCUS}`}
            onClick={() => window.scrollTo(0, 0)}
            onPointerEnter={(e) => isMouse(e) && closePanelNow()}
          >
            <img src={vanttecLogo} alt="" width="923" height="524" className="h-11 w-auto lg:h-14" />
          </Link>

          <ul ref={linksRef} className="hidden h-full list-none items-stretch gap-x-9 lg:flex">
            {navLinks.map((nav) => (
              <li
                key={nav.id}
                className="relative flex"
                onPointerEnter={(e) => {
                  if (!isMouse(e)) return;
                  setHovered(nav.id);
                  closePanelNow();
                }}
                onPointerLeave={(e) => isMouse(e) && setHovered(null)}
              >
                <Marker on={marked(nav.id)} />
                <SectionLink
                  id={nav.id}
                  onHome={onHome}
                  aria-current={current === nav.id ? (onHome ? "location" : "page") : undefined}
                  className={`flex cursor-pointer items-center ${LINK_FONT} ${FOCUS} transition-colors duration-150 ${current === nav.id || hovered === nav.id ? "text-white" : "text-white/75"}`}
                >
                  {nav.title}
                </SectionLink>
              </li>
            ))}

            <li
              className="relative flex"
              onPointerEnter={(e) => {
                if (!isMouse(e)) return;
                setHovered(COMMUNITY.id);
                openPanel();
              }}
              onPointerLeave={(e) => isMouse(e) && setHovered(null)}
            >
              <Marker on={marked(COMMUNITY.id)} />
              <button
                ref={communityButton}
                type="button"
                aria-expanded={panelOpen}
                aria-controls="nav-panel-community"
                aria-current={current === COMMUNITY.id ? "page" : undefined}
                className={`flex items-center gap-1 ${LINK_FONT} ${FOCUS} transition-colors duration-150 ${current === COMMUNITY.id || panelOpen ? "text-white" : "text-white/75"}`}
                onClick={() => (panelOpen ? closePanelNow() : openPanel())}
              >
                {COMMUNITY.title}
                <Chevron open={panelOpen} className="h-4 w-4" />
              </button>
            </li>
          </ul>

          <button
            type="button"
            className={`relative -mr-2 flex h-11 w-11 items-center justify-center lg:hidden ${FOCUS}`}
            aria-expanded={mobileOpen}
            aria-controls="nav-mobile"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span
              aria-hidden="true"
              className={`absolute h-[2px] w-6 bg-white transition-transform duration-200 ${EASE} motion-reduce:transition-none ${mobileOpen ? "rotate-45" : "-translate-y-[5px]"}`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-[2px] w-6 bg-white transition-transform duration-200 ${EASE} motion-reduce:transition-none ${mobileOpen ? "-rotate-45" : "translate-y-[5px]"}`}
            />
          </button>
        </div>
      </div>

      {/* Community panel, desktop. Its navy layer unrolls from the bar, then
          the content fades in. */}
      <div
        id="nav-panel-community"
        role="region"
        aria-label={COMMUNITY.title}
        className={`absolute inset-x-0 top-full z-10 hidden lg:block ${panelOpen ? "" : "pointer-events-none"}`}
        onPointerEnter={(e) => isMouse(e) && openPanel()}
      >
        <div
          aria-hidden="true"
          className={`absolute inset-0 origin-top bg-[#00041D] transition-transform ${EASE} motion-reduce:transition-none ${panelOpen ? "scale-y-100 duration-200" : "scale-y-0 duration-150"}`}
        />
        <div
          inert={panelOpen ? undefined : ""}
          className={`relative mx-auto grid max-w-7xl px-12 pb-12 pt-10 transition-[opacity,transform] ${EASE} motion-reduce:transform-none ${panelOpen ? "translate-y-0 opacity-100 delay-75 duration-200" : "-translate-y-1 opacity-0 duration-100"}`}
          style={{ gridTemplateColumns: `1fr ${linksWidth || 560}px` }}
        >
          <p className="font-['Garet',sans-serif] text-[40px] font-extrabold uppercase leading-[0.95] tracking-[-0.05em]">
            {COMMUNITY.title}
          </p>
          <ul className="grid max-w-[360px] list-none grid-cols-2 gap-x-4 gap-y-3 pt-2">
            {COMMUNITY.links.map((l) => {
              const here = path.startsWith(l.to);
              return (
                <li key={l.to}>
                  <Link
                    to={l.to}
                    aria-current={here ? "page" : undefined}
                    className={`group inline-flex items-center gap-2 font-['Glacial_Indifference',sans-serif] text-[20px] ${FOCUS} transition-colors duration-150 ${here ? "text-white" : "text-white/70 hover:text-white"}`}
                    onClick={closePanelNow}
                  >
                    {l.title}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      className={`h-4 w-4 -translate-x-1 opacity-0 transition-[opacity,transform] duration-150 ${EASE} group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transform-none`}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-12 top-0 h-px bg-white/10" />
        </div>
      </div>

      {/* Darkens the page under the open panel. Moving onto it closes the panel. */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-full z-0 hidden h-screen bg-[#00041D]/60 transition-opacity duration-200 lg:block ${panelOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onPointerEnter={(e) => isMouse(e) && closePanelNow()}
        onClick={closePanelNow}
      />

      {/* Mobile menu: it covers the screen under the bar. */}
      <nav
        id="nav-mobile"
        aria-label="Main"
        inert={mobileOpen ? undefined : ""}
        className={`absolute inset-x-0 top-full h-[calc(100dvh-5rem)] overflow-y-auto bg-[#00041D] px-6 pb-10 transition-opacity duration-200 lg:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      >
        <ul className="list-none pt-8">
          {navLinks.map((nav, i) => (
            <li
              key={nav.id}
              className={`transition-[opacity,transform] duration-300 ${EASE} motion-reduce:transform-none ${mobileOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
              style={{ transitionDelay: mobileOpen ? `${40 + i * 25}ms` : "0ms" }}
            >
              <SectionLink
                id={nav.id}
                onHome={onHome}
                aria-current={current === nav.id ? (onHome ? "location" : "page") : undefined}
                className={`flex items-center gap-3 py-2 ${MOBILE_LINK_FONT} ${FOCUS} ${current === nav.id ? "text-white" : "text-white/70"}`}
                onClick={() => setMobileOpen(false)}
              >
                {current === nav.id && <span aria-hidden="true" className="h-7 w-[5px] bg-white" />}
                {nav.title}
              </SectionLink>
            </li>
          ))}
          <li
            className={`transition-[opacity,transform] duration-300 ${EASE} motion-reduce:transform-none ${mobileOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
            style={{ transitionDelay: mobileOpen ? `${40 + navLinks.length * 25}ms` : "0ms" }}
          >
            <button
              type="button"
              aria-expanded={mobileCommunity}
              aria-controls="nav-mobile-community"
              className={`flex w-full items-center gap-3 py-2 text-left ${MOBILE_LINK_FONT} ${FOCUS} ${current === COMMUNITY.id ? "text-white" : "text-white/70"}`}
              onClick={() => setMobileCommunity((v) => !v)}
            >
              {current === COMMUNITY.id && <span aria-hidden="true" className="h-7 w-[5px] bg-white" />}
              {COMMUNITY.title}
              <Chevron open={mobileCommunity} className="ml-auto h-6 w-6" />
            </button>
            <div
              id="nav-mobile-community"
              className={`grid transition-[grid-template-rows] duration-200 ${EASE} motion-reduce:transition-none ${mobileCommunity ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <ul className="list-none overflow-hidden" inert={mobileCommunity ? undefined : ""}>
                {COMMUNITY.links.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      aria-current={path.startsWith(l.to) ? "page" : undefined}
                      className={`block py-2 pl-5 font-['Glacial_Indifference',sans-serif] text-[20px] ${FOCUS} ${path.startsWith(l.to) ? "text-white" : "text-white/70"}`}
                      onClick={() => setMobileOpen(false)}
                    >
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
