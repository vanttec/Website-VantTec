import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import SensorStage from "./SensorStage";
import CameraView from "./CameraView";
import { RememberArt } from "./illustrations";
import { perceptionSection as P } from "./content";

// The perception section of the overview. It copies the layout and the
// behavior of the "Seeing the road in multiple dimensions" section of the
// Waymo Driver page, measured at 1246 × 1058:
// - The stage (the boat seen from above) starts 100px under the section top,
//   at the full column width, and stays at the top of the screen while you
//   scroll. Over 80% of a screen height of scroll it shrinks to 60% of its
//   size, toward its right edge. At 72.5% of its size it stops showing each
//   sensor in turn and shows the sensor of the active tab.
// - The title and the text sit in the right part of the column, over the
//   stage. The stage comes to rest at the right, level with the text of the
//   active sensor on the left.
// - Under them, one tab per sensor. A tab sets the sensor on the stage, its
//   text, and the wide view of what it sees, with no animation.
// On a phone the stage does not move: the title, the text, the stage, the
// tabs, the wide view, and the text of the sensor follow one another.

const STAGE_ASPECT = 1010 / 722;
const REST_SCALE = 0.6;
const SWITCH_SCALE = 0.725;
// How far the stage moves sideways, as a fraction of the column width:
// negative is to the left. At full size it sits left of center, like the car
// on Waymo, so the boat clears the title. As it shrinks it moves to the right
// and comes to rest right of its place beside the sensor text, so the
// camera's cone ends about 60px short of the text.
const STAGE_SHIFT = { start: -0.038, rest: 0.1 };
const WIDE_ASPECT = 1015 / 360;
const VIEW_ASPECT = 640 / 400;
// As on Waymo, the wide view sticks out of the dark section into the white
// one under it by 10% of its height. A margin in percent is a part of the
// column width, so the overhang is 0.1 / WIDE_ASPECT of the width, 3.5%.
// Tailwind reads whole class names, so the classes below hold that value.
const OVERHANG = "md:-mb-[3.5%]";
const UNDER_OVERHANG = "md:pt-[3.5%]";

const names = Object.fromEntries(P.sensors.map((s) => [s.id, s.name]));

// The wide view of a sensor. The illustrations are 640 × 400, so the wide
// frame shows the middle band of a camera view. The map would lose its
// buoys in a band, so it keeps its whole height, in the middle of the frame,
// and fades out at its sides.
const View = ({ view, wide }) => {
  const reduce = useReducedMotion();
  // A real clip from the boat, for the team review. It fills the same frame
  // as the illustration and is cut to fit. The photo is its first image, and
  // it stays still with reduced motion.
  if (view.video || view.photo) {
    const fill = "absolute inset-0 h-full w-full object-cover";
    return (
      <div className="relative overflow-hidden bg-[#0B0E1A]" style={{ aspectRatio: wide ? WIDE_ASPECT : VIEW_ASPECT }}>
        {view.video && !reduce ? (
          <video src={view.video} poster={view.photo} className={fill} autoPlay muted loop playsInline preload="metadata" aria-label={view.alt} />
        ) : (
          <img src={view.photo} alt={view.alt} className={fill} loading="lazy" decoding="async" />
        )}
      </div>
    );
  }
  const art = view.kind === "map" ? <RememberArt /> : <CameraView stage={view.stage} title={view.alt} />;
  if (!wide) return art;
  // Every view, the INS map too, fills the width and is cut at the top and bottom.
  const top = 50 - 0.5 * (WIDE_ASPECT / VIEW_ASPECT) * 100;
  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: WIDE_ASPECT }}>
      <div className="absolute inset-x-0" style={{ top: `${top}%` }}>
        {art}
      </div>
    </div>
  );
};

const Tabs = ({ active, setActive }) => {
  const refs = useRef([]);
  const onKeyDown = (e) => {
    const n = P.sensors.length;
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (active + step + n) % n;
    setActive(next);
    refs.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label="Sensors" onKeyDown={onKeyDown} className="grid grid-cols-4 gap-2">
      {P.sensors.map((s, i) => (
        <button
          key={s.id}
          ref={(el) => (refs.current[i] = el)}
          type="button"
          role="tab"
          id={`sensor-tab-${s.id}`}
          aria-selected={i === active}
          aria-controls={`sensor-panel-${s.id}`}
          tabIndex={i === active ? 0 : -1}
          onClick={() => setActive(i)}
          className={`border-b-[2.4px] border-[#FEFEFE] py-2 text-left text-base text-[#FEFEFE] transition-opacity duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0165C5] md:py-4 md:text-xl ${
            i === active ? "opacity-100" : "opacity-40 [@media(hover:hover)]:hover:opacity-70"
          }`}
        >
          {s.name}
        </button>
      ))}
    </div>
  );
};

// The text of each sensor, stacked in one grid cell, so the cell keeps the
// height of the longest text and a tab change does not move the page.
const SensorTexts = ({ active, className = "" }) => (
  <div className={`grid ${className}`}>
    {P.sensors.map((s, i) => (
      <p
        key={s.id}
        aria-hidden={i !== active}
        className={`text-lg leading-7 text-[#E5E8EF] [grid-area:1/1] ${i === active ? "visible" : "invisible"}`}
      >
        {s.text}
      </p>
    ))}
  </div>
);

