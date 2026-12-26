import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

import boatTop from '../../../assets/perception/boat-top.webp';
import { buildRoute, pointAt, routeWaypoints, scrollToDistance, toChunks } from './routePath';
import './route.css';

// Sizes as fractions of --route-channel
const STRIPE = 0.44;
const BEAM = 0.6;
const RADIUS = 0.9;
const LOOKAHEAD = 2.4;
const BOAT_ASPECT = 988 / 537;
// How quickly the boat catches up with the scroll (1/s)
const FOLLOW = 5.5;

/** Layout box from offsets, so running enter transforms do not shift it. */
const boxOf = (el, root) => {
  let left = 0;
  let top = 0;
  for (let e = el; e && e !== root; e = e.offsetParent) {
    left += e.offsetLeft;
    top += e.offsetTop;
  }
  return { left, top, right: left + el.offsetWidth, bottom: top + el.offsetHeight };
};

const measure = (root) => {
  const one = (name) => root.querySelector(`[data-route="${name}"]`);
  const children = (el) => (el ? [...el.children] : []);
  const [title, fleet, team, contact] = ['fleet-title', 'fleet', 'team', 'contact'].map(one);
  const boats = [...root.querySelectorAll('[data-route="boat"]')];
  // History timeline: the route leaves its lane to thread the buoy gates
  const course = one('course');
  const gates = [...root.querySelectorAll('[data-route="gate"]')];
  if (!title || !fleet || !team || !contact || !boats.length) return null;

  const box = (el) => boxOf(el, root);
  const channel = parseFloat(getComputedStyle(root).getPropertyValue('--route-channel'));
  const cardEls = [
    ...children(fleet),
    ...boats.flatMap((b) => children(b.querySelector('[data-route="areas"]'))),
  ];
  // The route dies out over the upper part of Contact Us, before its title
  const { top, bottom } = box(contact);
  const end = top + Math.min(bottom - top, window.innerHeight) * 0.3;
  const fade = { from: top - channel, to: end };
  const route = buildRoute(
    routeWaypoints({
      width: root.clientWidth,
      channel,
      content: box(fleet),
      title: box(title),
      fleet: children(fleet).map(box),
      sections: boats.map((b) => ({
        box: box(b),
        cards: children(b.querySelector('[data-route="areas"]')).map(box),
      })),
      team: box(team),
      course: course && gates.length ? { ...box(course), gates: gates.map(box) } : null,
      contact: { top, end },
    }),
    channel * RADIUS,
  );
  return {
    route,
    channel,
    fade,
    chunks: toChunks(route),
    cards: cardEls.map((el) => ({ el, box: box(el) })),
    width: root.clientWidth,
    height: root.offsetHeight,
  };
};

/**
 * The boat's route down the overview page. It follows the scroll: blue where
 * the boat has been, light blue where it goes next. Anchors are the elements
 * marked with data-route inside `rootRef`.
 */
