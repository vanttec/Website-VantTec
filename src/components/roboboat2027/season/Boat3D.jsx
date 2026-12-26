/* react-three-fiber props are three.js object properties, not HTML attributes,
   so the HTML attribute check doesn't know them. */
/* eslint react/no-unknown-property: ["error", { "ignore": ["position", "object", "args", "intensity", "rotation-x", "position-y", "transparent"] }] */
import { Suspense, forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Html, OrbitControls, useGLTF, useProgress } from '@react-three/drei';
import { Spherical, Vector3 } from 'three';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { FOCUS } from '../utils';

// The 3D view for option B · On the boat. Loaded on demand (React.lazy in
// BoatView), so three.js only downloads when someone opens this option.
//
// How it fits together:
//   <Canvas>                      react-three-fiber: a React tree that draws with WebGL
//     <OrbitControls makeDefault> drag to turn, pinch or wheel to zoom
//     <Model>                     the team's SolidWorks export of V-TEC-S-IV
//     <Hotspot> x 6               numbered buttons pinned to real parts (drei <Html>)
//     <Rig ref>                   moves the camera smoothly when a button is pressed
//   Control bar (plain HTML over the canvas): turn, tilt, zoom, reset, full screen.
//
// frameloop="demand": the canvas only redraws when something changes, so an
// idle model costs nothing (no battery drain on phones).

const MODEL_URL = `${import.meta.env.BASE_URL}boat/vtec_s4.gltf`;
const MODEL_SCALE = 8; // same scale as the homepage boat (canvas/Boats.jsx)
const MODEL_CENTER = [5.038, -0.307, 0]; // measured centre of the model at that scale
const FLOOR_Y = -2.95; // just under the thrusters

const DEG = Math.PI / 180;
/** Starting view: three quarters from the front, slightly above. */
const HOME = { theta: 40 * DEG, phi: 62 * DEG, radius: 22, target: [0, -0.3, 0] };
const LIMITS = { minR: 12, maxR: 46, minPhi: 14 * DEG, maxPhi: 88 * DEG };
const DURATION = 520; // guide's "enter" duration, reused for camera moves

/** cubic-bezier(.22,.8,.24,1) is close to an ease-out-quart curve. */
const easeSea = (t) => 1 - (1 - t) ** 4;
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The boat. Cloned so this page never fights the homepage over the same object. */
const Model = () => {
  const { scene } = useGLTF(MODEL_URL);
  const boat = useMemo(() => {
    const copy = scene.clone(true);
    // The export carries its own SolidWorks lights; we light the scene ourselves.
    copy.traverse((o) => {
      if (o.isLight) o.visible = false;
    });
    return copy;
  }, [scene]);
  return (
    <group position={MODEL_CENTER.map((v) => -v)}>
      <primitive object={boat} scale={MODEL_SCALE} />
    </group>
  );
};

/**
 * Camera rig. Exposes moveTo/nudge to the buttons through a ref and animates
 * the camera around the orbit target, then hands control back to OrbitControls.
 */
const Rig = forwardRef(function Rig(_, ref) {
  const { camera, controls, invalidate } = useThree();
  const anim = useRef(null);

  const current = useCallback(() => {
    const target = controls ? controls.target.clone() : new Vector3(...HOME.target);
    const s = new Spherical().setFromVector3(camera.position.clone().sub(target));
    return { theta: s.theta, phi: s.phi, radius: s.radius, target };
  }, [camera, controls]);

  const moveTo = useCallback(
    (to) => {
      const from = current();
      const end = {
        theta: to.theta ?? from.theta,
        phi: Math.min(LIMITS.maxPhi, Math.max(LIMITS.minPhi, to.phi ?? from.phi)),
        radius: Math.min(LIMITS.maxR, Math.max(LIMITS.minR, to.radius ?? from.radius)),
        target: to.target ? new Vector3(...to.target) : from.target,
      };
      // Turn the short way round.
      let d = end.theta - from.theta;
      d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      end.theta = from.theta + d;
      anim.current = { from, end, start: performance.now(), duration: reducedMotion() ? 0 : DURATION };
      invalidate();
    },
    [current, invalidate],
  );

  useImperativeHandle(ref, () => ({
    moveTo,
    nudge: ({ dTheta = 0, dPhi = 0, zoom = 1 }) => {
      const c = current();
      moveTo({ theta: c.theta + dTheta, phi: c.phi + dPhi, radius: c.radius * zoom });
    },
    home: () => moveTo(HOME),
  }));

  useFrame(() => {
    const a = anim.current;
    if (!a || !controls) return;
    const t = a.duration ? Math.min(1, (performance.now() - a.start) / a.duration) : 1;
    const k = easeSea(t);
    const lerp = (x, y) => x + (y - x) * k;
    const target = a.from.target.clone().lerp(a.end.target, k);
    const offset = new Vector3().setFromSpherical(
      new Spherical(lerp(a.from.radius, a.end.radius), lerp(a.from.phi, a.end.phi), lerp(a.from.theta, a.end.theta)),
    );
    controls.target.copy(target);
    camera.position.copy(target).add(offset);
    controls.update();
    if (t < 1) invalidate();
    else anim.current = null;
  });

  return null;
});

