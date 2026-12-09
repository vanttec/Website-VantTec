import { useEffect, useState } from "react";
import { OPEN_HOUSE, getOpenHouseState } from "../../config/openHouse";
import { boat, submarine, sdv, swarm, uav, humanoid } from "../../assets";

// The six projects, left → right, built from the real project assets rather
// than a flattened collage image: true colors, stays sharp at any size, and
// follows along if a project photo is ever swapped.
const STRIPS = [
  [boat, "50% 50%"],
  [submarine, "50% 50%"],
  [sdv, "50% 50%"],
  [swarm, "50% 50%"],
  [uav, "50% 50%"],
  [humanoid, "50% 30%"],
];

// Slanted strips: the parent is skewed (so the cut is diagonal) and the image
// inside is counter-skewed, which keeps the photo itself upright.
const renderCollage = (blurred) => (
  <span
    aria-hidden="true"
    className="absolute inset-0 overflow-hidden"
    style={{
      // Countdown blurs the photo so the numbers are the focus; live goes
      // sharp, so the projects "come into focus" when the stream starts.
      // scale hides the soft edges the blur leaves at the borders.
      // The mild tone-down stands in for the pre-toned collage the spec
      // assumed — the raw project assets are brighter and more saturated.
      filter: blurred
        ? "blur(4px) saturate(0.9) brightness(0.95)"
        : "saturate(0.9) brightness(0.95)",
      transform: blurred ? "scale(1.04)" : undefined,
    }}
  >
    {/* overshoots both sides so the slant never leaves a gap at the edges */}
    <span
      className="absolute inset-y-0 flex"
      style={{ left: "-7%", right: "-7%", width: "114%" }}
    >
      {STRIPS.map(([src, pos], i) => (
        <span
          key={i}
          className="relative flex-1 overflow-hidden"
          style={{ transform: "skewX(-8deg)" }}
        >
          <span
            className="absolute"
            style={{
              inset: "-25%",
              transform: "skewX(8deg)",
              backgroundImage: `url(${src})`,
              backgroundSize: "cover",
              backgroundPosition: pos,
            }}
          />
        </span>
      ))}
    </span>
  </span>
);

const START = new Date(OPEN_HOUSE.start).getTime();
const pad = (n) => String(n).padStart(2, "0");

// Site's small-label style (same as "COMPETING GLOBALLY" / "NEW PROJECT")
const labelStyle = {
  margin: 0,
  fontFamily: "'Urbanist', sans-serif",
  fontWeight: 400,
  fontSize: "14px",
  lineHeight: "20px",
  letterSpacing: "1.4px",
  textTransform: "uppercase",
  color: "rgba(255,255,255,0.6)",
};

// Text sitting on top of the photos: a shadow keeps it legible no matter which
// strip ends up behind it.
const onPhoto = { textShadow: "0 2px 14px rgba(1,6,31,0.9)" };

