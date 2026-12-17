import { useEffect, useRef } from "react";

// The field of view of the camera as one cone of light ahead of the bow,
// rebuilt from the cameras clip of the Waymo "multiple dimensions" section,
// studied frame by frame. Waymo shows several cameras. The boat has one, so
// the stage keeps only the front cone. The loop lasts 5 s:
// 1. Growth (0 s to 0.6 s): the cone comes out of the bow and its soft
//    front edge moves out to the full length, fast at first, then slower.
// 2. Color (the whole time): the color turns through the rainbow, from
//    yellow to orange, red, pink, purple, blue, teal, green, a pale cream
//    near 2 s, then pink and blue again. It turns at about 180° of hue each
//    second, and the far end of the cone is a little behind the near end.
// 3. Fade (3.1 s to 3.8 s): the cone goes dark. From 3.8 s to 5 s the stage
//    stays empty.
// The cone is a fan of wide, soft bands of light over a faint glow. It is
// already about as wide as the boat at the bow, because its rays meet far
// back, at the stern, under the render. It is brightest near the bow and
// fades out toward its far end. All sizes are in the viewBox units of the
// stage (1010 × 722).

const W = 1010;
const LOOP = 5; // s
const DEG = Math.PI / 180;

// The cone points left, the way the bow points. Its lengths are measured
// from the apex at the stern: the bow is one boat length (160) away, and
// the cone ends about 2.5 boat lengths past the bow, as on Waymo's clip.
const BOW = 160;
const LENGTH = 560;
const HALF = 16 * DEG; // the half-angle of the faint glow

// The bands: their angle off the axis, their half-width, and their weight.
// The layout is a little uneven, like Waymo's.
const RAYS = [
  { at: -12, half: 2.8, weight: 0.55 },
  { at: -7, half: 2.6, weight: 0.75 },
  { at: -2.4, half: 2.4, weight: 0.85 },
  { at: 0.4, half: 1.8, weight: 1 },
  { at: 3.3, half: 2.6, weight: 0.8 },
  { at: 8.2, half: 2.8, weight: 0.7 },
  { at: 12.6, half: 2.4, weight: 0.5 },
];

// The mask is painted at a quarter of the size of the canvas, then scaled
// up, so the edges of the bands blur.
const SOFTEN = 4;

const GROW = 0.6; // s
const FRONT = 0.22; // the soft front edge of the growing cone, as a part of LENGTH
const FADE = [3.1, 3.8]; // s

const clamp = (x) => Math.min(Math.max(x, 0), 1);
const easeOut = (x) => 1 - (1 - x) ** 2;
const smooth = (x) => x * x * (3 - 2 * x);

// The hue at time t, as measured on Waymo's clip: yellow (60°) at the start,
// then down through the color wheel at 180° each second.
const hue = (t) => 60 - 180 * t;
// Near 2 s the color goes pale, close to white, like Waymo's cream.
const saturation = (t) => 72 - 45 * Math.exp(-(((t - 2) / 0.3) ** 2));

// A wedge from the apex, filled with a gradient: dark under the boat, bright
// from just behind the bow, and faded out at the far end. The light starts a
// little behind the bow, so it shows in the gap between the two hulls.
const wedge = (ctx, apex, length, from, to, alpha) => {
  const g = ctx.createRadialGradient(apex.x, apex.y, 0, apex.x, apex.y, length);
  const bow = BOW / LENGTH;
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(bow - 0.08, "rgba(255,255,255,0)");
  g.addColorStop(bow + 0.03, `rgba(255,255,255,${alpha})`);
  g.addColorStop(0.55, `rgba(255,255,255,${alpha * 0.8})`);
  g.addColorStop(0.8, `rgba(255,255,255,${alpha * 0.4})`);
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(apex.x, apex.y);
  ctx.arc(apex.x, apex.y, length, Math.PI + from, Math.PI + to);
  ctx.closePath();
  ctx.fill();
};

// Draws the full cone once, in white, on a canvas of its own. Each band is
// four wedges of growing width on top of each other, so its sides are soft.
const paintMask = (mask, apex, k) => {
  // A stage that is hidden (display: none) has no size, and nothing to paint.
  if (!mask.width || !mask.height) return;
  const small = document.createElement("canvas");
  small.width = Math.ceil(mask.width / SOFTEN);
  small.height = Math.ceil(mask.height / SOFTEN);
  const s = small.getContext("2d");
  const a = { x: (apex.x * k) / SOFTEN, y: (apex.y * k) / SOFTEN };
  const length = (LENGTH * k) / SOFTEN;
  for (let j = 1; j <= 4; j += 1) wedge(s, a, length, (-HALF * j) / 4, (HALF * j) / 4, 0.08);
  RAYS.forEach((ray) => {
    for (let j = 1; j <= 4; j += 1) {
      const half = (ray.half * DEG * j) / 4;
      wedge(s, a, length, ray.at * DEG - half, ray.at * DEG + half, 0.17 * ray.weight);
    }
  });
  const ctx = mask.getContext("2d");
  ctx.clearRect(0, 0, mask.width, mask.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(small, 0, 0, small.width * SOFTEN, small.height * SOFTEN);
};

const draw = (ctx, mask, apex, k, t) => {
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const light = clamp(t / 0.1) * (1 - smooth(clamp((t - FADE[0]) / (FADE[1] - FADE[0]))));
  // A stage that is hidden (display: none) has no size, and nothing to draw.
  if (light <= 0 || !mask.width || !mask.height) return;

  const a = { x: apex.x * k, y: apex.y * k };
  ctx.globalAlpha = light;
  ctx.drawImage(mask, 0, 0);

  // While the cone grows, cut it off past its front edge. The edge is soft,
  // and it moves from the bow out past the far end.
  const grow = easeOut(clamp(t / GROW));
  if (grow < 1) {
    const front = (BOW + (LENGTH * (1 + FRONT) - BOW) * grow) * k;
    const g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, front);
    g.addColorStop(0, "#000");
    g.addColorStop(clamp(1 - (FRONT * LENGTH * k) / front), "#000");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalCompositeOperation = "destination-in";
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  // Color the white cone. A part of the white stays under the color, so the
  // bright bands read paler than the faint glow, as on Waymo's clip.
  const h = hue(t);
  const sat = saturation(t);
  const g = ctx.createLinearGradient(a.x - BOW * k, a.y, a.x - LENGTH * k, a.y);
  g.addColorStop(0, `hsl(${h}, ${sat}%, 62%)`);
  g.addColorStop(1, `hsl(${h + 30}, ${sat}%, 58%)`);
  ctx.globalCompositeOperation = "source-atop";
  ctx.globalAlpha = 0.82;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
};

// playing: the stage is on screen. reduce: the user asks for reduced motion,
// so the canvas shows one still frame of the full cone, with no motion.
const STILL = 1.25;

const CameraCone = ({ apex, playing, reduce }) => {
  const canvas = useRef(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext("2d");
    const mask = document.createElement("canvas");
    let frame = 0;
    let k = 1;
    const begin = performance.now();

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      mask.width = el.width;
      mask.height = el.height;
      k = el.width / W;
      paintMask(mask, apex, k);
      if (reduce || !playing) draw(ctx, mask, apex, k, STILL);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    if (playing && !reduce) {
      const tick = (now) => {
        draw(ctx, mask, apex, k, ((now - begin) / 1000) % LOOP);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [apex, playing, reduce]);

  return <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
};

export default CameraCone;
