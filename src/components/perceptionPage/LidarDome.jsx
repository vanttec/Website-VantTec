import { useEffect, useRef } from "react";

// The LiDAR scan over the side view of the boat, like the dotted dome over the
// Waymo car. It works like the scan in the intro scene: a ring of points
// leaves the center of the LiDAR, travels out at a constant speed and leaves
// past the edge, then the next scan starts after a short clear moment. A dot
// starts small, grows to full size in the middle of the ring and shrinks to
// nothing as the ring's back passes, and each dot also moves out a little,
// so the points travel.
// The dots shift from Tertiary violet near the LiDAR through Principal blue to
// Neutral light blue at the edge, the VantTEC colors of the scene's scan.
// The canvas is a square centered on the LiDAR; its half width is the radius.

// Gradient stops: distance from the LiDAR in radii, then the color.
const STOPS = [
  [0.2, [0x36, 0x20, 0xa4]],
  [0.55, [0x01, 0x65, 0xc5]],
  [1, [0xcc, 0xea, 0xff]],
];
// Measured on the Waymo page, in CSS pixels: the dots are 18px apart and at
// most 9px wide, whatever the size of the dome, so a bigger dome has more dots.
const SPACING_PX = 18;
const DOT_PX = 4.5;
// Depth of the ring and how far each dot moves out during a scan, in radii.
const BAND = 0.55;
const DRIFT = 0.1;
// Where the dome ends below the LiDAR, in radii: the top of the hulls' curved
// bottom, so no dot shows under the boat, only beside it.
const WATER = 0.47;
// Timing in seconds: each scan, the time from one scan to the next, and the
// wait before the first scan while the boat appears.
const SCAN = 1;
const PERIOD = 1.5;
const DELAY = 0.5;

const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

function colorAt(r) {
  const [[s0, c0], [s1, c1], [s2, c2]] = STOPS;
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const [red, green, blue] = r < s1 ? mix(c0, c1, smooth(s0, s1, r)) : mix(c1, c2, smooth(s1, s2, r));
  return `rgb(${red},${green},${blue})`;
}

// A hexagonal grid over a disc of radius 1, centered on the LiDAR, cut above
// the bottom of the hulls. Like the Waymo dome, it shows on both sides of the
// boat and the boat stands in front of it. spacing is in radii.
function makeDots(spacing) {
  const dots = [];
  const n = Math.ceil(1 / spacing) + 1;
  for (let row = -n; row <= n; row += 1) {
    for (let col = -n; col <= n; col += 1) {
      const x = (col + (Math.abs(row) % 2 ? 0.5 : 0)) * spacing;
      const y = row * spacing * 0.866;
      const d = Math.hypot(x, y);
      if (d > 0 && d <= 1 && y <= WATER) dots.push({ x, y, d, color: colorAt(d) });
    }
  }
  return dots;
}

// Dot size under the ring at scan progress p (0 to 1).
function ringSize(p, d) {
  if (p <= 0 || p >= 1) return 0;
  const s = (p * (1 + BAND) - d) / BAND;
  if (s <= 0 || s >= 1) return 0;
  // Small at the front, full size in the middle, small again at the back.
  return smooth(0, 0.45, s) * (1 - smooth(0.55, 1, s));
}

// animate: false draws every dot once and holds still, for reduced motion.
const LidarDome = ({ animate, className, style }) => {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let width = 0;
    let dots = [];
    let raf = 0;
    const start = performance.now();

    const draw = (t) => {
      ctx.clearRect(0, 0, width, width);
      const r = width / 2;
      const cycle = t - DELAY;
      const p = cycle < 0 ? -1 : (cycle % PERIOD) / SCAN;
      for (const dot of dots) {
        const edge = 1 - 0.4 * smooth(0.55, 1, dot.d);
        const size = (animate ? ringSize(p, dot.d) : 0.85) * edge;
        if (size < 0.03) continue;
        const out = animate ? (dot.d + DRIFT * p) / dot.d : 1;
        ctx.fillStyle = dot.color;
        ctx.beginPath();
        ctx.arc(r + dot.x * out * r, r + dot.y * out * r, DOT_PX * size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(width * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (width > 0) dots = makeDots(SPACING_PX / (width / 2));
      if (!animate) draw(0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    if (animate) {
      const tick = (now) => {
        draw((now - start) / 1000);
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [animate]);

  return <canvas ref={ref} className={className} style={style} aria-hidden="true" />;
};

export default LidarDome;