const PerceptionSection = () => {
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState("all");
  const area = useRef(null);
  const rail = useRef(null);
  const box = useRef(null);
  const text = useRef(null);
  const [railHeight, setRailHeight] = useState(0);

  // The rail ends where the stage must come to rest: the middle of the
  // shrunk stage level with the middle of the sensor text.
  const measure = useCallback(() => {
    if (!rail.current || !text.current) return;
    const h = rail.current.offsetWidth / STAGE_ASPECT;
    const railTop = rail.current.getBoundingClientRect().top;
    const t = text.current.getBoundingClientRect();
    const textMiddle = t.top + t.height / 2;
    // The stage shrinks around its middle: at rest its middle is h / 2 above
    // the bottom of the rail.
    setRailHeight(Math.max(textMiddle - railTop + h / 2, h));
  }, []);

  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area.current);
    return () => observer.disconnect();
  }, [measure]);

  // The scroll sets the size of the stage. The transform goes straight to
  // the element, so a scroll does not render React again.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!rail.current || !box.current) return;
      const vh = window.innerHeight;
      const stuck = -rail.current.getBoundingClientRect().top;
      const p = Math.min(Math.max((stuck - 0.06 * vh) / (0.8 * vh), 0), 1);
      const scale = 1 - (1 - REST_SCALE) * p;
      const shift = (STAGE_SHIFT.start + (STAGE_SHIFT.rest - STAGE_SHIFT.start) * p) * rail.current.offsetWidth;
      box.current.style.transform = `translateX(${shift}px) scale(${scale})`;
      setMode(scale <= SWITCH_SCALE ? "sensor" : "all");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const sensor = P.sensors[active];
  return (
    <>
      <section className="overflow-x-clip bg-[#1F233B] pb-24 pt-16 text-[#FEFEFE] md:pb-0 md:pt-0">
        <div className="mx-auto max-w-6xl px-6 md:px-12">
          <div ref={area} className="relative">
            {/* The rail of the stage, desktop only. */}
            <div ref={rail} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[100px] hidden md:block" style={{ height: railHeight }}>
              <div ref={box} className="sticky top-0 origin-right will-change-transform">
                <SensorStage sensor={mode === "all" ? "all" : sensor.id} names={names} />
              </div>
            </div>

            {/* The boat spans 42% to 58% of the stage, and the stage is as wide
                as this column and moved left by STAGE_SHIFT.start. As on Waymo,
                the text starts right of the boat with a gap of about 0.6 boat
                widths, so the boat stays clear of it. */}
            <div className="relative md:ml-[64%] md:pt-[278px]">
              <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[40px] md:leading-[44px]">{P.title}</h2>
              <p className="mt-6 text-lg leading-7 text-[#E5E8EF] md:mt-[240px]">{P.text}</p>
            </div>

            {/* On a phone the stage stands still between the text and the tabs. */}
            <SensorStage sensor={sensor.id} names={names} className="mt-10 md:hidden" />

            <div ref={text} className="relative hidden md:mt-[800px] md:block md:w-[45.5%]">
              <SensorTexts active={active} />
            </div>
          </div>

          {/* z-10 keeps the view over the white section where it sticks out. */}
          <div className={`relative z-10 mt-6 md:mt-[53px] ${OVERHANG}`}>
            <Tabs active={active} setActive={setActive} />
            {P.sensors.map((s, i) => (
              <div
                key={s.id}
                role="tabpanel"
                id={`sensor-panel-${s.id}`}
                aria-labelledby={`sensor-tab-${s.id}`}
                hidden={i !== active}
                className="md:mt-8"
              >
                <div className="relative -mx-6 md:hidden">
                  <View view={s.view} />
                </div>
                <div className="relative hidden md:block">
                  <View view={s.view} wide />
                  {/* The sensor name on the right edge, read from bottom to top. */}
                  <span aria-hidden="true" className="pointer-events-none absolute right-9 top-1/2 -translate-y-1/2 rotate-180 text-[63px] leading-none text-[#FEFEFE] [writing-mode:vertical-rl]">
                    {s.name}
                  </span>
                </div>
                <p className="mt-9 text-lg leading-7 text-[#E5E8EF] md:hidden">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The next section, white and empty for now. As on Waymo, the bottom of
          the wide view above sticks into it, and the link to the perception
          page is the first thing in it. */}
      <section className="bg-[#FEFEFE] pb-32 text-[#1F233B] md:min-h-[60svh]">
        <div className="mx-auto max-w-6xl px-6 md:px-12">
          <div className={UNDER_OVERHANG}>
            <div className="pt-10 text-center">
              <Link
                to={P.more.to}
                className="group inline-flex items-center gap-3 text-base text-[#1F233B] [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0165C5]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1F233B]/80">
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none [@media(hover:hover)]:group-hover:translate-x-0.5" strokeWidth={2} aria-hidden="true" />
                </span>
                {P.more.label}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default PerceptionSection;
