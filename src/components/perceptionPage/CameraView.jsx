import { useId } from "react";

// Drawn camera frame of a RoboBoat course. The same scene shows each perception stage.
// viewBox 0 0 640 400, horizon at y = 150.

// Detections and LiDAR hits in Neutral, the rest of the LiDAR points in Principal.
const NEUTRAL = "#CCEAFF";
const PRINCIPAL = "#0165C5";
const COLORS = {
  red: "#E5484D",
  green: "#30C77B",
  yellow: "#F5C542",
  blue: "#3B82F6",
  black: "#2A2A33",
};

// x, y: base of the object on the water. r: buoy radius. h: pole height.
export const OBJECTS = [
  { id: "red_pole", kind: "pole", color: COLORS.red, x: 170, y: 214, h: 68, conf: "0.93", range: "14.2 m" },
  { id: "green_pole", kind: "pole", color: COLORS.green, x: 468, y: 212, h: 66, conf: "0.95", range: "14.6 m" },
  { id: "red_buoy", kind: "buoy", color: COLORS.red, x: 252, y: 180, r: 8, conf: "0.71", range: "23.4 m" },
  { id: "green_buoy", kind: "buoy", color: COLORS.green, x: 392, y: 178, r: 8, conf: "0.68", range: "24.1 m" },
  { id: "yellow_buoy", kind: "buoy", color: COLORS.yellow, x: 305, y: 252, r: 15, conf: "0.89", range: "8.4 m" },
  { id: "black_buoy", kind: "buoy", color: COLORS.black, x: 522, y: 290, r: 19, conf: "0.86", range: "6.9 m" },
  { id: "blue_buoy", kind: "buoy", color: COLORS.blue, x: 104, y: 312, r: 21, conf: "0.90", range: "5.6 m" },
];

const box = (o) =>
  o.kind === "pole"
    ? { x: o.x - 11, y: o.y - o.h - 8, w: 22, h: o.h + 14 }
    : { x: o.x - o.r - 5, y: o.y - 2 * o.r - 5, w: 2 * o.r + 10, h: 2 * o.r + 10 };

// Small deterministic offset, so the noisy profiles look the same on every render.
const wobble = (i, amount) => ({
  dx: (((i * 37) % 7) / 3 - 1) * amount,
  dy: (((i * 53) % 5) / 2 - 1) * amount,
});

const Water = ({ uid }) => (
  <>
    <defs>
      <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#01072E" />
        <stop offset="1" stopColor="#23447F" />
      </linearGradient>
      <linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1042A2" />
        <stop offset="1" stopColor="#01072E" />
      </linearGradient>
    </defs>
    <rect width="640" height="150" fill={`url(#${uid}-sky)`} />
    <rect y="150" width="640" height="250" fill={`url(#${uid}-water)`} />
    {/* Far shore */}
    <path d="M0 150 L40 141 L90 145 L150 136 L210 143 L300 139 L380 144 L450 134 L530 142 L640 138 L640 150 Z" fill="#01072E" />
    {/* Wave lines, closer together near the horizon */}
    {[158, 166, 177, 191, 210, 234, 264, 300, 344].map((y, i) => (
      <path
        key={y}
        d={`M0 ${y} q 20 -${1 + i * 0.6} 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0 t 40 0`}
        fill="none"
        stroke="#FEFEFE"
        strokeOpacity={0.05 + i * 0.012}
      />
    ))}
  </>
);

const SceneObject = ({ o }) =>
  o.kind === "pole" ? (
    <g>
      <rect x={o.x - 4} y={o.y - o.h} width="8" height={o.h} rx="2" fill={o.color} />
      <rect x={o.x - 4} y={o.y - o.h} width="3" height={o.h} fill="#FEFEFE" opacity="0.2" />
      <ellipse cx={o.x} cy={o.y + 2} rx="9" ry="2.5" fill={o.color} opacity="0.35" />
    </g>
  ) : (
    <g>
      <ellipse cx={o.x} cy={o.y + 2} rx={o.r * 1.2} ry={o.r * 0.3} fill={o.color} opacity="0.35" />
      <circle cx={o.x} cy={o.y - o.r} r={o.r} fill={o.color} stroke={o.color === COLORS.black ? "#5A5F78" : "none"} />
      <circle cx={o.x - o.r * 0.35} cy={o.y - o.r * 1.35} r={o.r * 0.3} fill="#FEFEFE" opacity="0.35" />
    </g>
  );

