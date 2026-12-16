import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Reveal from "./Reveal";
import CourseScene from "./CourseScene";
import { hero } from "./content";
import boatSide from "../../assets/perception/boat-side.webp";
import { EYEBROW } from "./theme";

const EASE_OUT = [0.23, 1, 0.32, 1];

// Dotted LiDAR dome behind the side view of the boat.
const Dome = ({ animate }) => {
  const id = useId().replace(/:/g, "");
  return (
    <motion.svg
      viewBox="0 0 200 200"
      className="absolute left-1/2 top-[-22%] h-[100%]"
      style={{ x: "-50%" }}
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={animate ? { opacity: [0.45, 1], scale: [0.96, 1.02] } : { opacity: 0.75, scale: 1 }}
      transition={animate ? { duration: 1.8, ease: "easeInOut", repeat: Infinity, repeatType: "mirror", delay: 0.9 } : { duration: 0.6 }}
    >
      <defs>
        <pattern id={`dots-${id}`} width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="3.5" cy="3.5" r="1.6" fill="#0165C5" />
        </pattern>
        <radialGradient id={`fade-${id}`}>
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`mask-${id}`}>
          <circle cx="100" cy="100" r="100" fill={`url(#fade-${id})`} />
        </mask>
      </defs>
      <circle cx="100" cy="100" r="100" fill={`url(#dots-${id})`} mask={`url(#mask-${id})`} />
    </motion.svg>
  );
};

// Hero: an intro on the water, then the boat's name and its side view.
// Like the Waymo page, the intro plays again each time the hero comes back
// into view after it left the screen completely.
const Hero = () => {
  const reduce = useReducedMotion();
  // intro: the scene plays. title: the name shows. waiting: off screen, reset.
  const [phase, setPhase] = useState(reduce ? "title" : "intro");
  const [runId, setRunId] = useState(0);
  const [sceneVisible, setSceneVisible] = useState(false);
  const sectionRef = useRef(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    if (reduce) setPhase("title");
  }, [reduce]);

  useEffect(() => {
    if (reduce || !sectionRef.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          // Reset while nobody can see it, so the next visit starts clean.
          setSceneVisible(false);
          setPhase("waiting");
        } else if (entry.intersectionRatio >= 0.4 && phaseRef.current === "waiting") {
          setRunId((n) => n + 1);
          setPhase("intro");
        }
      },
      { threshold: [0, 0.4] }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [reduce]);

  const onReady = useCallback(() => setSceneVisible(true), []);
  const onFadeOut = useCallback(() => setSceneVisible(false), []);
  const onEnd = useCallback(() => setPhase("title"), []);

  const showTitle = phase === "title";
  // Hiding happens off screen, so it is instant; showing gets the full motion.
  const hideNow = { duration: 0 };

  return (
    <>
      <section
        ref={sectionRef}
        className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#FEFEFE] text-[#01072E]"
      >
        {!reduce && (
          <div
            className="absolute inset-0 transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ opacity: sceneVisible ? 1 : 0 }}
          >
            <CourseScene playing={phase === "intro"} runId={runId} onReady={onReady} onFadeOut={onFadeOut} onEnd={onEnd} />
          </div>
        )}

        <div className="relative mx-auto flex h-full max-w-6xl flex-col justify-center px-6 pt-16 md:px-12">
          <motion.h1
            className="pb-2 text-6xl font-bold leading-[1.1] tracking-tight md:text-8xl lg:text-[8.5rem]"
            initial={reduce ? { opacity: 0 } : { opacity: 0.3, clipPath: "inset(-20% 100% -20% 0%)" }}
            animate={
              showTitle
                ? { opacity: 1, clipPath: "inset(-20% 0% -20% 0%)" }
                : reduce
                  ? { opacity: 0 }
                  : { opacity: 0.3, clipPath: "inset(-20% 100% -20% 0%)" }
            }
            transition={showTitle ? { duration: reduce ? 0.5 : 1.1, ease: EASE_OUT } : hideNow}
          >
            {hero.name}
          </motion.h1>

          <motion.div
            className="relative ml-auto mt-4 h-[200px] w-full max-w-[560px] md:mr-[8%] md:h-[280px]"
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={showTitle ? { opacity: 1, y: 0 } : { opacity: 0, y: reduce ? 0 : 16 }}
            transition={showTitle ? { duration: 0.8, ease: EASE_OUT, delay: reduce ? 0 : 0.25 } : hideNow}
          >
            {showTitle && <Dome animate={!reduce} />}
            {/* Soft shadow on the water under the hulls, drawn like the scene's shadows. */}
            <div
              className="absolute bottom-[3%] left-[6%] right-[4%] h-[16%] bg-[radial-gradient(closest-side,rgba(1,7,46,0.3),rgba(1,7,46,0))]"
              aria-hidden="true"
            />
            <img
              src={boatSide}
              alt="The V-TEC S-IV boat seen from the side"
              className="absolute inset-0 h-full w-full object-contain object-bottom"
              decoding="async"
            />
          </motion.div>
        </div>
      </section>

      <section className="bg-[#01072E] px-6 pb-12 pt-8 text-[#FEFEFE] md:px-12">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className={EYEBROW}>{hero.eyebrow}</p>
          <h2 className="mt-6 text-4xl font-bold leading-tight md:text-6xl">{hero.title}</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#E5E8EF]">{hero.text}</p>
        </Reveal>
        <Reveal delay={0.15}>
          <ul className="mx-auto mt-10 flex max-w-4xl flex-wrap justify-center gap-3" aria-label="ROS 2 topics of the perception stack">
            {hero.topics.map((t) => (
              <li key={t} className="rounded-full border border-[#CCEAFF]/30 bg-[#23447F]/40 px-4 py-1.5 font-mono text-xs text-[#CCEAFF]">
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>
    </>
  );
};

export default Hero;
