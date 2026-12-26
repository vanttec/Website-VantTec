import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BoatMark, EventBlock, Photo, TdrLink } from './parts';
import { Season2026Summary } from './Season2026';
import { seasons } from '../../../content/roboboat2027/history';
import { prefersReducedMotion } from './useHubMotion';
import { FOCUS } from '../utils';

// Option B · Logbook. One season at a time, picked from the wake line on its
// side: the boat sails left to right through one buoy gate per season. The card
// keeps the same height for every year, so the section takes about one screen.

const SWIPE_MIN_PX = 44;
const WAVE_AMPLITUDE = 5;
const WAVE_LENGTH = 120; // width of the wave tile in history.css
const LANE_Y = 24; // vertical centre of the wake line inside the ruler
const EASE_MS = 110;
const TAU = Math.PI * 2;

const waveY = (x) => WAVE_AMPLITUDE * Math.sin((TAU * x) / WAVE_LENGTH);

const ArrowButton = ({ label, Icon, ...props }) => (
  <button
    type="button"
    aria-label={label}
    className={`w-11 h-11 rounded-sm border border-border-strong text-text flex items-center justify-center hover:bg-surface-raised transition-colors duration-hover ease-sea disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS}`}
    {...props}
  >
    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
  </button>
);

const LogbookHub = () => {
  const count = seasons.length;
  const [index, setIndex] = useState(count - 1);
  const tabRefs = useRef([]);
  const touch = useRef(null);
  const rulerRef = useRef(null);
  const coverRef = useRef(null);
  const boatRef = useRef(null);
  const indexRef = useRef(index);
  indexRef.current = index;
  const sail = useRef({ width: 0, x: null, raf: 0 });

  const gateX = (i) => ((i + 0.5) * sail.current.width) / count;

  // Boat and cover are written straight to the DOM, so a sail never re-renders.
  const paint = (x) => {
    coverRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    boatRef.current.style.transform = `translate3d(${x.toFixed(2)}px, ${(LANE_Y + waveY(x)).toFixed(2)}px, 0) rotate(-90deg)`;
  };

  // Measure once, then only when the ruler changes size.
  useLayoutEffect(() => {
    const ruler = rulerRef.current;
    const s = sail.current;
    const measure = () => {
      s.width = ruler.clientWidth;
      tabRefs.current.forEach((el, i) => {
        el.style.setProperty('--gate-y', `${waveY(gateX(i)).toFixed(2)}px`);
      });
      s.x = gateX(indexRef.current);
      paint(s.x);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ruler);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sail to the chosen season with exponential smoothing.
  useEffect(() => {
    const s = sail.current;
    cancelAnimationFrame(s.raf);
    const target = gateX(index);
    if (prefersReducedMotion() || s.x === null) {
      s.x = target;
      paint(target);
      return undefined;
    }
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const goal = gateX(indexRef.current);
      s.x += (goal - s.x) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(goal - s.x) < 0.25) s.x = goal;
      paint(s.x);
      if (s.x !== goal) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(s.raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const select = (next, moveFocus = false) => {
    const bounded = Math.min(count - 1, Math.max(0, next));
    setIndex(bounded);
    if (moveFocus) tabRefs.current[bounded]?.focus();
  };

  const onTabKey = (event) => {
    const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(moves[event.key], true);
  };

  const onTouchStart = ({ touches }) => {
    touch.current = { x: touches[0].clientX, y: touches[0].clientY };
  };
  const onTouchEnd = ({ changedTouches }) => {
    if (!touch.current) return;
    const dx = changedTouches[0].clientX - touch.current.x;
    const dy = changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy) * 1.5) select(index + (dx < 0 ? 1 : -1));
  };

  const stateOf = (i) => (i === index ? 'current' : i < index ? 'passed' : 'ahead');

  return (
    <>
      <div className="flex flex-col gap-2" data-reveal>
        {/* Year picker: the wake line on its side */}
        <div
          ref={rulerRef}
          className="log-ruler grid"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          role="tablist"
          aria-label="Season"
          onKeyDown={onTabKey}
        >
          <div className="log-rail" aria-hidden="true">
            <div className="log-lane">
              <div ref={coverRef} className="log-lane-cover" />
            </div>
            <div ref={boatRef} className="log-boat">
              <BoatMark className="block w-full h-full" />
            </div>
          </div>
          {seasons.map(({ year }, i) => (
            <button
              key={year}
              ref={(el) => { tabRefs.current[i] = el; }}
              type="button"
              role="tab"
              id={`log-tab-${year}`}
              aria-controls={`log-panel-${year}`}
              aria-selected={i === index}
              tabIndex={i === index ? 0 : -1}
              data-state={stateOf(i)}
              onClick={() => select(i)}
              className={`log-tab relative flex items-end justify-center min-h-[76px] pb-1 rounded-sm font-mono text-[13px] text-muted hover:text-text aria-selected:text-text aria-selected:font-medium transition-colors duration-hover ease-sea ${FOCUS}`}
            >
              <span className="log-gate" aria-hidden="true">
                <i className="log-buoy log-buoy-port" />
                <i className="log-buoy log-buoy-star" />
              </span>
              <span className="md:hidden" aria-hidden="true">’{String(year).slice(2)}</span>
              <span className="hidden md:inline" aria-hidden="true">{year}</span>
              <span className="sr-only">{year}</span>
            </button>
          ))}
        </div>

        {/* The card: every panel shares one grid cell, so the tallest sets the height */}
        <div
          className="bg-surface border border-border rounded-md overflow-hidden touch-pan-y"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className="grid">
            {seasons.map((season, i) => (
              <section
                key={season.year}
                id={`log-panel-${season.year}`}
                role="tabpanel"
                aria-labelledby={`log-tab-${season.year}`}
                data-state={i === index ? 'active' : 'hidden'}
                className="log-panel [grid-area:1/1] grid content-start md:content-normal gap-6 p-5 md:p-8 xl:p-12 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:grid-rows-[auto_1fr] md:gap-x-12"
              >
                <div className="flex flex-col gap-1 md:col-start-1">
                  <h3 className="font-display text-m-h1 md:text-h1 text-text tabular-nums">{season.year}</h3>
                  <p className="font-mono text-[13px] text-muted">{season.vehicle}</p>
                </div>
                <Photo
                  photo={season.photo}
                  className="md:col-start-2 md:row-start-1 md:row-span-2"
                  sizes="(min-width: 1280px) 460px, (min-width: 768px) 40vw, 100vw"
                />
                <div className="flex flex-col gap-6 min-w-0 md:col-start-1 md:row-start-2">
                  {season.devTimeline ? (
                    <Season2026Summary />
                  ) : (
                    season.events.map((event) => <EventBlock key={event.title} {...event} />)
                  )}
                  <div className="mt-auto pt-2">
                    <TdrLink year={season.year} href={season.tdr} />
                  </div>
                </div>
              </section>
            ))}
          </div>

          <div className="flex justify-end gap-2 p-3 border-t border-border">
            <ArrowButton label="Previous season" Icon={ChevronLeft} onClick={() => select(index - 1)} disabled={index === 0} />
            <ArrowButton label="Next season" Icon={ChevronRight} onClick={() => select(index + 1)} disabled={index === count - 1} />
          </div>
        </div>
      </div>

    </>
  );
};

export default LogbookHub;
