import { useEffect, useRef } from "react";

// The INS around the boat: an SBG Ellipse-D with two GNSS antennas. It gives
// the position and the heading of the boat, so each detection goes to its
// place on the map. The loop lasts 5 s, with the same fade as the camera:
// 1. Fix (0.1 s to 1.05 s): three rings close in on each antenna, like the
//    signal of the satellites, and each antenna lights up when its last ring
//    arrives.
// 2. Heading (1.05 s to 1.9 s): a dashed line joins the two antennas, one
//    at the stern on the right hull and one at the bow on the left hull.
//    Two antennas give the heading without a compass. Then an arrow comes
//    out of the middle of the electronics box and points past the bow.
// 3. Map (0.2 s to 3.8 s): a grid opens out from the boat. From 0.9 s the
//    grid starts to slide toward the stern, slowly at first, so the boat
//    moves forward on the map. From 1.05 s the INS drops a fix at the boat
//    every 0.2 s, and the fixes stay on the map, as a trail behind the stern.
// From 3.1 s to 3.8 s it all fades out, and the stage stays empty until 5 s.
// The component draws in two layers: "under" (the map and the trail, under
// the boat) and "over" (the rings, the antennas, and the heading, on top of
// the boat, because the antennas are on its deck). Both layers use the same
// clock. All sizes are in the viewBox units of the stage (1010 × 722).

const W = 1010;
const H = 722;
const LOOP = 5; // s
const FADE = [3.1, 3.8];
const TAU = Math.PI * 2;

// Principal #0165C5 made brighter to read on the page, as in the LiDAR, and
// Neutral #CCEAFF.
const BLUE = "38, 118, 255";
const LIGHT = "204, 234, 255";

const RINGS = { count: 3, every: 0.18, offset: 0.06, start: 0.1, time: 0.55, from: 64, to: 5 };
const BASELINE = [1.05, 1.35];
const HEADING = { time: [1.35, 1.9] };
const GRID = { size: 48, radius: 330, open: [0.2, 1.2], alpha: 0.3 };
// The boat starts from rest at 0.9 s and reaches 120 units/s after 0.6 s.
// By the fade, the trail reaches about one boat length past the stern.
const DRIVE = { start: 0.9, ramp: 0.6, speed: 120 };
const FIXES = { start: 1.05, every: 0.2, size: 2.2 };

// Shown when the stage does not play: everything is in place.
const STILL = 2.6;

const clamp = (x) => Math.min(Math.max(x, 0), 1);
const lerp = (a, b, x) => a + (b - a) * x;
const easeOut = (x) => 1 - (1 - x) ** 2;
const smooth = (x) => x * x * (3 - 2 * x);
const span = (t, [a, b]) => clamp((t - a) / (b - a));

// How far the map has slid toward the stern at time t.
const drift = (t) => {
  const u = Math.max(t - DRIVE.start, 0);
  if (u < DRIVE.ramp) return (DRIVE.speed * u * u) / (2 * DRIVE.ramp);
  return DRIVE.speed * (u - DRIVE.ramp / 2);
};

const light = (t) => clamp(t / 0.1) * (1 - smooth(span(t, FADE)));

