import { useEffect, useRef } from 'react';
import { BoatMark, EventBlock, Photo, TdrLink } from './parts';
import { Season2026Summary } from './Season2026';
import { seasons } from '../../../content/roboboat2027/history';
import { clamp, prefersReducedMotion, useScrollFrame } from './useHubMotion';

// Option A · Course. The boat sails a wake line through one buoy gate per year.
// 2026 links to the full season on the boat's own page.

const WAVE_AMPLITUDE = 5;
const WAVE_LENGTH = 120; // height of the wave tile in history.css
const GATE_OFFSET = 24; // vertical centre of each stop's heading
const ANCHOR = 0.6; // the boat sits at 60% of the viewport height
const EASE_MS = 90; // lower feels tighter, higher feels floatier
const TAU = Math.PI * 2;

const waveX = (y) => WAVE_AMPLITUDE * Math.sin((TAU * y) / WAVE_LENGTH);

const stops = seasons;

/** One buoy gate: red to port, green to starboard. */
const Gate = () => (
  <span className="course-gate" aria-hidden="true">
    <span className="course-buoy course-buoy-port" />
    <span className="course-buoy course-buoy-star" />
  </span>
);

const YearStop = ({ season }) => (
  <div className="flex flex-col gap-6" data-reveal>
    <h3 className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
      <span className="font-display text-m-h2 md:text-h2 text-text transition-colors duration-hover ease-sea group-data-[state=ahead]:text-border-strong">
        {season.year}
      </span>
      <span className="font-mono text-[13px] text-muted">{season.vehicle}</span>
    </h3>

    <div className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-8 items-start">
      <Photo photo={season.photo} className="md:order-2" sizes="(min-width: 1280px) 320px, (min-width: 768px) 40vw, 100vw" />
      <div className="flex flex-col gap-6 md:order-1 min-w-0">
        {season.events.map((event) => (
          <EventBlock key={event.title} {...event} />
        ))}
        {season.devTimeline && <Season2026Summary />}
        <TdrLink year={season.year} href={season.tdr} />
      </div>
    </div>
  </div>
);

const CourseHub = () => {
  const listRef = useRef(null);
  const railRef = useRef(null);
  const coverRef = useRef(null);
  const boatRef = useRef(null);
  const readRefs = useRef({});
  const stopRefs = useRef([]);
  const state = useRef({ top: 0, vh: 0, gates: [], end: 0, position: null, active: -1 });

  // Scroll changes go straight to the DOM, and only when the gate changes,
  // so React never re-renders while you scroll.
  const setActive = (index) => {
    const s = state.current;
    if (index === s.active) return;
    s.active = index;

    stopRefs.current.forEach((el, i) => {
      el.dataset.state = i < index ? 'passed' : i === index ? 'current' : 'ahead';
    });
    const { year, vehicle } = stops[Math.max(index, 0)];
    const r = readRefs.current;
    if (r.year.textContent !== String(year)) {
      r.year.textContent = year;
      r.sub.textContent = vehicle;
      // Restart the 200ms swap fade (guide §6, same as the tab swap).
      r.box.classList.remove('swap-in');
      void r.box.offsetWidth;
      r.box.classList.add('swap-in');
    }
  };

  // Reduced motion: no boat, every gate already passed.
  useEffect(() => {
    if (!prefersReducedMotion()) return;
    stopRefs.current.forEach((el) => { el.dataset.state = 'passed'; });
  }, []);

  useScrollFrame(listRef, {
    measure(top, vh) {
      const s = state.current;
      s.top = top;
      s.vh = vh;
      s.gates = stopRefs.current.map((el) => el.offsetTop + GATE_OFFSET);
      s.end = s.gates[s.gates.length - 1];
      railRef.current.style.height = `${s.end}px`;
      stopRefs.current.forEach((el, i) => {
        el.style.setProperty('--gate-x', `${waveX(s.gates[i]).toFixed(2)}px`);
      });
    },
    frame(scrollY, dt) {
      const s = state.current;
      const target = clamp(scrollY + s.vh * ANCHOR - s.top, 0, s.end);
      if (s.position === null) s.position = target;

      // Exponential smoothing: the same feel at 60Hz and 120Hz.
      s.position += (target - s.position) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(target - s.position) < 0.25) s.position = target;
      const y = s.position;

      // The bright line never changes. An opaque cover slides off it instead.
      coverRef.current.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      boatRef.current.style.transform = `translate3d(${waveX(y).toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

      let index = -1;
      while (index + 1 < s.gates.length && s.gates[index + 1] <= y + 1) index += 1;
      setActive(index);

      return s.position !== target;
    },
  });

  const first = stops[0];

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] xl:gap-6">
      {/* What the boat is passing. Decorative: the same text is in the list. */}
      <aside className="hidden xl:block motion-reduce:xl:hidden" aria-hidden="true">
        <div ref={(el) => { readRefs.current.box = el; }} className="sticky top-32 flex flex-col gap-2">
          <p ref={(el) => { readRefs.current.year = el; }} className="font-display text-h1 text-text tabular-nums">
            {first.year}
          </p>
          <p ref={(el) => { readRefs.current.sub = el; }} className="font-mono text-[13px] text-muted">
            {first.vehicle}
          </p>
        </div>
      </aside>

      <ol ref={listRef} className="relative min-w-0">
        <li className="course-rail-holder" aria-hidden="true">
          <div ref={railRef} className="course-rail">
            <div ref={coverRef} className="course-rail-cover" />
          </div>
          <div ref={boatRef} className="course-boat">
            <BoatMark className="block w-full h-full" />
          </div>
        </li>

        {stops.map((season, i) => (
          <li
            key={season.year}
            ref={(el) => { stopRefs.current[i] = el; }}
            data-state="ahead"
            className="group relative pl-12 md:pl-14 pb-18 md:pb-24 last:pb-0"
          >
            <Gate />
            <YearStop season={season} />
          </li>
        ))}
      </ol>
    </div>
  );
};

export default CourseHub;