/**
 * One numbered marker pinned to a part. It dims when its part faces away from
 * the camera, so the markers on the far side don't compete with the near ones.
 */
const Hotspot = ({ n, part, active, onSelect }) => {
  const { camera } = useThree();
  const [behind, setBehind] = useState(false);
  const point = useMemo(() => new Vector3(...part.point), [part.point]);
  const outward = useMemo(() => new Vector3(...part.point).setY(part.point[1] * 0.35).normalize(), [part.point]);

  useFrame(() => {
    const toCamera = camera.position.clone().sub(point).normalize();
    const isBehind = toCamera.dot(outward) < -0.15;
    if (isBehind !== behind) setBehind(isBehind);
  });

  return (
    <Html position={point} center zIndexRange={[10, 0]}>
      <button
        type="button"
        aria-pressed={active}
        aria-label={`${n}. ${part.name}`}
        onClick={onSelect}
        className={`w-10 h-10 md:w-11 md:h-11 rounded-full border font-mono text-[13px] font-medium flex items-center justify-center transition-[background-color,opacity] duration-hover ease-sea ${FOCUS} ${
          active
            ? 'bg-accent text-accent-ink border-accent shadow-float'
            : 'bg-glass backdrop-blur-[16px] border-white/70 text-text shadow-float hover:bg-surface-raised'
        } ${behind && !active ? 'opacity-45' : 'opacity-100'}`}
      >
        {n}
      </button>
    </Html>
  );
};

/** Shown while the model downloads (about 5 MB). */
const Loading = () => {
  const { progress } = useProgress();
  return (
    <Html center zIndexRange={[10, 0]}>
      <p className="font-mono text-[13px] text-muted whitespace-nowrap" role="status">
        Loading the 3D model · {Math.round(progress)}%
      </p>
    </Html>
  );
};

const ControlButton = ({ label, onClick, children, className = '' }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={`w-11 h-11 flex items-center justify-center text-text hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS} ${className}`}
  >
    {children}
  </button>
);

/** A glass group of buttons, like the segments in the reference viewer. */
const Group = ({ children, className = '' }) => (
  <div className={`flex rounded-sm overflow-hidden bg-glass backdrop-blur-[16px] border border-white/20 divide-x divide-white/15 ${className}`}>
    {children}
  </div>
);

