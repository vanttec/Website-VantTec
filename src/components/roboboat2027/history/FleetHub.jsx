import { useRef } from 'react';
import { EventBlock, Photo, TdrLink } from './parts';
import { Season2026Summary } from './Season2026';
import { eras } from '../../../content/roboboat2027/history';
import { clamp, useScrollFrame } from './useHubMotion';

// Option C · Fleet. One sticky card per boat; each new boat slides over the last.

const NAV_CLEARANCE = 112; // fixed navbar height plus breathing room
const PEEK = 16; // how much of the previous card stays visible
const VIEWPORT_MARGIN = 16;
const DIM = 0.5; // how dark a covered card gets

const FleetHub = () => {
  const listRef = useRef(null);
  const slotRefs = useRef([]);
  const dimRefs = useRef([]);
  const state = useRef({ vh: 0, items: [], last: [] });

  useScrollFrame(listRef, {
    measure(top, vh) {
      let natural = top;
      state.current.vh = vh;
      state.current.items = slotRefs.current.map((slot, i) => {
        const height = slot.offsetHeight;
        const gap = parseFloat(getComputedStyle(slot).marginBottom) || 0;
        // Taller than the screen? Stick by the bottom edge, so the whole card
        // can be read before the next one arrives.
        const stick = Math.min(NAV_CLEARANCE + i * PEEK, vh - height - VIEWPORT_MARGIN);
        slot.style.top = `${stick}px`;
        const item = { natural, stick };
        natural += height + gap;
        return item;
      });
      state.current.last = [];
    },
    frame(scrollY) {
      const { vh, items, last } = state.current;
      for (let i = 0; i < items.length - 1; i += 1) {
        const next = items[i + 1];
        const covered = clamp((vh - (next.natural - scrollY)) / (vh - next.stick));
        const value = (covered * DIM).toFixed(3);
        if (value !== last[i]) {
          last[i] = value;
          dimRefs.current[i].style.opacity = value;
        }
      }
      return false;
    },
  });

  return (
    <>
      <ol ref={listRef} className="flex flex-col">
        {eras.map(({ id, name, span, summary, photo, entries }, i) => (
          <li
            key={id}
            ref={(el) => { slotRefs.current[i] = el; }}
            className="sticky top-28 mb-18 md:mb-24 last:mb-0"
          >
            <div className="relative bg-surface border border-border rounded-md overflow-hidden grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div className="flex flex-col gap-6 p-5 md:p-6 xl:p-8">
                <Photo photo={photo} sizes="(min-width: 1280px) 440px, 100vw" />
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-[13px] text-muted">{span}</p>
                  <h3 className="font-display text-m-h2 md:text-h2 text-text">{name}</h3>
                  <p className="text-m-body md:text-body text-text-2 max-w-prose">{summary}</p>
                </div>
              </div>

              <ul className="flex flex-col px-5 pb-5 md:px-6 md:pb-6 xl:p-8 xl:pl-0">
                {entries.map((season) => (
                  <li
                    key={season.year}
                    className="grid gap-3 md:grid-cols-[96px_minmax(0,1fr)] md:gap-6 py-6 border-t border-border first:border-t-0 xl:first:pt-0"
                  >
                    <h4 className="font-mono text-m-small md:text-small text-text">{season.year}</h4>
                    <div className="flex flex-col gap-6 min-w-0">
                      {season.events.map((event) => (
                        <EventBlock key={event.title} {...event} Heading="h5" />
                      ))}
                      {season.devTimeline && <Season2026Summary />}
                      <TdrLink year={season.year} href={season.tdr} />
                    </div>
                  </li>
                ))}
              </ul>

              <span
                ref={(el) => { dimRefs.current[i] = el; }}
                className="absolute inset-0 bg-bg opacity-0 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </li>
        ))}
      </ol>

    </>
  );
};

export default FleetHub;
