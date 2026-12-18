import { useEffect, useRef } from "react";

// The fusion tab: a ring of dots that breathes out of the boat and back in,
// rebuilt from the first half of the Compute clip of the Waymo "multiple
// dimensions" section, measured frame by frame. The second half of that
// clip, a line through the car to the front and the back, is left out,
// because a line through the boat looks like a planned route and belongs to
// the navigation and control section.
// - The dots sit on a fixed diagonal grid. They do not travel, so the pulse
//   reads as processing and not as a scan like the LiDAR.
// - One pulse lasts 1.1 s: the ring grows out in 0.45 s, holds for 0.3 s,
//   and pulls back into the boat in 0.35 s. A new pulse starts every 1.8 s,
//   the time between the two pulses of Waymo's clip.
// - The dots are largest just outside the boat and shrink to nothing at the
//   edge. They change from Principal blue near the boat to Neutral #CCEAFF at
//   the edge.
// All sizes are in the viewBox units of the stage (1010 × 722). Waymo's
// sizes are scaled by 0.822: 0.721 from its 1400 px video to the stage, and
// 1.14 because the boat is 16% of the stage width and Waymo's car is 14%.

const W = 1010;
const PERIOD = 1.8; // s
const START = 0.2; // s, when the first pulse starts
const RADIUS = 325; // the edge of the ring at full size
const STEP = 16; // half the distance between two dots of a row
const DOT = 5.75; // the radius of the largest dot

// The ring at full size, as a fraction u of RADIUS: the dots grow from
// u = 0.33 to u = 0.56, and shrink from u = 0.6 to nothing at u = 1.
const smooth = (a, b, x) => {
  const k = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return k * k * (3 - 2 * k);
};
const profile = (u) => {
  if (u >= 1) return 0;
  const fall = u < 0.6 ? 1 : Math.cos(((u - 0.6) / 0.4) * (Math.PI / 2));
  return smooth(0.33, 0.56, u) * fall;
};

// How far the ring has grown, from 0 to 1, at time x of a pulse, in s.
const RISE = 0.45;
const HOLD = 0.75;
const END = 1.1;
const grown = (x) => {
  if (x < 0 || x > END) return 0;
  if (x < RISE) return 0.2 + 0.8 * (1 - Math.cos((Math.PI * x) / RISE)) / 2;
  if (x < HOLD) return 1;
  return 1 - 0.9 * ((x - HOLD) / (END - HOLD));
};

// The dots of the grid inside the ring: (STEP * i, STEP * j) from the
// center, with i + j odd, as on Waymo.
const GRID = [];
const N = Math.ceil(RADIUS / STEP);
for (let i = -N; i <= N; i += 1) {
  for (let j = -N; j <= N; j += 1) {
    if ((i + j) % 2 === 0) continue;
    const x = i * STEP;
    const y = j * STEP;
    const r = Math.hypot(x, y);
    if (r < RADIUS) GRID.push({ x, y, r });
  }
}

// A brighter Principal blue, as in the LiDAR, then Neutral #CCEAFF.
const NEAR = [38, 118, 255];
const FAR = [204, 234, 255];
const color = (u) => {
  const k = smooth(0.5, 0.75, u);
  return NEAR.map((c, n) => Math.round(c + (FAR[n] - c) * k)).join(", ");
};

const draw = (ctx, width, center, t) => {
  const k = width / W;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const s = grown((t - START + PERIOD) % PERIOD);
  if (s <= 0) return;
  // A small ring also has small dots.
  const amp = smooth(0, 0.5, s);
  const edge = RADIUS * s;
  GRID.forEach((p) => {
    const u = p.r / edge;
    const d = DOT * amp * profile(u);
    if (d < 0.3) return;
    ctx.fillStyle = `rgb(${color(u)})`;
    ctx.beginPath();
    ctx.arc((center.x + p.x) * k, (center.y + p.y) * k, d * k, 0, Math.PI * 2);
    ctx.fill();
  });
};

// playing: the stage is on screen. reduce: the user asks for reduced motion,
// so the canvas shows the ring at full size, with no motion.
const STILL = START + 0.6;

const FusionPulse = ({ center, playing, reduce }) => {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    let frame = 0;
    const begin = performance.now();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      if (reduce || !playing) draw(ctx, el.width, center, STILL);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    if (playing && !reduce) {
      const tick = (now) => {
        draw(ctx, el.width, center, (now - begin) / 1000);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [center, playing, reduce]);

  return <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
};

export default FusionPulse;
