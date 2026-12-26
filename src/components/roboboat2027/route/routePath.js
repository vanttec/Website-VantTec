// Geometry of the route line. Pure functions: boxes in, path out.
// Boxes are { left, top, right, bottom } in pixels from the page root.

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const midX = (a, b) => (a.right + b.left) / 2;

/** Groups cards into visual rows, each sorted left to right. */
const toRows = (cards) => {
  const rows = [];
  [...cards]
    .sort((a, b) => a.top - b.top || a.left - b.left)
    .forEach((c) => {
      const row = rows.find((r) => Math.abs(r[0].top - c.top) < 8);
      if (row) row.push(c);
      else rows.push([c]);
    });
  return rows.map((r) => r.sort((a, b) => a.left - b.left));
};

// Height of one swing of the wiggle between two history gates
const SWING = 220;

/**
 * S-curves from gate `a` to gate `b`, as short straight steps. An odd number of
 * swings lands on `b`, and the line runs straight down through both gates.
 */
const wiggle = (a, b) => {
  const height = b.top - a.top;
  const swings = Math.max(1, 2 * Math.round((height / SWING - 1) / 2) + 1);
  const steps = Math.ceil(height / 14);
  return Array.from({ length: steps - 1 }, (_, i) => {
    const t = (i + 1) / steps;
    const across = (1 - Math.cos(swings * Math.PI * t)) / 2;
    return { x: a.left + (b.left - a.left) * across, y: a.top + height * t, smooth: true };
  });
};

/** Zigzag through one group of cards, from the `from` lane to the `to` lane. */
const slalom = (cards, from, to, half) => {
  const rows = toRows(cards);
  const top = (r) => Math.min(...r.map((c) => c.top)) - half;
  const bottom = (r) => Math.max(...r.map((c) => c.bottom)) + half;
  const points = [];

  // One row (desktop): under the first card, over the next, and so on
  if (rows.length === 1) {
    const row = from < to ? rows[0] : [...rows[0]].reverse();
    let x = from;
    row.forEach((card, i) => {
      const y = i % 2 ? top(row) : bottom(row);
      const next = row[i + 1];
      const nextX = next ? (from < to ? midX(card, next) : midX(next, card)) : to;
      points.push([x, y], [nextX, y]);
      x = nextX;
    });
    return points;
  }

  // One column: cross from lane to lane in every gap
  if (rows[0].length === 1) {
    let x = from;
    rows.forEach((row, i) => {
      if (i === rows.length - 1 && x === to) return;
      const other = x === from ? to : from;
      points.push([x, bottom(row)], [other, bottom(row)]);
      x = other;
    });
    return points;
  }

  // Grid (phone, tablet): loop around the first card of each row, then cross
  rows.slice(0, -1).forEach((row) => {
    const centre = midX(row[0], row[1]);
    points.push([from, top(row)], [centre, top(row)], [centre, bottom(row)], [from, bottom(row)]);
  });
  const last = bottom(rows[rows.length - 1]);
  points.push([from, last], [to, last]);
  return points;
};

/**
 * Waypoints of the whole route. `f` is the height on screen (0 top, 1 bottom)
 * where the boat should be when it reaches that point.
 */