const Detection = ({ o, i, jitter = 0, showRange = false, label }) => {
  const b = box(o);
  const { dx, dy } = wobble(i, jitter);
  const text = label ?? `${o.id} ${o.conf}`;
  const above = b.y > 30;
  return (
    <g fontFamily="ui-monospace, SFMono-Regular, monospace" fontSize="10">
      <rect x={b.x + dx} y={b.y + dy} width={b.w} height={b.h} rx="2" fill="none" stroke={NEUTRAL} strokeWidth="1.5" />
      <rect x={b.x + dx} y={above ? b.y + dy - 15 : b.y + dy + b.h} width={text.length * 6 + 8} height="14" rx="2" fill={NEUTRAL} />
      <text x={b.x + dx + 4} y={above ? b.y + dy - 4 : b.y + dy + b.h + 11} fill="#01072E">
        {text}
      </text>
      {showRange && (
        <g>
          <rect x={b.x + dx} y={b.y + dy + b.h + 3} width={o.range.length * 6.4 + 8} height="14" rx="2" fill="#CCEAFF" />
          <text x={b.x + dx + 4} y={b.y + dy + b.h + 14} fill="#01072E">
            {o.range}
          </text>
        </g>
      )}
    </g>
  );
};

// LiDAR rings projected onto the image. Points inside a box glow.
const LidarPoints = ({ offset = { dx: 0, dy: 0 } }) => {
  const rows = [158, 170, 186, 206, 232, 264, 302, 346, 392];
  const boxes = OBJECTS.map(box);
  const inside = (x, y) => boxes.some((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  const pts = [];
  rows.forEach((ry, r) => {
    const step = 6 + r * 1.2;
    for (let x = 4; x < 640; x += step) {
      const y = ry + Math.sin(x / 37 + r) * 2;
      const hit = inside(x, y);
      pts.push(<circle key={`${r}-${x}`} cx={x + offset.dx} cy={y + offset.dy} r={hit ? 2.2 : 1.3} fill={hit ? NEUTRAL : PRINCIPAL} opacity={hit ? 1 : 0.8} />);
    }
  });
  // Points on the objects themselves, so the poles and buoys get returns.
  OBJECTS.forEach((o, i) => {
    const b = box(o);
    for (let k = 0; k < 6; k++) {
      const x = b.x + b.w * (0.25 + ((k * 37 + i * 11) % 50) / 100);
      const y = b.y + b.h * (0.3 + ((k * 23 + i * 7) % 60) / 100);
      pts.push(<circle key={`o${i}-${k}`} cx={x + offset.dx} cy={y + offset.dy} r="2.2" fill="#CCEAFF" />);
    }
  });
  return <g>{pts}</g>;
};

/**
 * stage: "camera" | "detect" | "points" (LiDAR points only) | "range"
 * profile: undefined | "ideal" | "real" | "harsh" (simulator degradation)
 * lidarOffset: shifts the LiDAR points, to show a bad calibration
 */
const CameraView = ({ stage = "camera", profile, lidarOffset, className = "", title }) => {
  const uid = `cv${useId().replace(/:/g, "")}`;
  const missed = profile === "harsh" ? ["red_buoy", "green_buoy", "black_buoy"] : profile === "real" ? ["green_buoy"] : [];
  const jitter = profile === "harsh" ? 6 : profile === "real" ? 2 : 0;
  const showBoxes = stage === "detect" || stage === "range" || profile;
  return (
    <svg viewBox="0 0 640 400" className={`block h-auto w-full ${className}`} role="img" aria-label={title ?? "Camera view of a course with buoys and poles"}>
      <Water uid={uid} />
      {OBJECTS.map((o) => (
        <SceneObject key={o.id} o={o} />
      ))}
      {profile === "harsh" && (
        <g>
          <circle cx="560" cy="120" r="140" fill="#FFF6D6" opacity="0.18" />
          {Array.from({ length: 40 }).map((_, i) => (
            <circle key={i} cx={360 + ((i * 47) % 280)} cy={160 + ((i * 29) % 90)} r={1 + (i % 3) * 0.6} fill="#FEFEFE" opacity="0.7" />
          ))}
          {[
            [140, 90, 26],
            [330, 60, 18],
            [470, 330, 30],
          ].map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} fill="#FEFEFE" opacity="0.08" stroke="#FEFEFE" strokeOpacity="0.25" />
          ))}
        </g>
      )}
      {(stage === "range" || stage === "points") && <LidarPoints offset={lidarOffset} />}
      {showBoxes &&
        OBJECTS.map((o, i) =>
          missed.includes(o.id) ? null : <Detection key={o.id} o={o} i={i} jitter={jitter} showRange={stage === "range" && !lidarOffset} />
        )}
      {profile === "harsh" && <Detection o={{ id: "yellow_buoy", kind: "buoy", x: 560, y: 222, r: 7, conf: "0.31" }} i={9} label="yellow_buoy 0.31" />}
      {/* Frame corners, like a camera viewfinder */}
      <g stroke="#FEFEFE" strokeOpacity="0.5" strokeWidth="2" fill="none">
        <path d="M14 34 V14 H34" />
        <path d="M606 14 H626 V34" />
        <path d="M14 366 V386 H34" />
        <path d="M606 386 H626 V366" />
      </g>
    </svg>
  );
};

export default CameraView;