const Boat3D = ({ parts, selected, onSelect }) => {
  const frameRef = useRef(null);
  const rig = useRef(null);
  const [engaged, setEngaged] = useState(false); // wheel zoom only after you click the model
  const [full, setFull] = useState(false);
  const canFullscreen = typeof document !== 'undefined' && document.fullscreenEnabled;

  // Fly to a part when the selection changes. Comparing with the last part
  // (instead of skipping the first run) also holds under StrictMode, which
  // runs effects twice in development.
  const lastSelected = useRef(selected);
  useEffect(() => {
    if (lastSelected.current === selected) return;
    lastSelected.current = selected;
    const p = parts[selected];
    rig.current?.moveTo({
      theta: p.view[0] * DEG,
      phi: p.view[1] * DEG,
      radius: p.view[2],
      target: p.point.map((v, i) => v * 0.55 + HOME.target[i] * 0.45),
    });
  }, [selected, parts]);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else frameRef.current?.requestFullscreen?.();
  };

  const nudge = (move) => rig.current?.nudge(move);

  return (
    // Outer wrapper: the element that goes full screen. On phones the control
    // bar sits under the model (so it never covers the boat); from md it
    // floats over the model's bottom-right corner.
    <div ref={frameRef} className={`relative flex flex-col gap-3 ${full ? 'w-screen h-screen bg-bg p-3 md:p-0' : ''}`}>
      <div
        className={`relative overflow-hidden bg-surface border border-border ${full ? 'flex-1 rounded-md md:rounded-none md:border-0' : 'aspect-[4/3] rounded-md'}`}
        onPointerDown={() => setEngaged(true)}
        onPointerLeave={() => setEngaged(false)}
      >
        {/* Soft light behind the boat, from the surface tokens */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'radial-gradient(60% 55% at 50% 45%, var(--color-surface-raised), var(--color-surface) 70%)' }}
        />

        <Canvas
          frameloop="demand"
          // Sharp on retina screens, but capped: 3x phones would draw 9x the pixels for no visible gain.
          dpr={[1, 1.75]}
          camera={{ fov: 30, near: 0.5, far: 200, position: [0, 10, 30] }}
          className="!absolute inset-0"
          aria-label="3D model of V-TEC-S-IV. Drag sideways to turn it."
          role="img"
        >
          <hemisphereLight args={['#ffffff', '#1B3A63', 1.1]} />
          <directionalLight position={[12, 18, 10]} intensity={2.2} />
          <directionalLight position={[-14, 8, -8]} intensity={0.8} />
          <Suspense fallback={<Loading />}>
            <Model />
            <ContactShadows position={[0, FLOOR_Y, 0]} scale={26} blur={2.4} opacity={0.45} far={6} frames={1} />
            {parts.map((p, i) => (
              <Hotspot key={p.id} n={i + 1} part={p} active={i === selected} onSelect={() => onSelect(i)} />
            ))}
          </Suspense>
          {/* A thin ring on the floor gives the turn a sense of place */}
          <mesh rotation-x={-Math.PI / 2} position-y={FLOOR_Y + 0.01}>
            <ringGeometry args={[8.4, 8.52, 160]} />
            <meshBasicMaterial color="#6E8DBA" transparent opacity={0.55} />
          </mesh>
          <OrbitControls
            makeDefault
            target={HOME.target}
            enablePan={false}
            enableZoom={engaged || full}
            enableDamping
            dampingFactor={0.12}
            minDistance={LIMITS.minR}
            maxDistance={LIMITS.maxR}
            minPolarAngle={LIMITS.minPhi}
            maxPolarAngle={LIMITS.maxPhi}
          />
          <Rig ref={rig} />
          <StartAtHome />
          <LetPageScroll />
        </Canvas>
      </div>

      {/* Controls. Tilt is here on every screen: on touch, an up-down swipe scrolls the page instead. */}
      <div className="flex flex-wrap justify-center gap-2 md:absolute md:bottom-4 md:right-4 md:justify-end">
        <Group>
          <ControlButton label="Turn left" onClick={() => nudge({ dTheta: -30 * DEG })}>
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" />
          </ControlButton>
          <ControlButton label="Turn right" onClick={() => nudge({ dTheta: 30 * DEG })}>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" />
          </ControlButton>
          <ControlButton label="Look from above" onClick={() => nudge({ dPhi: -15 * DEG })}>
            <ChevronLeft size={20} strokeWidth={1.75} aria-hidden="true" className="rotate-90" />
          </ControlButton>
          <ControlButton label="Look from the side" onClick={() => nudge({ dPhi: 15 * DEG })}>
            <ChevronRight size={20} strokeWidth={1.75} aria-hidden="true" className="rotate-90" />
          </ControlButton>
        </Group>
        <Group>
          <ControlButton label="Zoom out" onClick={() => nudge({ zoom: 1.25 })}>
            <span aria-hidden="true" className="font-mono text-[20px] leading-none">−</span>
          </ControlButton>
          <ControlButton label="Zoom in" onClick={() => nudge({ zoom: 0.8 })}>
            <span aria-hidden="true" className="font-mono text-[20px] leading-none">+</span>
          </ControlButton>
        </Group>
        <Group>
          <ControlButton label="Reset the view" onClick={() => rig.current?.home()} className="w-auto px-3">
            <span className="font-mono text-[12px] uppercase tracking-[.08em]">Reset</span>
          </ControlButton>
          {canFullscreen && (
            <ControlButton label={full ? 'Exit full screen' : 'Full screen'} onClick={toggleFull}>
              <Maximize2 size={20} strokeWidth={1.75} aria-hidden="true" />
            </ControlButton>
          )}
        </Group>
      </div>
    </div>
  );
};

/**
 * OrbitControls sets `touch-action: none` on the canvas, which captures every
 * touch: on a phone you couldn't scroll the page past the model. `pan-y` hands
 * up-down swipes back to the browser (the page scrolls) and keeps sideways
 * swipes and two-finger pinches for the model.
 */
const LetPageScroll = () => {
  const { gl, controls } = useThree();
  useEffect(() => {
    gl.domElement.style.touchAction = 'pan-y';
  }, [gl, controls]);
  return null;
};

/** Places the camera at the home view once, before the first frame. */
const StartAtHome = () => {
  const { camera, controls } = useThree();
  const done = useRef(false);
  useEffect(() => {
    if (done.current || !controls) return;
    done.current = true;
    const offset = new Vector3().setFromSpherical(new Spherical(HOME.radius, HOME.phi, HOME.theta));
    camera.position.copy(new Vector3(...HOME.target)).add(offset);
    controls.update();
  }, [camera, controls]);
  return null;
};

export default Boat3D;
