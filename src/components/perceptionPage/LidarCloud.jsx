import { useEffect, useRef } from "react";

// The LiDAR around the boat as a cloud of points on a canvas, rebuilt from
// the LiDAR clip of the Waymo "multiple dimensions" section, studied frame
// by frame, with one change: the outer ring starts with the near waves
// instead of after them. The loop lasts 5 s with three waves of points:
// 1. Front and back (0.3 s to 1.55 s): two wedges of points go out ahead of
//    the bow and behind the stern.
// 2. Sides (1.3 s to 2.45 s): two wedges go out to port and to starboard,
//    to the same radius as the front and back wedges.
// 3. The outer ring (0.25 s to 4 s): points go out in every direction, from
//    the edge of the near waves to a ring about 2.2 boat lengths away. A
//    sweep turns clockwise at 280° each second: the points that it just
//    passed are bright and fade behind it, then about 1/7 of the circle
//    cannot be seen at all, and the rest of the ring, up to the front of
//    the sweep, stays faint.
// From 4 s to 5 s the stage stays empty. In every wave each point moves
// outward, and slows down, until it reaches the edge of its wave, so the
// points pile up at the edge and the inside of a wave stays sparse. Each
// wave keeps sending out points while it lasts, so points are always moving.
// All sizes are in the viewBox units of the stage (1010 × 722).

const W = 1010;
const LOOP = 5; // s
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;

// The bow points left (180°), the stern right (0°). Angles grow clockwise,
// as on a screen.
// from: the radius where a point appears. The outer ring starts where the
// near waves end, and it sends out points for its whole life, so some of its
// points are always moving.
const WAVES = [
  { dirs: [180 * DEG, 0], half: 55 * DEG, radius: 185, from: 0, count: 400, launch: [0.25, 1.25], travel: 0.7, fade: [1.25, 1.55] },
  { dirs: [270 * DEG, 90 * DEG], half: 50 * DEG, radius: 185, from: 0, count: 300, launch: [1.3, 2.2], travel: 0.7, fade: [2.1, 2.45] },
  { ring: true, radius: 325, from: 185, count: 2400, launch: [0.25, 3.5], travel: 1.1, fade: [3.45, 4.0] },
];

// The sweep of the outer ring: its angle at 2.5 s is 45°, and it turns
// 280° each second.
const SWEEP = { at: 2.5, angle: 45 * DEG, speed: 280 * DEG };

// A brighter Principal blue (#0165C5), so the small points read on #01072E.
const RGB = "38, 118, 255";
const LEVELS = 24; // the points are drawn in this many brightness levels

// A fixed random sequence, so the cloud is the same on every visit.
const random = (() => {
  let seed = 11;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
})();

const lerp = (a, b, x) => a + (b - a) * x;
const clamp = (x) => Math.min(Math.max(x, 0), 1);
const easeOut = (x) => 1 - (1 - x) ** 2;

// Each wave keeps, for every point: its direction (cos, sin, angle), the
// radius where it stops, the time it leaves the boat, its brightness and
// its size.
const build = (wave) => {
  const n = wave.ring ? wave.count : wave.count * wave.dirs.length;
  const p = {
    n,
    angle: new Float32Array(n),
    cos: new Float32Array(n),
    sin: new Float32Array(n),
    stop: new Float32Array(n),
    start: new Float32Array(n),
    glow: new Float32Array(n),
    size: new Float32Array(n),
  };
  for (let i = 0; i < n; i += 1) {
    let a;
    if (wave.ring) a = random() * TAU;
    else a = wave.dirs[i % wave.dirs.length] + (random() * 2 - 1) * wave.half;
    a = ((a % TAU) + TAU) % TAU;
    p.angle[i] = a;
    p.cos[i] = Math.cos(a);
    p.sin[i] = Math.sin(a);
    // Most points stop in a thin band at the edge of the wave.
    p.stop[i] = wave.radius * (1 - 0.07 * random() ** 2);
    p.start[i] = lerp(wave.launch[0], wave.launch[1], random());
    p.glow[i] = 0.55 + 0.45 * random();
    p.size[i] = 0.8 + random() * 0.7; // in stage units, so a point shrinks with the stage
  }
  return p;
};

const POINTS = WAVES.map(build);

const sweepAngle = (t) => SWEEP.angle + SWEEP.speed * (t - SWEEP.at);

// Brightness of a point of the outer ring, from the angle behind the sweep,
// as measured on Waymo's clip:
// - 0° to 150° behind: the part that the sweep just passed. It ramps up over
//   the first 7°, so the front of the sweep has no hard edge, then fades.
// - 150° to 200° behind (about 1/7 of the circle): nothing can be seen.
// - 200° to 360° behind, which is also just ahead of the sweep: faint.
const LEAD = 7 * DEG;
const BRIGHT_END = 150 * DEG;
const GAP_END = 200 * DEG;
const SOFT = 25 * DEG;
const FAINT = 0.22;

const sweepLight = (behind) => {
  if (behind < BRIGHT_END) {
    const fall = 0.3 + 0.7 * Math.exp(-behind / (70 * DEG));
    return fall * clamp(behind / LEAD) * clamp((BRIGHT_END - behind) / SOFT);
  }
  if (behind < GAP_END) return 0;
  return FAINT * clamp((behind - GAP_END) / (30 * DEG));
};

const draw = (ctx, width, center, t) => {
  const k = width / W;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const buckets = Array.from({ length: LEVELS }, () => []);
  const sweep = sweepAngle(t);

  WAVES.forEach((wave, w) => {
    const fadeIn = clamp((t - wave.launch[0]) / 0.15);
    const fadeOut = 1 - clamp((t - wave.fade[0]) / (wave.fade[1] - wave.fade[0]));
    const envelope = fadeIn * fadeOut;
    if (envelope <= 0) return;
    const p = POINTS[w];
    for (let i = 0; i < p.n; i += 1) {
      const moved = (t - p.start[i]) / wave.travel;
      if (moved <= 0) continue;
      let light = envelope * p.glow[i];
      if (wave.ring) {
        let behind = sweep - p.angle[i];
        behind -= Math.floor(behind / TAU) * TAU;
        light *= sweepLight(behind);
      }
      const level = Math.min(LEVELS - 1, Math.floor(light * LEVELS));
      if (level <= 0) continue;
      const r = wave.from + (p.stop[i] - wave.from) * easeOut(clamp(moved));
      const s = Math.max(1, p.size[i] * k);
      buckets[level].push((center.x + r * p.cos[i]) * k - s / 2, (center.y + r * p.sin[i]) * k - s / 2, s);
    }
  });

  ctx.fillStyle = `rgb(${RGB})`;
  buckets.forEach((pts, level) => {
    if (!pts.length) return;
    ctx.globalAlpha = (level + 0.5) / LEVELS;
    for (let j = 0; j < pts.length; j += 3) ctx.fillRect(pts[j], pts[j + 1], pts[j + 2], pts[j + 2]);
  });
  ctx.globalAlpha = 1;
};

// playing: the stage is on screen. reduce: the user asks for reduced motion,
// so the canvas shows one still frame of the outer ring, with no motion.
const STILL = 2.6;

const LidarCloud = ({ center, playing, reduce }) => {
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
        draw(ctx, el.width, center, ((now - begin) / 1000) % LOOP);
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

export default LidarCloud;
