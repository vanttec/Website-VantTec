import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, useTexture } from "@react-three/drei";
import { cubicBezier } from "framer-motion";
import * as THREE from "three";
import boatIso from "../../assets/perception/boat-iso.webp";
import greenBall from "../../assets/perception/buoy-green-ball.webp";
import redBall from "../../assets/perception/buoy-red-ball.webp";
import greenPole from "../../assets/perception/buoy-green-pole.webp";
import redPole from "../../assets/perception/buoy-red-pole.webp";

// Intro of the perception hero. Seen from above at an isometric angle.
// The boat and the buoys are cut-out renders that always face the camera, so
// the boat never turns: it moves along a straight line, like the car on the
// Waymo page. The boat stays at the center of the screen the whole time:
// 1. the boat glides in and stops in front of two gates of red and green buoys,
// 2. a LiDAR pulse spreads out twice and marks the buoys it reaches,
// 3. the path draws as one line: blue behind the boat, green ahead of it,
// 4. the boat drives through both gates while the line erases behind it,
// 5. once the boat stops past the gates, it fades with the buoys where they
//    stand, and the rest of the line erases out of the screen.

const easeOut = cubicBezier(0.23, 1, 0.32, 1);
const easeInOut = cubicBezier(0.77, 0, 0.175, 1);

// Timeline in seconds, counted from the first rendered frame of a run.
const T = {
  entry: 0,
  entryDur: 1.2,
  pulses: [1.1, 1.95],
  pulseDur: 1.3,
  draw: 3.0,
  drawDur: 1.0,
  drive: 4.3,
  driveDur: 2.6,
  vanish: 7.0,
  vanishDur: 0.5,
  erase: 7.0,
  eraseDur: 0.8,
  fade: 7.8,
  end: 8.0,
};

// How far back on the path the boat starts its entry, in meters.
const ENTRY_DISTANCE = 2.2;
// How far the boat drives at the end, in meters: through both gates, until
// its stern is clear of the second one.
const DRIVE_DISTANCE = 6.8;

// VantTEC design system: Intern blue for the path already traveled, Principal
// blue for the plan ahead and for the LiDAR.
const COLORS = {
  traveled: "#0165C5",
  planned: "#CCEAFF",
  pulse: "#0165C5",
};

// Course in local coordinates: +x is forward, +z is starboard (right).
// The group rotation below turns +x toward the top right of the screen, the
// direction the bow points in the boat image. Like the Waymo line, the path
// enters from the bottom of the screen and turns once, behind the boat. The
// boat only ever moves on the straight part after the turn, so its image
// never has to turn. The course is compact, so the far buoys stay clear of
// the navigation bar.
const TURN = { x: -3.5, radius: 2 };
const PATH_POINTS = [
  // In from the bottom right of the screen, heading to port.
  [TURN.x - TURN.radius, 16],
  [TURN.x - TURN.radius, 8],
  // A quarter turn to starboard onto the straight line.
  ...Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI - (i * Math.PI) / 12;
    return [TURN.x + TURN.radius * Math.cos(a), TURN.radius - TURN.radius * Math.sin(a)];
  }),
  // Straight through both gates and out at the top right.
  [-1.5, 0],
  [0, 0],
  [30, 0],
].map(([x, z]) => new THREE.Vector3(x, 0, z));

// The boat image: its width in meters, and the point of the image, as
// fractions from its top left, that sits on the water at the boat's position.
const BOAT_SPRITE = { url: boatIso, width: 2.4, anchor: [0.48, 0.67] };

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

const PULSE_RADIUS = 3.8;
const PATH_WIDTH = 0.85;
const SEGMENTS = 800;

const curve = new THREE.CatmullRomCurve3(PATH_POINTS, false, "centripetal");
const CURVE_LENGTH = curve.getLength();
// Width of the soft blend from blue to green, in curve units (0 to 1).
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