const OpenHouseLive = () => {
  const [now, setNow] = useState(() => Date.now());

  // Tick every second: updates the countdown and flips the state at
  // start/end without needing a reload.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const state = getOpenHouseState(now);
  const isReplay = state === "ended" && OPEN_HOUSE.afterEvent === "replay";

  // After the event: hide entirely unless configured to show the replay.
  if (state === "ended" && !isReplay) return null;

  const isLive = state === "live";
  const showRedBox = isLive || isReplay;

  const left = Math.max(0, START - now);
  const units = [
    [Math.floor(left / 86400000), "Days"],
    [Math.floor(left / 3600000) % 24, "Hrs"],
    [Math.floor(left / 60000) % 60, "Min"],
    [Math.floor(left / 1000) % 60, "Sec"],
  ];

  const boxBase = {
    borderRadius: "28px",
    // fallback colour, visible only while the project photos load
    background: "linear-gradient(160deg, #1a2f86 0%, #08113f 100%)",
  };

  // Countdown gets the stronger shade because the numbers need contrast;
  // live is lighter so the projects show through and the red badge pops.
  const shade = showRedBox
    ? "radial-gradient(60% 60% at 50% 50%, rgba(1,6,31,0.08) 0%, rgba(1,6,31,0.40) 100%)"
    : "linear-gradient(180deg, rgba(1,6,31,0.38) 0%, rgba(1,6,31,0.55) 100%)";

  const layers = (
    <>
      {renderCollage(!showRedBox)}
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{ background: shade }}
      />
    </>
  );
  const boxState = showRedBox
    ? {
        border: "2px solid #e5243b",
        boxShadow:
          "0 0 0 6px rgba(229,36,59,0.12), 0 0 120px rgba(229,36,59,0.35)",
      }
    : {
        border: "1px solid rgba(255,255,255,0.18)",
        boxShadow: "0 0 120px rgba(90,140,255,0.35)",
      };

  const badge = (
    <>
      <span
        className="inline-flex items-center gap-3 rounded-[18px] px-6 py-3 sm:px-[30px] sm:py-[14px]"
        style={{
          background: "#e5243b",
          boxShadow: "0 8px 32px rgba(229,36,59,0.45)",
          fontFamily: "'Urbanist', sans-serif",
          fontWeight: 800,
          fontSize: "22px",
          letterSpacing: "0.18em",
          color: "#fff",
        }}
      >
        {!isReplay && (
          <span className="w-3 h-3 rounded-full bg-white shrink-0" />
        )}
        {isReplay ? "WATCH THE REPLAY" : "LIVE"}
      </span>
      <span
        className="text-white text-base"
        style={{ fontFamily: "'Raleway', sans-serif", fontWeight: 500, ...onPhoto }}
      >
        Watch on YouTube
      </span>
    </>
  );

  return (
    <section
      id="open-house"
      // extra top padding: the navbar is fixed and covers the first ~96px
      className="relative z-10 w-full px-4 sm:px-8 md:px-16 pt-36 md:pt-44 pb-20 md:pb-28 flex flex-col items-center text-center"
      style={{
        background:
          "radial-gradient(70% 60% at 50% 58%, #13268a 0%, #050f45 55%, #01061f 100%)",
        gap: "28px",
      }}
    >
      {/* Top line */}
      <p
        style={{
          ...labelStyle,
          color: showRedBox ? "#ff8a96" : "rgba(255,255,255,0.6)",
        }}
        className="flex flex-wrap items-center justify-center gap-x-2 max-w-full"
      >
        {showRedBox && (
          <span
            className="inline-block rounded-full shrink-0"
            style={{ width: "9px", height: "9px", background: "#ff4d5e" }}
          />
        )}
        {/* own element so it can wrap instead of overflowing on narrow phones */}
        <span className="min-w-0">
          {showRedBox
            ? "Live now · Winter Open House"
            : "Winter Open House · Wed, Dec 9 · 4:30–6:00 PM"}
        </span>
      </p>

      {/* Headline */}
      <h2
        className="text-white uppercase"
        style={{
          fontFamily: "'Urbanist', sans-serif",
          fontWeight: 800,
          fontSize: "clamp(40px, 9vw, 96px)",
          lineHeight: 1,
          margin: 0,
        }}
      >
        Where we navigated
      </h2>

      {/* Video box */}
      {showRedBox ? (
        <a
          // while live, prefer the channel URL: it resolves to whatever is
          // actually streaming, even if OBS published a different video id
          href={
            isLive
              ? OPEN_HOUSE.liveUrl || OPEN_HOUSE.youtubeUrl
              : OPEN_HOUSE.youtubeUrl
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label={
            isReplay
              ? "Watch the Open House replay on YouTube"
              : "Watch the Open House live on YouTube"
          }
          className="relative overflow-hidden w-full max-w-[800px] aspect-video flex items-center justify-center transition-transform duration-300 hover:scale-[1.01]"
          style={{ ...boxBase, ...boxState }}
        >
          {layers}
          <span className="relative z-10 flex flex-col items-center gap-[14px]">
            {badge}
          </span>
        </a>
      ) : (
        <div
          className="relative overflow-hidden w-full max-w-[800px] aspect-video flex items-center justify-center"
          style={{ ...boxBase, ...boxState }}
        >
          {layers}
          <div
            className="relative z-10 flex flex-col items-center"
            style={{ gap: "22px" }}
          >
            <p style={{ ...labelStyle, ...onPhoto }}>Doors open in</p>
            <div className="flex items-start justify-center gap-2 sm:gap-[18px]">
            {units.map(([value, unitLabel]) => (
              <div
                key={unitLabel}
                className="flex flex-col items-center gap-1 w-[70px] sm:w-[104px] py-4 rounded-[18px]"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.16)",
                }}
              >
                <span
                  className="text-white"
                  style={{
                    fontFamily: "'Urbanist', sans-serif",
                    fontWeight: 800,
                    fontSize: "clamp(30px, 7vw, 48px)",
                    lineHeight: 1,
                    ...onPhoto,
                  }}
                >
                  {pad(value)}
                </span>
                <span style={{ ...labelStyle, ...onPhoto }}>{unitLabel}</span>
              </div>
            ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default OpenHouseLive;
