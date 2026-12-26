/* eslint-disable react/no-unknown-property */
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, useTexture } from "@react-three/drei";
import { cubicBezier } from "framer-motion";
import * as THREE from "three";
import boatIso from "../../../assets/perception/boat-iso.webp";
import greenBall from "../../../assets/perception/buoy-green-ball.webp";
import redBall from "../../../assets/perception/buoy-red-ball.webp";
import greenPole from "../../../assets/perception/buoy-green-pole.webp";
import redPole from "../../../assets/perception/buoy-red-pole.webp";

// Hero scene of the RoboBoat 2027 page, adapted from Pedro's CourseScene on
// feature/usv-perception-page. Same boat, buoys, scan and line, with two changes:
// the boat coasts to a hold after the gates, and the scroll drives it out to
// the right, where RouteLine picks the route up.
// Local axes: +x forward along the line, +z starboard. Units are meters.

const easeOut = cubicBezier(0.23, 1, 0.32, 1);
// The curves of the Waymo Driver hero (its Lottie keyframes): the car's
// glide in, and the draw and erase of its path.
const easeEntry = cubicBezier(0.32, 0.699, 0.6, 1);
const easeInOut = cubicBezier(0.76, 0, 0.24, 1);

// Timeline in seconds, from the first rendered frame
const T = {
  entry: 0,
  entryDur: 1,
  pulses: [0.375, 1.292],
  pulseDur: 0.917,
  draw: 1.8,
  drawDur: 1.5,
  drive: 3.7,
  driveDur: 3,
  end: 6.7,
};
const ENTRY_DISTANCE = 1.2;
// Where the boat holds, past both gates
const HOLD_X = 9;
// Slow pull-away, long coast to the hold
const easeDrive = cubicBezier(0.5, 0, 0.25, 1);
// Scroll that sends the boat off screen, as a fraction of the scene height
const EXIT_SCROLL = 0.34;

// The page tokens (route.css, index.css) are the only source of color
const readColors = (el) => {
  const css = getComputedStyle(el);
  const token = (name) => css.getPropertyValue(name).trim();
  return {
    traveled: token('--color-route'),
    planned: token('--color-route-plan'),
    ring: token('--color-data'),
  };
};
const SHADOW_COLOR = '#01072E';

// Cast shadows: light from the top right of the screen, so each shadow falls
// to the bottom left of its object, like on the Waymo page. The shadow is the
// object's own outline, blurred, flipped onto the water and slanted.
const SHADOW = { opacity: 0.5, flatten: 0.4, slant: -0.6, blur: 0.025 };

// Detection marker under a buoy, in seconds after the scan reaches it.
// The lock ring pops in from LOCK.from of its size on a light spring (about
// 5% overshoot), holds, then shrinks a little as it fades. A thin ripple
// leaves it at the same moment and spreads out to RIPPLE.scale, so the hit
// reads as a ping, not a light switching on and off.
const LOCK = { from: 0.6, fadeIn: 0.06, hold: 0.28, fadeOut: 0.32, opacity: 0.95 };
const LOCK_SPRING = { omega: 18, zeta: 0.55 };
const RIPPLE = { dur: 0.55, scale: 2.1, opacity: 0.6 };

// Course in local coordinates: +x is forward, +z is starboard (right).
// The group rotation below turns +x toward the top right of the screen, the
// direction the bow points in the boat image. Like the Waymo line, the path
// enters from the bottom of the screen and turns once, behind the boat. The
// boat only ever moves on the straight part after the turn, so its image
// never has to turn. The course is compact, so the far buoys stay clear of
// the navigation bar.
const TURN = { x: -8, radius: 5 };
const PATH_POINTS = [
  // In from the bottom right of the screen, heading to port.
  [TURN.x - TURN.radius, 30],
  [TURN.x - TURN.radius, 10],
  // A quarter turn to starboard onto the straight line.
  ...Array.from({ length: 25 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / 48;
    return [TURN.x + TURN.radius * Math.cos(a), TURN.radius - TURN.radius * Math.sin(a)];
  }),
  // Straight through both gates and out at the top right.
  [-1.5, 0],
  [0, 0],
  [40, 0],
].map(([x, z]) => new THREE.Vector3(x, 0, z));

