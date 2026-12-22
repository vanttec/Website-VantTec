import { useCallback, useEffect, useRef, useState } from 'react';
import { TAB_IDS } from '../../content/roboboat2027/types';
import { FOCUS } from './utils';

const LABEL = {
  overview: 'Overview',
  subsystems: 'Subsystems',
  timeline: 'Timeline',
  testing: 'Testing',
  documents: 'Documents',
};

/**
 * Segmented tab pill (spec §4.1). Real ARIA tabs: ←/→ move between them,
 * and only the active panel is rendered by the page.
 *
 * On phones the five tabs don't fit, so the pill scrolls sideways: the selected
 * tab is always brought into view, and an edge fades while there is more to see.
 */
const BoatTabs = ({ value, onChange }) => {
  const refs = useRef({});
  const listRef = useRef(null);
  const [more, setMore] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
  }, []);

  // Centre the selected tab. This moves the pill only, never the page.
  useEffect(() => {
    const el = listRef.current;
    const tab = refs.current[value];
    if (!el || !tab) return undefined;
    const center = () => {
      el.scrollLeft = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2;
      measure();
    };
    center();
    // Runs again when the phone rotates or the web font changes the tab widths.
    const observer = new ResizeObserver(center);
    observer.observe(el);
    observer.observe(tab);
    return () => observer.disconnect();
  }, [value, measure]);

  const fade = `linear-gradient(to right, ${more.left ? 'transparent, #000 48px' : '#000 0'}, ${
    more.right ? '#000 calc(100% - 48px), transparent' : '#000 100%'
  })`;
  const mask = more.left || more.right ? { maskImage: fade, WebkitMaskImage: fade } : undefined;

  const onKeyDown = (e) => {
    const delta = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const i = TAB_IDS.indexOf(value);
    const next = TAB_IDS[(i + delta + TAB_IDS.length) % TAB_IDS.length];
    onChange(next);
    refs.current[next]?.focus();
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Boat sections"
      onKeyDown={onKeyDown}
      onScroll={measure}
      style={mask}
      className="relative inline-flex gap-1 p-1.5 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 overflow-x-auto no-scrollbar max-w-full"
    >
      {TAB_IDS.map((id) => {
        const active = id === value;
        return (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            role="tab"
            id={`tab-${id}`}
            type="button"
            aria-selected={active}
            aria-controls={`panel-${id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(id)}
            className={`min-h-11 px-5 rounded-full font-bold text-[15px] whitespace-nowrap transition-colors duration-hover ease-sea ${FOCUS} ${
              active ? 'bg-accent text-accent-ink' : 'text-text-2 hover:text-text'
            }`}
          >
            {LABEL[id]}
          </button>
        );
      })}
    </div>
  );
};

export default BoatTabs;