export const routeWaypoints = ({ width, channel, content, title, fleet, sections, course, team, contact }) => {
  const half = channel / 2;
  const laneL = content.left - half;
  const laneR = content.right + half;
  const add = (list, x, y, f) => list.push({ x, y, f });
  const out = [];

  // In from the right edge, then between the two fleet cards
  const entryY = (title.top + title.bottom) / 2;
  const [a, b] = fleet;
  let lane = laneL;
  add(out, width + channel * 2, entryY, 0.94);
  if (b && Math.abs(a.top - b.top) < 8) {
    const x = midX(a, b);
    const y = (a.bottom + sections[0].box.top) / 2;
    add(out, x, entryY, 0.62);
    add(out, x, y, 0.68);
    add(out, laneL, y, 0.44);
  } else {
    const y = b ? (a.bottom + b.top) / 2 : a.bottom + half;
    add(out, laneR, entryY, 0.66);
    add(out, laneR, y, 0.64);
    add(out, laneL, y, 0.48);
  }

  // Around each boat section, alternating sides
  sections.forEach(({ box, cards }, n) => {
    const other = lane === laneL ? laneR : laneL;
    const rowTop = Math.min(...cards.map((c) => c.top));
    const rowBottom = Math.max(...cards.map((c) => c.bottom));
    add(out, lane, box.top, 0.46);
    const zigzag = slalom(cards, lane, other, half);
    // One row packs the longest run into the least height, so it starts low on
    // the screen and ends just under the navbar
    const oneRow = rowBottom - rowTop < 1.5 * (cards[0].bottom - cards[0].top);
    add(out, lane, rowTop - channel, oneRow ? 0.74 : 0.64);
    zigzag.forEach(([x, y], i) => {
      const last = oneRow && i === zigzag.length - 1;
      add(out, x, y, oneRow && i === 0 ? 0.95 : last ? 0.14 : undefined);
    });
    lane = other;
    if (n < sections.length - 1) add(out, lane, rowBottom + channel, 0.42);
  });

  // History: out of the lane above the timeline, wiggling from gate to gate,
  // and back below it. Tighter corners so the line is straight at the first gate.
  if (course) {
    const { gates } = course;
    const [firstX, lastX] = [gates[0].left, gates[gates.length - 1].left];
    const inY = course.top - Math.min(24, half);
    const outY = course.bottom + 36;
    const r = half;
    out.push({ x: lane, y: inY, f: 0.8, r }, { x: firstX, y: inY, f: 0.65, r });
    // f matches CourseHub's ANCHOR, so a year lights up as the boat arrives
    gates.forEach((gate, i) => {
      if (i) out.push(...wiggle(gates[i - 1], gate));
      out.push({ x: gate.left, y: gate.top, f: 0.6, smooth: true });
    });
    out.push({ x: lastX, y: outY, f: 0.6, r }, { x: lane, y: outY, f: 0.5, r });
  }

  // Down the side lane past the team and sponsors, then across to the centre
  // above Contact Us and into it, where the route evaporates
  const x = width / 2;
  const turnY = contact.top - channel * 0.75;
  add(out, lane, team.top, 0.5);
  add(out, lane, turnY, 0.7);
  add(out, x, turnY, 0.55);
  add(out, x, contact.end, 0.3);
  return out;
};

/** Rounds the corners and returns segments with their position along the line. */
export const buildRoute = (waypoints, radius) => {
  const pts = waypoints.filter(
    (p, i) => i === 0 || Math.hypot(p.x - waypoints[i - 1].x, p.y - waypoints[i - 1].y) > 0.5,
  );
  const segments = [];
  const marks = [{ s: 0, y: pts[0].y, f: pts[0].f }];
  let s = 0;
  let at = [pts[0].x, pts[0].y];

  const push = (seg) => {
    if (seg.len < 0.01) return;
    segments.push({ ...seg, s });
    s += seg.len;
  };
  const line = (x, y) => {
    push({ kind: 'line', x0: at[0], y0: at[1], x1: x, y1: y, len: Math.hypot(x - at[0], y - at[1]) });
    at = [x, y];
  };
  const mark = (p, distance) => {
    if (p.f !== undefined) marks.push({ s: distance, y: p.y, f: p.f });
  };
  const turnAt = (i) => {
    const [a, p, b] = [pts[i - 1], pts[i], pts[i + 1]];
    return Math.sign((p.x - a.x) * (b.y - p.y) - (p.y - a.y) * (b.x - p.x));
  };

  // Corners shape the line; points on a straight only mark the scroll timing
  let previous = pts[0];
  for (let i = 1; i < pts.length - 1; i += 1) {
    const p = pts[i];
    // Points on a curve are joined as they are, with no corner rounding
    if (p.smooth) {
      line(p.x, p.y);
      mark(p, s);
      previous = p;
      continue;
    }
    const turn = turnAt(i);
    if (!turn) {
      mark(p, s + Math.hypot(p.x - at[0], p.y - at[1]));
    } else {
      let k = i + 1;
      while (k < pts.length - 1 && !turnAt(k)) k += 1;
      const inLen = Math.hypot(p.x - previous.x, p.y - previous.y);
      const outLen = Math.hypot(pts[k].x - p.x, pts[k].y - p.y);
      const r = Math.min(p.r ?? radius, inLen / 2, outLen / 2);
      const [ux, uy] = [(p.x - previous.x) / inLen, (p.y - previous.y) / inLen];
      const [vx, vy] = [(pts[k].x - p.x) / outLen, (pts[k].y - p.y) / outLen];
      line(p.x - ux * r, p.y - uy * r);
      const [cx, cy] = [at[0] + vx * r, at[1] + vy * r];
      const len = (Math.PI / 2) * r;
      mark(p, s + len / 2);
      push({ kind: 'arc', cx, cy, r, a0: Math.atan2(at[1] - cy, at[0] - cx), sweep: turn, len });
      at = [p.x + vx * r, p.y + vy * r];
      previous = p;
    }
  }
  const end = pts[pts.length - 1];
  line(end.x, end.y);
  mark(end, s);
  return { segments, marks, length: s };
};