// One flat strip along the whole curve. Each vertex stores its position on the
// curve (aU), so the shader can trim the strip and color it in one draw call.
function makeRibbon() {
  const points = curve.getSpacedPoints(SEGMENTS);
  const positions = new Float32Array((SEGMENTS + 1) * 2 * 3);
  const us = new Float32Array((SEGMENTS + 1) * 2);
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
    if (i < SEGMENTS) {
      const a = i * 2;
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aU", new THREE.BufferAttribute(us, 1));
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
  <mesh rotation-x={-Math.PI / 2} position-y={y} scale={[sx, sz, 1]} renderOrder={-1} userData={{ fades: true }}>
    <planeGeometry args={[1, 1]} />
    <meshBasicMaterial map={texture} transparent depthWrite={false} />
  </mesh>
);

// A cut-out image that always faces the camera. Its anchor point sits on the
// water at the parent's position. The images draw after everything on the
// water, back to front, so the boat passes behind the far buoys.
const Sprite = ({ url, width, anchor }) => {
  const texture = useTexture(url);
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);
  const height = (width * texture.image.height) / texture.image.width;
  return (
    <Billboard>
      <mesh position={[(0.5 - anchor[0]) * width, (anchor[1] - 0.5) * height, 0]} renderOrder={2} userData={{ fades: true }}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial map={texture} transparent depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </Billboard>
  );
};