// The boat image: its width in meters, and the point of the image, as
// fractions from its top left, that sits on the water at the boat's position.
// The catamaran is flatter than the Waymo car, so it is a little wider to
// cover about the same area on screen.
const BOAT_SPRITE = { url: boatIso, width: 2.8, anchor: [0.48, 0.61] };

// Only the buoys the boat has to pass: green to port, red to starboard.
// The red pole stands far enough out that its top does not cover the line.
const BALL = { width: 0.6, anchor: [0.5, 0.9] };
const POLE = { width: 0.55, anchor: [0.5, 0.92] };
const BUOYS = [
  { ...BALL, url: greenBall, x: 2.6, z: -1.2 },
  { ...BALL, url: redBall, x: 2.6, z: 1.2 },
  { ...POLE, url: greenPole, x: 5.4, z: -1.6 },
  { ...POLE, url: redPole, x: 5.4, z: 1.6 },
];
useTexture.preload([boatIso, greenBall, redBall, greenPole, redPole]);

// The camera looks down at about 33 degrees from this offset to its target.
const CAMERA_OFFSET = new THREE.Vector3(20, 18.5, 20);

// Measured on the Waymo page against the car width: the pulse is 4.5 car
// widths across, the dots are 0.16 car widths apart and at most 0.065 car
// widths wide. The line is almost as wide as the vehicle: about 0.9 of the
// boat's beam, so the hulls just cover it.
const PULSE_RADIUS = 5.4;
const PATH_WIDTH = 1.4;
const DOT_SPACING = 0.45;
const DOT_SIZE = 0.24;
// A scan is a ring of points SCAN_BAND meters deep that travels out at a
// constant speed and leaves past the edge. Each point also moves out by
// SCAN_DRIFT meters during a scan, so the points travel, not only the ring.
const SCAN_BAND = 3;
const SCAN_DRIFT = 0.6;
const SEGMENTS = 800;

const curve = new THREE.CatmullRomCurve3(PATH_POINTS, false, "centripetal");
const CURVE_LENGTH = curve.getLength();
// Width of the soft blend from blue to light blue, in curve units (0 to 1).
const COLOR_BLEND = 0.35 / CURVE_LENGTH;

// Arc-length position of the boat's start point (the local origin) on the curve.
const U_START = (() => {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i <= 2000; i += 1) {
    const d = curve.getPointAt(i / 2000).length();
    if (d < bestDist) {
      bestDist = d;
      best = i / 2000;
    }
  }
  return best;
})();

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const progress = (t, start, dur) => clamp01((t - start) / dur);
const lerp = (a, b, k) => a + (b - a) * k;
const smoothstep = (k) => k * k * (3 - 2 * k);

// Unit step response of an underdamped spring: 0 at age 0, settles at 1.
function springStep(age, { omega, zeta }) {
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  const decay = Math.exp(-zeta * omega * age);
  return 1 - decay * (Math.cos(wd * age) + ((zeta * omega) / wd) * Math.sin(wd * age));
}

// Boat position on the straight part. `out` is the scroll-driven distance.
const boatX = (t, out) =>
  -ENTRY_DISTANCE * (1 - easeEntry(progress(t, T.entry, T.entryDur))) +
  HOLD_X * easeDrive(progress(t, T.drive, T.driveDur)) +
  out;

// The ribbon's own points along the straight part, so the blue to light blue
// split lands exactly under the boat: the shader interpolates aU linearly
// between these same vertices.
const STRAIGHT = curve
  .getSpacedPoints(SEGMENTS)
  .map((p, i) => ({ x: p.x, u: i / SEGMENTS }))
  .filter((p) => p.u >= U_START - 2 / CURVE_LENGTH);

// The same position as a fraction of the curve (0 to 1)
function curveU(x) {
  for (let i = 1; i < STRAIGHT.length; i += 1) {
    const a = STRAIGHT[i - 1];
    const b = STRAIGHT[i];
    if (x <= b.x) return lerp(a.u, b.u, clamp01((x - a.x) / (b.x - a.x)));
  }
  return 1;
}