/** Point and heading at distance s. */
export const pointAt = ({ segments, length }, distance) => {
  const s = clamp(distance, 0, length);
  let lo = 0;
  let hi = segments.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (segments[mid].s <= s) lo = mid;
    else hi = mid - 1;
  }
  const seg = segments[lo];
  const t = s - seg.s;
  if (seg.kind === 'line') {
    const k = t / seg.len;
    return [seg.x0 + (seg.x1 - seg.x0) * k, seg.y0 + (seg.y1 - seg.y0) * k];
  }
  const a = seg.a0 + (seg.sweep * t) / seg.r;
  return [seg.cx + seg.r * Math.cos(a), seg.cy + seg.r * Math.sin(a)];
};

const n = (v) => Math.round(v * 100) / 100;
const segmentD = (route, seg) => {
  const [x, y] = pointAt(route, seg.s + seg.len);
  return seg.kind === 'line'
    ? `L${n(x)} ${n(y)}`
    : `A${n(seg.r)} ${n(seg.r)} 0 0 ${seg.sweep > 0 ? 1 : 0} ${n(x)} ${n(y)}`;
};

/**
 * Splits the line into chunks of about `size` px, so one frame repaints one
 * chunk and not the whole page. Each chunk starts 1px early to hide the seam.
 */
export const toChunks = (route, size = 600) => {
  const chunks = [];
  let open = null;
  route.segments.forEach((seg) => {
    if (!open) {
      const [x, y] = pointAt(route, seg.s);
      const lead = seg.s > 0 ? 1 : 0;
      const [bx, by] = pointAt(route, seg.s - lead);
      open = { start: seg.s - lead, d: `M${n(bx)} ${n(by)}${lead ? `L${n(x)} ${n(y)}` : ''}` };
    }
    open.d += segmentD(route, seg);
    open.end = seg.s + seg.len;
    if (open.end - open.start >= size) {
      chunks.push(open);
      open = null;
    }
  });
  if (open) chunks.push(open);
  return chunks;
};

// Most the boat travels per pixel of scroll between two marks
const MAX_RATIO = 6;

/**
 * Scroll position → distance along the line. Monotone cubic (Fritsch–Carlson),
 * so the boat speeds up and slows down smoothly and never runs backwards.
 */
export const scrollToDistance = (marks, viewport, maxScroll) => {
  const xs = [];
  const ys = [];
  marks.forEach(({ s, y, f }, i) => {
    const x = i ? y - f * viewport : Math.max(y - f * viewport, viewport * 0.32);
    xs.push(i ? Math.max(x, xs[i - 1] + (s - ys[i - 1]) / MAX_RATIO) : x);
    ys.push(s);
  });
  // The end must be reachable: on a short page, pull the last marks back
  const lastX = Math.min(xs[xs.length - 1], maxScroll - 4);
  for (let i = xs.length - 1, x = lastX; i > 0 && xs[i] > x; i -= 1) {
    xs[i] = x;
    x -= (ys[i] - ys[i - 1]) / (MAX_RATIO * 1.5);
  }
  const slopes = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => {
    if (i === 0 || i === xs.length - 1) return 0;
    const [p, q] = [slopes[i - 1], slopes[i]];
    return Math.min((p + q) / 2, 3 * p, 3 * q);
  });
  return (scroll) => {
    if (scroll <= xs[0]) return 0;
    if (scroll >= xs[xs.length - 1]) return ys[ys.length - 1];
    let i = 0;
    while (scroll > xs[i + 1]) i += 1;
    const h = xs[i + 1] - xs[i];
    const t = (scroll - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h * m[i] +
      (3 * t2 - 2 * t3) * ys[i + 1] +
      (t3 - t2) * h * m[i + 1]
    );
  };
};