const drawUnder = (ctx, k, t, center) => {
  const c = { x: center.x * k, y: center.y * k };
  const d = drift(t);

  // The grid. Its horizontal lines leave the boat's center line free, so the
  // trail does not run on a line.
  const step = GRID.size;
  const shift = ((d % step) + step) % step;
  ctx.strokeStyle = `rgba(${BLUE}, ${GRID.alpha})`;
  ctx.lineWidth = 1 * k;
  ctx.beginPath();
  for (let x = center.x - step * 10 + shift; x <= center.x + step * 10; x += step) {
    ctx.moveTo(x * k, 0);
    ctx.lineTo(x * k, H * k);
  }
  for (let y = center.y + step / 2 - step * 10; y <= center.y + step * 10; y += step) {
    ctx.moveTo(0, y * k);
    ctx.lineTo(W * k, y * k);
  }
  ctx.stroke();

  // The grid opens out from the boat and fades with the distance.
  const open = easeOut(span(t, GRID.open)) * GRID.radius * 1.25 * k;
  if (open > 0) {
    const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, open);
    g.addColorStop(0, "#000");
    g.addColorStop(0.55, "rgba(0,0,0,0.7)");
    g.addColorStop(0.8, "rgba(0,0,0,0.25)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalCompositeOperation = "source-over";
  } else {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  // The trail: each fix stays where the boat was when the INS dropped it.
  const dots = [];
  for (let at = FIXES.start; at <= t; at += FIXES.every) dots.push({ x: center.x + d - drift(at), at });
  if (dots.length > 1) {
    const end = dots[0].x * k;
    const g = ctx.createLinearGradient(c.x, 0, Math.max(end, c.x + 1), 0);
    g.addColorStop(0, `rgba(${LIGHT}, 0.55)`);
    g.addColorStop(1, `rgba(${LIGHT}, 0.15)`);
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.2 * k;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(end, c.y);
    ctx.stroke();
  }
  dots.forEach(({ x, at }) => {
    const age = t - at;
    ctx.fillStyle = `rgba(${LIGHT}, ${lerp(1, 0.4, clamp(age / 2))})`;
    ctx.beginPath();
    ctx.arc(x * k, c.y, FIXES.size * k * lerp(1.8, 1, clamp(age / 0.25)), 0, TAU);
    ctx.fill();
  });
};

const drawOver = (ctx, k, t, antennas, origin, bow, reach) => {
  const [stern, fore] = antennas;

  // The rings close in on each antenna.
  antennas.forEach((a, i) => {
    for (let n = 0; n < RINGS.count; n += 1) {
      const begin = RINGS.start + i * RINGS.offset + n * RINGS.every;
      const x = (t - begin) / RINGS.time;
      if (x < 0 || x > 1) continue;
      const r = lerp(RINGS.from, RINGS.to, easeOut(x));
      const alpha = 0.85 * clamp(x / 0.3) * (1 - clamp((x - 0.8) / 0.2));
      ctx.strokeStyle = `rgba(${LIGHT}, ${alpha})`;
      ctx.lineWidth = 1.2 * k;
      ctx.beginPath();
      ctx.arc(a.x * k, a.y * k, r * k, 0, TAU);
      ctx.stroke();
    }

    // The antenna lights up when its last ring arrives, with one pulse.
    const lock = RINGS.start + i * RINGS.offset + (RINGS.count - 1) * RINGS.every + RINGS.time * 0.8;
    const on = clamp((t - lock) / 0.12);
    if (on > 0) {
      const pulse = clamp((t - lock) / 0.45);
      if (pulse < 1) {
        ctx.strokeStyle = `rgba(${LIGHT}, ${0.7 * (1 - pulse)})`;
        ctx.lineWidth = 1.5 * k;
        ctx.beginPath();
        ctx.arc(a.x * k, a.y * k, lerp(5, 20, easeOut(pulse)) * k, 0, TAU);
        ctx.stroke();
      }
      ctx.fillStyle = `rgba(${BLUE}, ${0.35 * on})`;
      ctx.beginPath();
      ctx.arc(a.x * k, a.y * k, 7 * k, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(${LIGHT}, ${on})`;
      ctx.beginPath();
      ctx.arc(a.x * k, a.y * k, 4 * k, 0, TAU);
      ctx.fill();
    }
  });

  // The baseline from the stern antenna to the fore antenna. It crosses the
  // deck, because the antennas are on opposite hulls.
  const base = easeOut(span(t, BASELINE));
  if (base <= 0) return;
  const fade = 1 - 0.4 * span(t, HEADING.time);
  ctx.lineCap = "round";
  ctx.strokeStyle = `rgba(${LIGHT}, ${0.75 * fade})`;
  ctx.lineWidth = 1.5 * k;
  ctx.setLineDash([4 * k, 4 * k]);
  ctx.beginPath();
  ctx.moveTo(stern.x * k, stern.y * k);
  ctx.lineTo(lerp(stern.x, fore.x, base) * k, lerp(stern.y, fore.y, base) * k);
  ctx.stroke();
  ctx.setLineDash([]);

  // The heading comes out of the middle of the electronics box, where the
  // INS is, and points along the boat, past the bow.
  const head = easeOut(span(t, HEADING.time));
  if (head <= 0) return;
  const tip = { x: lerp(origin.x, bow - reach, head), y: origin.y };
  const line = (color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * k;
    ctx.beginPath();
    ctx.moveTo(origin.x * k, origin.y * k);
    ctx.lineTo(tip.x * k, tip.y * k);
    const size = 9 * clamp(head / 0.4);
    ctx.moveTo((tip.x + size) * k, (tip.y - size * 0.75) * k);
    ctx.lineTo(tip.x * k, tip.y * k);
    ctx.lineTo((tip.x + size) * k, (tip.y + size * 0.75) * k);
    ctx.stroke();
  };
  // A dark edge keeps the arrow readable where it crosses the light box.
  line("rgba(1, 7, 46, 0.55)", 4.5);
  line(`rgba(${LIGHT}, 0.95)`, 2);
  ctx.fillStyle = `rgba(${LIGHT}, 1)`;
  ctx.beginPath();
  ctx.arc(origin.x * k, origin.y * k, 3.5 * k, 0, TAU);
  ctx.fill();
};

const draw = (ctx, k, t, layer, center, antennas, origin, bow, reach) => {
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const alpha = light(t);
  if (alpha <= 0 || !ctx.canvas.width || !ctx.canvas.height) return;
  if (layer === "under") {
    drawUnder(ctx, k, t, center);
    // The fade applies to the whole layer, after the grid mask.
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalCompositeOperation = "source-over";
  } else {
    ctx.globalAlpha = alpha;
    drawOver(ctx, k, t, antennas, origin, bow, reach);
    ctx.globalAlpha = 1;
  }
};

// layer: "under" or "over". center: the point of the boat where the INS
// drops its fixes. antennas: the stern antenna, then the fore antenna.
// origin: where the heading starts. bow: the x of the bow. reach: how far
// past the bow the heading ends.
const InsFix = ({ layer, center, antennas, origin, bow, reach, playing, reduce }) => {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    let frame = 0;
    let k = 1;
    const begin = performance.now();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      k = el.width / W;
      if (reduce || !playing) draw(ctx, k, STILL, layer, center, antennas, origin, bow, reach);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    if (playing && !reduce) {
      const tick = (now) => {
        draw(ctx, k, ((now - begin) / 1000) % LOOP, layer, center, antennas, origin, bow, reach);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [layer, center, antennas, origin, bow, reach, playing, reduce]);

  return <canvas ref={canvas} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />;
};

export default InsFix;
