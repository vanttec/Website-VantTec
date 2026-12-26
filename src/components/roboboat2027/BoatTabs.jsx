import { useRef } from 'react';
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
 */
const BoatTabs = ({ value, onChange }) => {
  const refs = useRef({});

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
      role="tablist"
      aria-label="Boat sections"
      onKeyDown={onKeyDown}
      className="inline-flex gap-1 p-1.5 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 overflow-x-auto no-scrollbar max-w-full"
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