const RouteLine = ({ rootRef }) => {
  const reduce = useReducedMotion();
  const [plan, setPlan] = useState(null);
  const doneRefs = useRef([]);
  const planRefs = useRef([]);
  const boatRef = useRef(null);
  const hullRef = useRef(null);
  const shadowRef = useRef(null);
  const distance = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setPlan(measure(root)));
    };
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [rootRef]);

  useEffect(() => {
    if (!plan) return undefined;
    const { route, chunks, channel, cards, fade } = plan;
    const viewport = window.innerHeight;
    const maxScroll = document.documentElement.scrollHeight - viewport;
    const toDistance = scrollToDistance(route.marks, viewport, maxScroll);
    const boatLength = channel * BEAM * BOAT_ASPECT;
    const target = () => (reduce ? route.length : toDistance(window.scrollY));
    const written = new Map();
    const setDash = (el, value) => {
      if (!el || written.get(el) === value) return;
      written.set(el, value);
      el.style.visibility = value ? 'visible' : 'hidden';
      if (value) el.setAttribute('stroke-dasharray', value);
    };

    const draw = (s) => {
      const ahead = s > 0 ? Math.min(s + channel * LOOKAHEAD, route.length) : 0;
      chunks.forEach((c, i) => {
        const len = c.end - c.start;
        const done = Math.min(s - c.start, len);
        setDash(doneRefs.current[i], done > 0 && s > 0 ? `${done.toFixed(1)} 99999` : '');
        const from = Math.max(s - 2 - c.start, 0);
        const to = Math.min(ahead - c.start, len);
        setDash(planRefs.current[i], to > from ? `0 ${from.toFixed(1)} ${(to - from).toFixed(1)} 99999` : '');
      });

      const [x, y] = pointAt(route, s);
      const [ax, ay] = pointAt(route, s - boatLength * 0.35);
      const [bx, by] = pointAt(route, s + boatLength * 0.35);
      const turn = `rotate(${Math.atan2(by - ay, bx - ax)}rad)`;
      if (boatRef.current) {
        boatRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        // Evaporates: thins out, blurs and swells as it sinks into Contact Us
        const gone = Math.min(Math.max((y - fade.from) / (fade.to - fade.from), 0), 1);
        boatRef.current.style.visibility = s > 0 && gone < 1 ? 'visible' : 'hidden';
        boatRef.current.style.opacity = 1 - gone;
        boatRef.current.style.filter = gone ? `blur(${(gone * 10).toFixed(1)}px)` : '';
        hullRef.current.style.scale = shadowRef.current.style.scale = 1 + gone * 0.5;
        hullRef.current.style.transform = turn;
        shadowRef.current.style.transform = turn;
      }

      cards.forEach(({ el, box }) => {
        const dx = Math.max(box.left - x, 0, x - box.right);
        const dy = Math.max(box.top - y, 0, y - box.bottom);
        el.classList.toggle('route-near', !reduce && s > 0 && Math.hypot(dx, dy) < channel * 0.75);
      });
    };

    let frame = 0;
    let last = 0;
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const goal = target();
      const gap = goal - distance.current;
      if (Math.abs(gap) < 0.3) {
        distance.current = goal;
        draw(goal);
        frame = 0;
        return;
      }
      distance.current += gap * (1 - Math.exp(-dt * FOLLOW));
      draw(distance.current);
      frame = requestAnimationFrame(step);
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    // A new layout (resize, first load) starts in place, without a race
    distance.current = target();
    draw(distance.current);
    if (reduce) return undefined;
    window.addEventListener('scroll', wake, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', wake);
    };
  }, [plan, reduce]);

  const track = useMemo(() => plan?.chunks.map((c) => c.d).join(''), [plan]);
  if (!plan) return null;
  const { chunks, channel, width, height, fade } = plan;
  const mask = `linear-gradient(to bottom, #000 ${fade.from}px, transparent ${fade.to}px)`;
  const beam = channel * BEAM;
  const hull = { width: beam * BOAT_ASPECT, height: beam, left: (-beam * BOAT_ASPECT) / 2, top: -beam / 2 };

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <svg width={width} height={height} fill="none" strokeWidth={channel * STRIPE} className="absolute inset-0">
        <path d={track} className="route-track" />
        {chunks.map((c, i) => (
          <path key={`p${c.start}`} ref={(el) => (planRefs.current[i] = el)} d={c.d} className="route-plan" />
        ))}
        {chunks.map((c, i) => (
          <path key={`d${c.start}`} ref={(el) => (doneRefs.current[i] = el)} d={c.d} className="route-done" />
        ))}
      </svg>
      <div ref={boatRef} className="absolute left-0 top-0 will-change-transform">
        <div className="absolute" style={{ left: -channel * 0.06, top: channel * 0.09 }}>
          <img
            ref={shadowRef}
            src={boatTop}
            alt=""
            className="absolute max-w-none opacity-40 brightness-0 blur-[3px] will-change-transform"
            style={hull}
          />
        </div>
        <img ref={hullRef} src={boatTop} alt="" className="absolute max-w-none will-change-transform" style={hull} />
      </div>
    </div>
  );
};

export default RouteLine;