// One flat strip along the whole curve. Each vertex stores its position on the
// curve (aU), so the shader can trim the strip and color it in one draw call.
function makeRibbon() {
  const points = curve.getSpacedPoints(SEGMENTS);
  const positions = new Float32Array((SEGMENTS + 1) * 2 * 3);
  const us = new Float32Array((SEGMENTS + 1) * 2);
  const sides = new Float32Array((SEGMENTS + 1) * 2);
  const index = [];
  const side = new THREE.Vector3();
  for (let i = 0; i <= SEGMENTS; i += 1) {
    const u = i / SEGMENTS;
    const tangent = curve.getTangentAt(u);
    side
      .set(-tangent.z, 0, tangent.x)
      .normalize()
      .multiplyScalar(PATH_WIDTH / 2);
    const p = points[i];
    positions.set([p.x + side.x, 0.01, p.z + side.z, p.x - side.x, 0.01, p.z - side.z], i * 6);
    us.set([u, u], i * 2);
    sides.set([1, -1], i * 2);
    if (i < SEGMENTS) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aU", new THREE.BufferAttribute(us, 1));
  geometry.setAttribute("aSide", new THREE.BufferAttribute(sides, 1));
  geometry.setIndex(index);
  return geometry;
}

// Soft dark disc used as a contact shadow under the boat and the buoys.
function makeBlobTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(1,7,46,0.32)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

const Blob = ({ texture, sx, sz, y = 0.005 }) => (
  <mesh rotation-x={-Math.PI / 2} position-y={y} scale={[sx, sz, 1]} renderOrder={-1}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} />
  </mesh>
);

// The outline of a cut-out image as a soft shadow: blurred, filled with the
// shadow color, with a margin so the blur is not cut off.
function makeShadowTexture(image) {
  const margin = Math.round(image.width * 0.08);
  const canvas = document.createElement("canvas");
  canvas.width = image.width + margin * 2;
  canvas.height = image.height + margin * 2;
  const ctx = canvas.getContext("2d");
  ctx.filter = `blur(${Math.round(image.width * SHADOW.blur)}px)`;
  ctx.drawImage(image, margin, margin);
  ctx.filter = "none";
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = SHADOW_COLOR;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, scaleX: canvas.width / image.width, scaleY: canvas.height / image.height };
}

// A cut-out image that always faces the camera, with its cast shadow. Its
// anchor point sits on the water at the parent's position. The shadows draw
// first, then the images back to front, so the boat passes behind the far
// buoys and every shadow stays under every object.
const Sprite = ({ url, width, anchor }) => {
  const texture = useTexture(url);
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);
  const height = (width * texture.image.height) / texture.image.width;
  const offset = [(0.5 - anchor[0]) * width, (anchor[1] - 0.5) * height];

  const shadow = useMemo(() => {
    const { texture: map, scaleX, scaleY } = makeShadowTexture(texture.image);
    const geometry = new THREE.PlaneGeometry(width * scaleX, height * scaleY);
    geometry.translate((0.5 - anchor[0]) * width, (anchor[1] - 0.5) * height, 0);
    // Flip the image under its anchor, flatten it and slant it to the left.
    // The flip turns the plane around, so the material draws both sides.
    geometry.applyMatrix4(new THREE.Matrix4().set(1, SHADOW.slant, 0, 0, 0, -SHADOW.flatten, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
    return { map, geometry };
  }, [texture, width, height, anchor]);
  useEffect(
    () => () => {
      shadow.map.dispose();
      shadow.geometry.dispose();
    },
    [shadow],
  );

  return (
    <Billboard>
      <mesh geometry={shadow.geometry} renderOrder={1.5}>
        <meshBasicMaterial
          map={shadow.map}
          transparent
          opacity={SHADOW.opacity}
          side={THREE.DoubleSide}
          depthTest={false}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[offset[0], offset[1], 0]} renderOrder={2}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </Billboard>
  );
};