// Dots on a hexagonal grid around the boat. The fragment shader lights the
// dots inside each pulse front, brightest at the front itself.
const PulseDots = ({ uniformsRef }) => {
  const { gl } = useThree();
  const { geometry, uniforms } = useMemo(() => {
    const spacing = 0.24;
    const positions = [];
    const dists = [];
    for (let row = -30; row <= 30; row += 1) {
      for (let col = -30; col <= 30; col += 1) {
        const x = col * spacing + (row % 2 ? spacing / 2 : 0);
        const z = row * spacing * 0.866;
        const d = Math.hypot(x, z);
        if (d > 0.9 && d <= PULSE_RADIUS) {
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
        uFront: { value: new THREE.Vector2(0, 0) },
        uFade: { value: new THREE.Vector2(0, 0) },
        uSize: { value: 3.2 * gl.getPixelRatio() },
        uRadius: { value: PULSE_RADIUS },
        uColor: { value: new THREE.Color(COLORS.pulse) },
      },
    };
  }, [gl]);
  uniformsRef.current = uniforms;

  return (
    <points geometry={geometry} renderOrder={1}>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        vertexShader={`
          attribute float aDist;
          uniform float uSize;
          varying float vDist;
          void main() {
            vDist = aDist;
            gl_PointSize = uSize;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }`}
        fragmentShader={`
          uniform vec2 uFront;
          uniform vec2 uFade;
          uniform float uRadius;
          uniform vec3 uColor;
          varying float vDist;
          float pulse(float front, float fade) {
            if (front <= 0.0 || vDist > front) return 0.0;
            return (0.15 + 0.85 * smoothstep(front - 1.6, front, vDist)) * fade;
          }
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            if (dot(c, c) > 0.25) discard;
            float a = max(pulse(uFront.x, uFade.x), pulse(uFront.y, uFade.y));
            a *= 1.0 - 0.5 * vDist / uRadius;
            if (a < 0.01) discard;
            gl_FragColor = vec4(uColor, a);
            #include <colorspace_fragment>
          }`}
      />
    </points>
  );
};

// The path as one strip: visible from uTail to uHead, blue before uSplit and
// green after it, with a short blend so the color change reads as one line.
const PathLine = ({ uniformsRef }) => {
  const geometry = useMemo(makeRibbon, []);
  const uniforms = useMemo(
    () => ({
      uTail: { value: 0 },
      uHead: { value: 0 },
      uSplit: { value: U_START },
      uBlend: { value: COLOR_BLEND },
      uTraveled: { value: new THREE.Color(COLORS.traveled) },
      uPlanned: { value: new THREE.Color(COLORS.planned) },
    }),
    [],
  );
  uniformsRef.current = uniforms;
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} renderOrder={-2}>
      <shaderMaterial
        uniforms={uniforms}
        side={THREE.DoubleSide}
        depthWrite={false}
        vertexShader={`
          attribute float aU;
          varying float vU;
          void main() {
            vU = aU;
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
          void main() {
            if (vU < uTail || vU > uHead) discard;
            float k = smoothstep(uSplit - uBlend, uSplit + uBlend, vU);
            gl_FragColor = vec4(mix(uTraveled, uPlanned, k), 1.0);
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

const Course = ({ runId, onReady, onFadeOut, onEnd }) => {
  const blob = useMemo(makeBlobTexture, []);
  const boatRef = useRef();
  const pulseUniforms = useRef();
  const pathUniforms = useRef();
  const ringRefs = useRef([]);
  const fadeGroup = useRef();
  const range = useRef({ uIn: 0, uOut: 1 });
  const clock = useRef(null);
  const { camera, size } = useThree();

  // Fit about 15 m of water across a desktop screen, 12 m across a phone. The
  // camera looks a little ahead of the boat, and a little more on a phone, so
  // the whole drive fits. It also sits a little low, so the floating
  // navigation bar never covers the course.
  useEffect(() => {
    const phone = size.width < 768;
    const ahead = phone ? 4 : 2;
    // Local (x, z) to world for the group rotation: (z, -x).
    const target = new THREE.Vector3(-0.9, 0, -ahead);
    camera.position.copy(target).add(CAMERA_OFFSET);
    camera.lookAt(target);
    camera.zoom = size.width / (phone ? 12 : 15);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    range.current = visibleRange(camera);
  }, [camera, size.width, size.height]);

  // A new run starts the timeline from zero.
  useEffect(() => {
    clock.current = { t: 0, ready: false, faded: false, ended: false };
  }, [runId]);

  useEffect(() => () => blob.dispose(), [blob]);

  const buoyDist = useMemo(() => BUOYS.map((b) => Math.hypot(b.x, b.z)), []);

  useFrame((_, delta) => {
    const c = clock.current;
    if (!c) return;
    if (!c.ready) {
      c.ready = true;
      onReady();
    }
    c.t += Math.min(delta, 0.1);
    const t = c.t;
    const { uIn, uOut } = range.current;

    // LiDAR pulses.
    const fronts = T.pulses.map((start) => {
      const p = progress(t, start, T.pulseDur);
      return { front: p > 0 ? easeOut(p) * PULSE_RADIUS : 0, fade: 1 - THREE.MathUtils.smoothstep(p, 0.55, 1) };
    });
    const pu = pulseUniforms.current;
    if (pu) {
      pu.uFront.value.set(fronts[0].front, fronts[1].front);
      pu.uFade.value.set(fronts[0].fade, fronts[1].fade);
    }

    // Detection rings: each buoy the pulse reaches lights up, then fades.
    BUOYS.forEach((_, i) => {
      const ring = ringRefs.current[i];
      if (!ring) return;
      let a = 0;
      if (buoyDist[i] <= PULSE_RADIUS) {
        T.pulses.forEach((start) => {
          const reached = start + T.pulseDur * invEaseOut(buoyDist[i] / PULSE_RADIUS);
          if (t >= reached) a = Math.max(a, Math.exp(-(t - reached) * 2.2));
        });
      }
      ring.material.opacity = a * 0.9;
      ring.visible = a > 0.01;
    });

    // The line draws in one sweep across the screen, from where it enters at
    // the bottom to where it leaves at the top right.
    const draw = easeInOut(progress(t, T.draw, T.drawDur));
    const head = draw >= 1 ? 1 : lerp(uIn, uOut, draw);

    // The boat glides in, then drives through both gates and stops.
    const uEntry = Math.max(0, U_START - ENTRY_DISTANCE / CURVE_LENGTH);
    const uDrive = U_START + DRIVE_DISTANCE / CURVE_LENGTH;
    const drive = easeInOut(progress(t, T.drive, T.driveDur));
    const uBoat = t < T.drive ? lerp(uEntry, U_START, easeOut(progress(t, T.entry, T.entryDur))) : lerp(U_START, uDrive, drive);

    // The line erases from its tail: during the drive it closes in on the
    // boat and reaches it as the boat stops. Then the rest of the line erases
    // past the boat and out at the top right.
    let tail = 0;
    if (t < T.draw) tail = 1;
    else if (t >= T.erase) tail = lerp(uDrive, uOut, easeInOut(progress(t, T.erase, T.eraseDur)));
    else if (t >= T.drive) tail = lerp(uIn, uDrive, drive);
    const lu = pathUniforms.current;
    if (lu) {
      lu.uTail.value = tail;
      lu.uHead.value = t < T.draw ? 0 : head;
      lu.uSplit.value = uBoat;
    }

    // The boat, the buoys and their shadows fade where they stand as the
    // erasing tail reaches the boat.
    const vanish = 1 - easeOut(progress(t, T.vanish, T.vanishDur));
    const g = fadeGroup.current;
    if (g && g.userData.opacity !== vanish) {
      g.userData.opacity = vanish;
      g.traverse((o) => {
        if (o.isMesh && o.userData.fades) o.material.opacity = vanish;
      });
    }

    const b = boatRef.current;
    if (b) {
      const pos = curve.getPointAt(uBoat);
      b.position.set(pos.x, 0, pos.z);
      // A slow bob on the water. Only the image moves, so the shadow stays put.
      b.children[1].position.y = Math.sin(t * 2.1) * 0.02;
    }

    if (!c.faded && t >= T.fade) {
      c.faded = true;
      onFadeOut();
    }
    if (!c.ended && t >= T.end) {
      c.ended = true;
      onEnd();
    }
  });

  return (
    <group rotation-y={Math.PI / 2}>
      <PathLine uniformsRef={pathUniforms} />
      <PulseDots uniformsRef={pulseUniforms} />

      <group ref={fadeGroup}>
        {BUOYS.map((buoy, i) => (
          <group key={i} position={[buoy.x, 0, buoy.z]}>
            <Blob texture={blob} sx={0.9} sz={0.9} />
            <Sprite {...buoy} />
            <mesh ref={(el) => (ringRefs.current[i] = el)} rotation-x={-Math.PI / 2} position-y={0.03} visible={false}>
              <ringGeometry args={[0.42, 0.5, 40]} />
              <meshBasicMaterial color={COLORS.pulse} transparent opacity={0} depthWrite={false} toneMapped={false} />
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
    </group>
  );
};

// Inverse of easeOut on [0, 1], found by bisection. Gives the pulse time at
// which the front reaches a given fraction of the radius.
function invEaseOut(y) {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 20; i += 1) {
    const mid = (lo + hi) / 2;
    if (easeOut(mid) < y) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// playing: false stops rendering, for example while the hero is off screen.
// runId: a new value restarts the timeline from zero.
const CourseScene = ({ playing, runId, onReady, onFadeOut, onEnd }) => (
  <Canvas
    orthographic
    frameloop={playing ? "always" : "never"}
    dpr={[1, 2]}
    camera={{ position: [19.1, 18.5, 19.1], near: 0.1, far: 200, zoom: 50 }}
    gl={{ alpha: true, antialias: true }}
    aria-hidden="true"
  >
    <Suspense fallback={null}>
      <Course runId={runId} onReady={onReady} onFadeOut={onFadeOut} onEnd={onEnd} />
    </Suspense>
  </Canvas>
);

export default CourseScene;
