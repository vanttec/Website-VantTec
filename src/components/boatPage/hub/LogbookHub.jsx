import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import { BoatMark, EventBlock, ReportLink } from "./HubParts";
import { eras, timeline } from "./hubData";
import { prefersReducedMotion } from "./useHubMotion";
import DevTimeline2026, { DEV_TIMELINE_ID } from "../timeline/DevTimeline2026.jsx";
import Season2026Summary from "../timeline/Season2026Summary.jsx";
import { scrollToAnchor } from "../timeline/useTimelineHooks.js";

// Direction B: one instrument panel, one year at a time. The section keeps the
// same height for every year, and takes about one screen instead of many.
// The year picker is the Course's wake line turned on its side: the boat sails
// along it, left to right, through one buoy gate per season.

const SWIPE_MIN_PX = 44;

const WAVE_AMPLITUDE = 5;
const WAVE_LENGTH = 120; // matches the width of the wave tile in hub.css
const LANE_Y = 24; // vertical centre of the wake line inside the rail
const EASE_MS = 120; // lower feels tighter, higher feels floatier
const TAU = Math.PI * 2;

const waveY = (x) => WAVE_AMPLITUDE * Math.sin((TAU * x) / WAVE_LENGTH);
// Heading right, so a rising slope (y grows downwards) turns the bow clockwise.
const waveYaw = (x) =>
  Math.atan(((WAVE_AMPLITUDE * TAU) / WAVE_LENGTH) * Math.cos((TAU * x) / WAVE_LENGTH)) * (180 / Math.PI);

const eraOf = (year) => eras.find(({ entries }) => entries.some((e) => e.year === year));

// Fills whatever height a quiet season has left over, without adding any.
const SeasonPhoto = ({ year }) => {
  const { photo, alt } = eraOf(year);
  return (
    <figure className="log-photo">
      <img src={`/boat/hub/${photo}-640.webp`} width="640" height="480" loading="lazy" decoding="async" alt={alt} />
    </figure>
  );
};

const Contours = () => (
  <svg className="log-contours" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="1">
      <path d="M520 60c120-30 250 30 270 130s-70 190-190 200-240-50-250-150 50-155 170-180z" />
      <path d="M535 105c85-22 180 20 195 92s-50 135-135 142-170-35-178-106 34-110 118-128z" />
      <path d="M548 150c52-14 110 12 120 56s-31 83-83 87-104-21-109-65 21-67 72-78z" />
      <path d="M-40 380c70-50 200-60 280-10s90 150 10 190-240 30-300-30-50-110 10-150z" />
      <path d="M-5 420c45-32 128-38 180-6s58 96 6 122-154 19-192-19-32-71 6-97z" />
    </g>
  </svg>
);

const LogbookHub = () => {
  const count = timeline.length;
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
    boatRef.current.style.transform =
      `translate3d(${x.toFixed(2)}px, ${(LANE_Y + waveY(x)).toFixed(2)}px, 0) rotate(${(waveYaw(x) - 90).toFixed(2)}deg)`;
  };

  // Measure once up front, then only when the ruler changes size.
  useLayoutEffect(() => {
    const ruler = rulerRef.current;
    const s = sail.current;
    const measure = () => {
      s.width = ruler.clientWidth;
      tabRefs.current.forEach((el, i) => {
        el.style.setProperty("--gate-y", `${waveY(gateX(i)).toFixed(2)}px`);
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

  // Sail to the chosen season with exponential smoothing: identical at 60Hz and 120Hz.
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
    if (Math.abs(dx) > SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
      select(index + (dx < 0 ? 1 : -1));
    }
  };

  const positionOf = (i, before = "before", active = "active", after = "after") => {
    if (i === index) return active;
    return i < index ? before : after;
  };

  return (
    <>
      <div className="log" style={{ "--i": index, "--n": count }} data-reveal>
        <div ref={rulerRef} className="log-ruler" role="tablist" aria-label="Season" onKeyDown={onTabKey}>
          <div className="log-rail" aria-hidden="true">
            <div className="log-lane">
              <div ref={coverRef} className="log-lane-cover" />
            </div>
            <div ref={boatRef} className="log-boat">
              <span className="log-boat-halo" />
              <BoatMark className="log-boat-mark" />
            </div>
          </div>
          {timeline.map(({ year }, i) => (
            <button
              key={year}
              ref={(el) => { tabRefs.current[i] = el; }}
              type="button"
              role="tab"
              id={`log-tab-${year}`}
              aria-controls={`log-panel-${year}`}
              aria-selected={i === index}
              aria-label={String(year)}
              tabIndex={i === index ? 0 : -1}
              className="log-tab"
              data-state={positionOf(i, "passed", "current", "ahead")}
              onClick={() => select(i)}
            >
              <span className="log-gate" aria-hidden="true">
                <i className="log-buoy log-buoy-port" />
                <i className="log-buoy log-buoy-star" />
              </span>
              <span className="log-tab-short" aria-hidden="true">’{String(year).slice(2)}</span>
              <span className="log-tab-full" aria-hidden="true">{year}</span>
            </button>
          ))}
        </div>

        <div className="log-card" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <Contours />
          {/* All panels share one grid cell, so the tallest one sets the height. */}
          <div className="log-panels">
            {timeline.map(({ year, vehicle, report, events, devTimeline }, i) => (
              <section
                key={year}
                id={`log-panel-${year}`}
                role="tabpanel"
                aria-labelledby={`log-tab-${year}`}
                className="log-panel"
                data-state={positionOf(i)}
              >
                <div className="log-id">
                  <h3 className="log-year">{year}</h3>
                  <p className="log-vehicle">{vehicle}</p>
                </div>
                <div className="log-body">
                  {devTimeline ? (
                    <Season2026Summary>
                      <a
                        className="hub-link"
                        href={`#${DEV_TIMELINE_ID}`}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToAnchor(DEV_TIMELINE_ID, prefersReducedMotion());
                        }}
                      >
                        <span className="hub-link-text">See the full 2026 timeline</span>
                        <ArrowDown className="hub-link-arrow" size={16} aria-hidden="true" />
                      </a>
                    </Season2026Summary>
                  ) : events.length > 0
                    ? events.map((event) => <EventBlock key={event.title} {...event} />)
                    : <p className="log-empty">This season is documented in the technical report.</p>}
                  <div className="log-report"><ReportLink report={report} /></div>
                  {events.length === 0 && !devTimeline && <SeasonPhoto year={year} />}
                </div>
              </section>
            ))}
          </div>

          <div className="log-controls">
            <span className="log-count" aria-hidden="true">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
            <div className="log-arrows">
              <button type="button" className="log-arrow" onClick={() => select(index - 1)} disabled={index === 0} aria-label="Previous season">
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button type="button" className="log-arrow" onClick={() => select(index + 1)} disabled={index === count - 1} aria-label="Next season">
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2026 selected: the season's full timeline opens under the card */}
      {timeline[index].devTimeline && (
        <div className="mt-12 md:mt-16">
          <DevTimeline2026 level={3} />
        </div>
      )}
    </>
  );
};

export default LogbookHub;