// Dots on the water around the boat, like the Waymo scan. The grid rows run
// across the screen, and each dot is a flat ellipse on the water. A dot shows
// only while a scan ring passes over it: it starts small at the ring's front,
// is full size in the middle of the ring and shrinks to nothing at its back,
// so points never fade.
// Dots are a little smaller toward the edge, and shift from blue near the
// boat to light blue at the edge.
const PulseDots = ({ uniformsRef, colors }) => {
  const { geometry, uniforms } = useMemo(() => {
    // Screen right and screen down, as directions on the water (local x, z).
    const right = [Math.SQRT1_2, Math.SQRT1_2];
    const down = [-Math.SQRT1_2, Math.SQRT1_2];
    const n = Math.ceil(PULSE_RADIUS / DOT_SPACING / 0.866) + 1;
    const positions = [];
    const dists = [];
    for (let row = -n; row <= n; row += 1) {
      for (let col = -n; col <= n; col += 1) {
        const a = (col + (row % 2 ? 0.5 : 0)) * DOT_SPACING;
        const b = row * DOT_SPACING * 0.866;
        const x = a * right[0] + b * down[0];
        const z = a * right[1] + b * down[1];
        const d = Math.hypot(x, z);
        if (d <= PULSE_RADIUS) {
          positions.push(x, 0.02, z);
          dists.push(d);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("aDist", new THREE.Float32BufferAttribute(dists, 1));
    return {
      geometry: g,
      uniforms: {
        uScan: { value: new THREE.Vector2(-1, -1) },
        uBand: { value: SCAN_BAND },
        uDrift: { value: SCAN_DRIFT },
        uSize: { value: 8 },
        uRadius: { value: PULSE_RADIUS },
        uNear: { value: new THREE.Color(colors.traveled) },
        uMid: { value: new THREE.Color(colors.ring) },
        uFar: { value: new THREE.Color(colors.planned) },
      },
    };
  }, [colors]);
  uniformsRef.current = uniforms;
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry} renderOrder={1}>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={`
          attribute float aDist;
          uniform vec2 uScan;
          uniform float uSize;
          uniform float uRadius;
          uniform float uBand;
          uniform float uDrift;
          varying float vDist;
          varying float vSize;
          // Dot size under one scan at progress p (0 to 1). The ring's front
          // runs from the boat to past the edge, so at p = 1 the ring is gone.
          float ring(float p) {
            if (p <= 0.0 || p >= 1.0) return 0.0;
            float s = (p * (uRadius + uBand) - aDist) / uBand;
            if (s <= 0.0 || s >= 1.0) return 0.0;
            // Small at the front, full size in the middle, small again at the back.
            return smoothstep(0.0, 0.45, s) * (1.0 - smoothstep(0.55, 1.0, s));
          }
          void main() {
            float a = ring(uScan.x);
            float b = ring(uScan.y);
            float p = a >= b ? uScan.x : uScan.y;
            float size = max(a, b) * (1.0 - 0.4 * smoothstep(0.55, 1.0, aDist / uRadius));
            vDist = aDist;
            vSize = size;
            if (size <= 0.02) {
              // Off screen: a point of size zero still draws one pixel.
              gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
              return;
            }
            // The point itself moves out from the boat during the scan.
            vec3 pos = position;
            if (aDist > 0.0) pos.xz *= (aDist + uDrift * p) / aDist;
            gl_PointSize = uSize * size;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }`}
        fragmentShader={`
          uniform float uRadius;
          uniform vec3 uNear;
          uniform vec3 uMid;
          uniform vec3 uFar;
          varying float vDist;
          varying float vSize;
          void main() {
            if (vSize <= 0.02) discard;
            // A flat ellipse on the water: the camera looks down at 33 degrees.
            vec2 c = gl_PointCoord - 0.5;
            c.y /= 0.55;
            if (dot(c, c) > 0.25) discard;
            float r = vDist / uRadius;
            vec3 color = r < 0.55
              ? mix(uNear, uMid, smoothstep(0.2, 0.55, r))
              : mix(uMid, uFar, smoothstep(0.55, 1.0, r));
            gl_FragColor = vec4(color, 1.0);
            #include <colorspace_fragment>
          }`}
      />
    </points>
  );
};

// The path as one strip: visible from uTail to uHead, blue before uSplit and
// light blue after it, with a short blend so the color change reads as one line.
const PathLine = ({ uniformsRef, colors }) => {
  const geometry = useMemo(makeRibbon, []);
  const uniforms = useMemo(
    () => ({
      uTail: { value: 0 },
      uHead: { value: 0 },
      uSplit: { value: U_START },
      uBlend: { value: COLOR_BLEND },
      uTraveled: { value: new THREE.Color(colors.traveled) },
      uPlanned: { value: new THREE.Color(colors.planned) },
    }),
    [colors],
  );
  uniformsRef.current = uniforms;
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} renderOrder={-2}>
      <shaderMaterial
        uniforms={uniforms}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
        vertexShader={`
          attribute float aU;
          attribute float aSide;
          varying float vU;
          varying float vSide;
          void main() {
            vU = aU;
            vSide = aSide;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`}
        fragmentShader={`
          uniform float uTail;
          uniform float uHead;
          uniform float uSplit;
          uniform float uBlend;
          uniform vec3 uTraveled;
          uniform vec3 uPlanned;
          varying float vU;
          varying float vSide;
          void main() {
            // Coverage over about one pixel at the sides and at both ends,
            // so the edges stay smooth at any zoom and screen density.
            float du = fwidth(vU);
            float ends = clamp((vU - uTail) / du + 0.5, 0.0, 1.0)
                       * clamp((uHead - vU) / du + 0.5, 0.0, 1.0);
            float sides = clamp((1.0 - abs(vSide)) / fwidth(vSide) + 0.5, 0.0, 1.0);
            float a = ends * sides;
            if (a <= 0.0) discard;
            float k = smoothstep(uSplit - uBlend, uSplit + uBlend, vU);
            gl_FragColor = vec4(mix(uTraveled, uPlanned, k), a);
            #include <colorspace_fragment>
          }`}
      />
    </mesh>
  );
};

