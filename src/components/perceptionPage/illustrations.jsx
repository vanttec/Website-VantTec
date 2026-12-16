import { useId } from "react";

const useSvgId = () => `m${useId().replace(/:/g, "")}`;

// Top-down SVG maps for the pipeline stages "remember" and "decide". viewBox 0 0 640 400.

// VantTEC design system: Principal and Neutral. See theme.js.
const BLUE = "#0165C5";
const NEUTRAL = "#CCEAFF";
const BUOY = {
  red: "#E5484D",
  green: "#30C77B",
  yellow: "#F5C542",
  blue: "#3B82F6",
  black: "#2A2A33",
};

// Top-down catamaran, pointing to +x.
export const BoatGlyph = ({ x = 0, y = 0, rotate = 0, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
    <path d="M-30 -17 H16 Q32 -17 35 -11.5 Q32 -6 16 -6 H-30 Z" fill="#23447F" stroke="#CCEAFF" strokeWidth="1.5" />
    <path d="M-30 6 H16 Q32 6 35 11.5 Q32 17 16 17 H-30 Z" fill="#23447F" stroke="#CCEAFF" strokeWidth="1.5" />
    <rect x="-23" y="-10" width="34" height="20" rx="4" fill="#1042A2" stroke="#CCEAFF" strokeWidth="1.5" />
    <circle cx="3" cy="0" r="4.5" fill={BLUE} stroke="#CCEAFF" strokeWidth="1" />
  </g>
);

const MapBase = ({ id }) => (
  <>
    <defs>
      <pattern id={id} width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0V32" fill="none" stroke="#23447F" strokeWidth="1" />
      </pattern>
    </defs>
    <rect width="640" height="400" fill="#01072E" />
    <rect width="640" height="400" fill={`url(#${id})`} />
  </>
);

// The same course as the camera view, seen from above.
const MAP = [
  { id: 1, x: 250, y: 110, c: BUOY.red },
  { id: 2, x: 390, y: 105, c: BUOY.green },
  { id: 3, x: 280, y: 40, c: BUOY.red },
  { id: 4, x: 370, y: 36, c: BUOY.green },
  { id: 5, x: 322, y: 210, c: BUOY.yellow },
  { id: 6, x: 430, y: 250, c: BUOY.black },
  { id: 7, x: 190, y: 280, c: BUOY.blue },
];

export const RememberArt = () => {
  const uid = useSvgId();
  return (
  <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="Map of the course with every object, its id and its color vote">
    <MapBase id={uid} />
    <path d="M320 360 L120 30 L520 30 Z" fill={BLUE} fillOpacity="0.12" />
    {MAP.map((b) => (
      <g key={b.id}>
        {[3, 2, 1].map((k) => (
          <circle key={k} cx={b.x + k * 6} cy={b.y + k * 4} r="5" fill={b.c} opacity={0.12 * (4 - k)} />
        ))}
        <circle cx={b.x} cy={b.y} r="9" fill={b.c} stroke={b.c === BUOY.black ? "#8A8FA8" : "none"} />
        <circle cx={b.x} cy={b.y} r="20" fill="none" stroke={NEUTRAL} strokeOpacity="0.7" strokeDasharray="3 4" />
        <text x={b.x + 26} y={b.y + 4} fontFamily="ui-monospace, monospace" fontSize="11" fill="#E5E8EF">
          id {b.id}
        </text>
      </g>
    ))}
    <g transform="translate(470 310)" fontFamily="ui-monospace, monospace" fontSize="11" fill="#E5E8EF">
      <rect x="-14" y="-24" width="170" height="72" rx="6" fill="#01072E" stroke="#1042A2" />
      <text x="0" y="-6">id 1 · color vote</text>
      <rect x="0" y="6" width="110" height="8" rx="2" fill={BUOY.red} />
      <text x="118" y="14">12</text>
      <rect x="0" y="26" width="10" height="8" rx="2" fill={BUOY.green} />
      <text x="18" y="34">1</text>
    </g>
    <BoatGlyph x={320} y={370} rotate={-90} scale={0.9} />
  </svg>
  );
};

const ROUTE = "M320 345 C 320 310, 262 290, 262 245 S 300 160, 320 108 S 325 60, 325 14";

export const PlanArt = () => {
  const uid = useSvgId();
  return (
  <svg viewBox="0 0 640 400" className="block h-auto w-full" role="img" aria-label="The planner draws a smooth route through the gates and around obstacles">
    <MapBase id={`${uid}-grid`} />
    <defs>
      <linearGradient id={`${uid}-path`} x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor={BLUE} />
        <stop offset="1" stopColor={NEUTRAL} />
      </linearGradient>
    </defs>
    {/* Cells the A* search explored */}
    {Array.from({ length: 24 }).map((_, i) => (
      <rect key={i} x={224 + ((i * 3) % 4) * 32} y={340 - Math.floor(i / 2) * 26} width="32" height="26" fill={NEUTRAL} fillOpacity="0.07" />
    ))}
    {/* Safety margins around obstacles */}
    {MAP.filter((b) => b.id >= 5).map((b) => (
      <circle key={b.id} cx={b.x} cy={b.y} r="34" fill={b.c} fillOpacity="0.12" stroke={b.c === BUOY.black ? "#8A8FA8" : b.c} strokeOpacity="0.5" strokeDasharray="3 4" />
    ))}
    <line x1="250" y1="110" x2="390" y2="105" stroke="#E5E8EF" strokeOpacity="0.3" strokeDasharray="3 5" />
    <line x1="280" y1="40" x2="370" y2="36" stroke="#E5E8EF" strokeOpacity="0.3" strokeDasharray="3 5" />
    <path d={ROUTE} fill="none" stroke="#01072E" strokeWidth="16" strokeLinecap="round" />
    <path d={ROUTE} fill="none" stroke={`url(#${uid}-path)`} strokeWidth="8" strokeLinecap="round" />
    {MAP.map((b) => (
      <circle key={b.id} cx={b.x} cy={b.y} r="9" fill={b.c} stroke={b.c === BUOY.black ? "#8A8FA8" : "none"} />
    ))}
    <BoatGlyph x={320} y={370} rotate={-90} scale={0.9} />
  </svg>
  );
};
