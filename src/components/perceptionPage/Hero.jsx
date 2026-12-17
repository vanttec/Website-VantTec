import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import CourseScene from "./CourseScene";
import LidarDome from "./LidarDome";
import Overview from "./Overview";
import { hero } from "./content";
import BoatCloseup from "./BoatCloseup";
import boatFlat from "../../assets/perception/boat-side-flat.webp";
import { HERO_TITLE_FONT } from "./theme";

// The CSS "ease" curve, which the Waymo hero uses for its entrances.
const CSS_EASE = [0.25, 0.1, 0.25, 1];

// The title before it enters: 100px to the left, clear, and covered.
const TITLE_HIDDEN = { opacity: 0, x: -100, clipPath: "inset(-20% 100% -20% 0%)" };

// The hero boat: the render seen straight from the side, like the Waymo car.
// aspect is the image's width over its height. lidar is the center of the
// LiDAR head, as a fraction of the image across and down, measured on the
// image: the scan dome is centered there.
const BOAT = { src: boatFlat, aspect: 1275 / 457, lidar: [0.388, 0.092] };

// How far down the page, in CSS pixels, a scroll skips the intro.
const SKIP_SCROLL = 24;

// Hero: an intro on the water, then the boat's name and its side view.
// It works like the Waymo page: a scroll down during the intro skips it and
// shows the title at once, and a scroll back up to the very top of the page
// plays the intro again from the start.
const Hero = () => {
  const reduce = useReducedMotion();
  // intro: the scene plays. title: the name and the side view show.
  const [phase, setPhase] = useState(reduce ? "title" : "intro");
  const [runId, setRunId] = useState(0);
  const [sceneVisible, setSceneVisible] = useState(false);
  // True when a scroll skipped the intro. Then, as on Waymo, the title shows
  // 500px lower than after an intro that played to its end.
  const [skipped, setSkipped] = useState(false);
  const boat = BOAT;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    if (reduce) setPhase("title");
  }, [reduce]);

  useEffect(() => {
    if (reduce) return undefined;
    // True once the page left the top, so the next return to the top replays.
    let leftTop = false;
    const check = (initial) => {
      const y = window.scrollY;
      if (y > SKIP_SCROLL) {
        leftTop = true;
        if (phaseRef.current === "intro") {
          setSceneVisible(false);
          setSkipped(!initial);
          setPhase("title");
        }
      } else if (y <= 0 && leftTop) {
        leftTop = false;
        setSceneVisible(false);
        setSkipped(false);
        setRunId((n) => n + 1);
        setPhase("intro");
      }
    };
    const onScroll = () => check(false);
    // A page that opens below the top, such as after a reload, starts on the
    // title in its normal place: that is not a skip.
    check(true);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduce]);

  const onReady = useCallback(() => setSceneVisible(true), []);
  const onFadeOut = useCallback(() => setSceneVisible(false), []);
  const onEnd = useCallback(() => setPhase("title"), []);

  const showTitle = phase === "title";
  // The title hides at once when the intro replays; showing gets the full motion.
  const hideNow = { duration: 0 };

  return (
    <>
      <section className="relative overflow-hidden bg-[#FEFEFE] text-[#01072E]">
        {/* The intro plays in the first screen of the page. */}
        {!reduce && (
          <div
            className="absolute inset-x-0 top-0 h-[100svh] min-h-[620px] transition-opacity duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ opacity: sceneVisible ? 1 : 0 }}
          >
            <CourseScene playing={phase === "intro"} runId={runId} onReady={onReady} onFadeOut={onFadeOut} onEnd={onEnd} />
          </div>
        )}

        {/* The title, the boat and the overview sit on the navigation bar's
            grid: the same side insets and the same 1280px wide center column,
            so both margins are equal. The title holds the left edge of the
            column and the scan dome holds the right edge. As on the Waymo
            page, the title's line starts 58px above the middle of the screen
            and is 1.2 times its size tall, the boat overlaps it, and the
            overview follows 200px under the boat. */}
        <div className="relative px-4 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl pt-[calc(42svh-60px)] md:pt-[calc(50svh-58px)]">
            {/* After a skip, Waymo keeps 500px above its title, so the title
                shows under the place where the intro played. It stays until
                the intro replays. On a phone the space is at most 55% of the
                screen height. */}
            {skipped && <div className="h-[min(500px,55svh)]" aria-hidden="true" />}
            {/* Waymo's title entrance, read from its CSS: in 1s with the CSS
                ease curve, the title slides in from 100px to the left and fades
                in over the first half, while a cover over it shrinks to the
                right, so the text appears from left to right as it moves. */}
            <motion.h1
              className={`whitespace-nowrap text-[15vw] leading-none md:text-[clamp(3.5rem,9.4vw,8.4375rem)] md:leading-[1.2] ${HERO_TITLE_FONT}`}
              initial={reduce ? { opacity: 0 } : TITLE_HIDDEN}
              animate={showTitle ? { opacity: 1, x: 0, clipPath: "inset(-20% 0% -20% 0%)" } : reduce ? { opacity: 0 } : TITLE_HIDDEN}
              transition={
                showTitle
                  ? reduce
                    ? { duration: 0.5, ease: CSS_EASE }
                    : { duration: 1, ease: CSS_EASE, opacity: { duration: 0.5, ease: CSS_EASE } }
                  : hideNow
              }
            >
              {hero.name}
            </motion.h1>

            {/* The boat, W wide, faces left like the Waymo car. The dome
                around it is 1.2 W wide and centered on the LiDAR head (BOAT),
                so it reaches about 0.2 W past the boat's left side and 0.57 W
                above the boat.
                Margins are fractions of the column width. With W = 39% the
                dome fills the right half of the column: it ends at the
                column's right edge (0.8%). The boat's top sits 6% of the
                column (77px at 1280px) under the title, where the Waymo car's
                roof sits. On a phone, W = 70% and the dome is centered in the
                column (20.6%).
                Like the Waymo car, the boat enters from 100px to the right
                and fades in over 1s, at the same time as the title. */}
            <motion.div
              className="relative ml-[20.6%] mt-[44%] w-[70%] md:ml-auto md:mr-[0.8%] md:mt-[6%] md:w-[39%]"
              style={{ aspectRatio: boat.aspect }}
              initial={{ opacity: 0, x: reduce ? 0 : 100 }}
              animate={showTitle ? { opacity: 1, x: 0 } : { opacity: 0, x: reduce ? 0 : 100 }}
              transition={showTitle ? { duration: reduce ? 0.5 : 1, ease: CSS_EASE } : hideNow}
            >
              {/* The scan leaves the center of the LiDAR head. Its radius is
                  0.6 boat widths, as on Waymo. */}
              {showTitle && (
                <LidarDome
                  animate={!reduce}
                  className="absolute aspect-square w-[120%] -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${boat.lidar[0] * 100}%`, top: `${boat.lidar[1] * 100}%` }}
                />
              )}
              {/* Soft shadow on the water under the hulls, drawn like the scene's shadows. */}
              <div
                className="absolute bottom-[-4%] left-[2%] right-[2%] h-[16%] bg-[radial-gradient(closest-side,rgba(1,7,46,0.3),rgba(1,7,46,0))]"
                aria-hidden="true"
              />
              <img
                src={boat.src}
                alt="The V-TEC S-IV boat seen from the side"
                className="absolute inset-0 h-full w-full object-contain"
                decoding="async"
              />
            </motion.div>

            {/* As on Waymo, everything under the title stays hidden while the
                intro plays and shows at once, with no animation, when the
                title enters. visibility, not opacity, so the hidden play
                button cannot take focus. */}
            <div className={showTitle ? "" : "invisible"}>
              <Overview />
              <BoatCloseup />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