// Finds the part of the curve that is on screen, so the line draws and the
// boat leaves at a speed that does not depend on the screen size.
function visibleRange(camera) {
  const v = new THREE.Vector3();
  let first = -1;
  let last = -1;
  for (let i = 0; i <= 400; i += 1) {
    const p = curve.getPointAt(i / 400);
    // Local to world for the group rotation of +90 degrees about y.
    v.set(p.z, 0, -p.x).project(camera);
    if (Math.abs(v.x) <= 1.05 && Math.abs(v.y) <= 1.05) {
      if (first < 0) first = i / 400;
      last = i / 400;
    }
  }
  return { uIn: Math.max(0, first), uOut: Math.min(1, last) };
}

const Course = ({ still }) => {
  const blob = useMemo(makeBlobTexture, []);
  const boatRef = useRef();
  const pulseUniforms = useRef();
  const pathUniforms = useRef();
  const ringRefs = useRef([]);
  const rippleRefs = useRef([]);
  const view = useRef({ uIn: 0, uOut: 1, exit: 20 });
  const clock = useRef(still ? T.end : 0);
  const out = useRef(0);
  const { camera, gl, size, invalidate } = useThree();
  const colors = useMemo(() => readColors(gl.domElement), [gl]);

  // Wide screens: 30 m of water across, boat right of center under the title.
  // Portrait screens: 16 m across, boat lower, so the title keeps the top half.
  useEffect(() => {
    const portrait = size.width < size.height;
    const zoom = size.width / (portrait ? 16 : 30);
    const [fx, fy] = portrait ? [0.38, 0.74] : [0.57, 0.66];
    const right = new THREE.Vector3(1, 0, -1).normalize();
    const up = new THREE.Vector3().crossVectors(right, CAMERA_OFFSET.clone().negate().normalize());
    const target = new THREE.Vector3()
      .addScaledVector(right, (-(fx - 0.5) * size.width) / zoom)
      .addScaledVector(up, ((fy - 0.5) * size.height) / zoom);
    camera.position.copy(target).add(CAMERA_OFFSET);
    camera.lookAt(target);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (pulseUniforms.current) pulseUniforms.current.uSize.value = DOT_SIZE * zoom * gl.getPixelRatio();
    // One meter forward is cos(45°) meters to the right on screen
    const toEdge = ((1 - fx) * size.width) / (zoom * Math.SQRT1_2);
    view.current = { ...visibleRange(camera), exit: toEdge - HOLD_X + BOAT_SPRITE.width };
    invalidate();
  }, [camera, gl, invalidate, size.width, size.height]);

  useEffect(() => () => blob.dispose(), [blob]);

  const buoyDist = useMemo(() => BUOYS.map((b) => Math.hypot(b.x, b.z)), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const { uIn, uOut, exit } = view.current;

    // Scroll drives the boat out. A scroll during the intro also speeds it up.
    const scrolled = still ? 0 : clamp01(window.scrollY / (size.height * EXIT_SCROLL));
    const goal = exit * scrolled * scrolled * (1.6 - 0.6 * scrolled);
    out.current += (goal - out.current) * (1 - Math.exp(-dt * 9));
    clock.current += dt * (scrolled > 0.03 && clock.current < T.end ? 4 : 1);
    const t = clock.current;

    const pu = pulseUniforms.current;
    if (pu) pu.uScan.value.set((t - T.pulses[0]) / T.pulseDur, (t - T.pulses[1]) / T.pulseDur);

    BUOYS.forEach((_buoy, i) => {
      const ring = ringRefs.current[i];
      const ripple = rippleRefs.current[i];
      if (!ring || !ripple) return;
      let age = -1;
      if (buoyDist[i] <= PULSE_RADIUS) {
        T.pulses.forEach((start) => {
          const reached = start + (T.pulseDur * buoyDist[i]) / (PULSE_RADIUS + SCAN_BAND);
          if (t >= reached) age = t - reached;
        });
      }

      const fadeStart = LOCK.fadeIn + LOCK.hold;
      const gone = age < 0 ? 1 : smoothstep(progress(age, fadeStart, LOCK.fadeOut));
      const lockA = age < 0 ? 0 : progress(age, 0, LOCK.fadeIn) * (1 - gone) * LOCK.opacity;
      const lockS = lerp(LOCK.from, 1, springStep(Math.max(age, 0), LOCK_SPRING)) * (1 - 0.08 * gone);
      ring.scale.set(lockS, lockS, 1);
      ring.material.opacity = lockA;
      ring.visible = lockA > 0.005;

      const r = age < 0 ? 1 : progress(age, 0, RIPPLE.dur);
      const rippleS = lerp(1, RIPPLE.scale, easeOut(r));
      const rippleA = RIPPLE.opacity * (1 - r) * (1 - r);
      ripple.scale.set(rippleS, rippleS, 1);
      ripple.material.opacity = rippleA;
      ripple.visible = rippleA > 0.005;
    });

    const x = boatX(t, out.current);
    const drawn = easeInOut(progress(t, T.draw, T.drawDur));
    const lu = pathUniforms.current;
    if (lu) {
      lu.uTail.value = t < T.draw ? 1 : 0;
      lu.uHead.value = t < T.draw ? 0 : drawn >= 1 ? 1 : lerp(uIn, uOut, drawn);
      lu.uSplit.value = curveU(x);
    }

    const b = boatRef.current;
    if (b) {
      b.position.set(x, 0, 0);
      // A slow bob on the water. Only the image moves, so the shadow stays put.
      b.children[1].position.y = still ? 0 : Math.sin(t * 2.1) * 0.03;
    }
  });

  return (
    <group rotation-y={Math.PI / 2}>
      <PathLine uniformsRef={pathUniforms} colors={colors} />
      <PulseDots uniformsRef={pulseUniforms} colors={colors} />

      {BUOYS.map((buoy, i) => (
        <group key={i} position={[buoy.x, 0, buoy.z]}>
          <Blob texture={blob} sx={0.9} sz={0.9} />
          <Sprite {...buoy} />
          <mesh ref={(el) => (ringRefs.current[i] = el)} rotation-x={-Math.PI / 2} position-y={0.03} visible={false}>
            <ringGeometry args={[0.42, 0.5, 40]} />
            <meshBasicMaterial color={colors.ring} transparent opacity={0} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh ref={(el) => (rippleRefs.current[i] = el)} rotation-x={-Math.PI / 2} position-y={0.03} visible={false}>
            <ringGeometry args={[0.47, 0.5, 48]} />
            <meshBasicMaterial color={colors.ring} transparent opacity={0} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      ))}

      <group ref={boatRef}>
        <Blob texture={blob} sx={3.2} sz={2} />
        <group>
          <Sprite {...BOAT_SPRITE} />
        </group>
      </group>
    </group>
  );
};

/** playing: false stops the render loop. still: draws only the final frame. */
const CourseScene = ({ playing, still }) => (
  <Canvas
    orthographic
    frameloop={still ? 'demand' : playing ? 'always' : 'never'}
    dpr={[1, 2]}
    camera={{ position: [19.1, 18.5, 19.1], near: 0.1, far: 200, zoom: 50 }}
    gl={{ alpha: true, antialias: true }}
    aria-hidden="true"
  >
    <Suspense fallback={null}>
      <Course still={still} />
    </Suspense>
  </Canvas>
);

export default CourseScene;
