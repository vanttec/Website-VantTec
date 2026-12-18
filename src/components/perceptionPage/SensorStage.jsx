import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import boatTop from "../../assets/perception/boat-top.webp";
import LidarCloud from "./LidarCloud";
import CameraCone from "./CameraCone";
import InsFix from "./InsFix";
import FusionPulse from "./FusionPulse";

// The boat seen from above, with the LiDAR around it, like the car in the
// Waymo "multiple dimensions" section. viewBox 0 0 1010 722, the shape of
// Waymo's stage. The LiDAR, the camera, and the INS are animated. The fusion
// tab shows a ring of dots that breathes out of the boat. It is not part of
// the overview's sequence, because it is not a sensor: it shows only when
// its tab is open, as Compute does on Waymo.

const W = 1010;
const H = 722;

// The render is 988 × 537 with the bow on the right. The stage turns it by
// 180°, so the bow points left, like the car on Waymo's stage. A half turn
// keeps the sponsor names readable, which a mirror image would not. The boat
// is 16% of the stage width: Waymo's car is 14%, and the boat is wider.
const BOAT = { w: 160, h: (160 * 537) / 988 };
BOAT.x = W / 2 - BOAT.w / 2;
BOAT.y = H / 2 - BOAT.h / 2;
// A point of the render, given as a fraction of its width and height in the
// render file, placed on the turned boat.
const at = (fx, fy) => ({ x: BOAT.x + (1 - fx) * BOAT.w, y: BOAT.y + (1 - fy) * BOAT.h });
const LIDAR = at(0.58, 0.413);
// The rays of the camera cone meet at the stern, under the render, so the
// cone comes out of the bow already about as wide as the boat.
const CAMERA = at(0, 0.5);
// The two GNSS antennas of the INS, as on the real boat: one at the stern on
// the right hull (the white disk of the render), and one at the bow on the
// left hull, at the same distance from the stern as the render's other disk.
// The heading starts in the middle of the electronics box. The map of the
// INS is centered on the boat.
const ANTENNAS = [at(0.13, 0.842), at(0.619, 0.147)];
const BOX = at(0.278, 0.452);
const CENTER = { x: W / 2, y: H / 2 };
// How far the heading goes past the bow. In the overview it stops short of
// the sensor's name, which rests in front of the bow.
const REACH = { all: 14, alone: 150 };

// The overview ("all") plays the sensors one after the other, like Waymo's
// compilation video: the LiDAR, the camera, the INS, then the LiDAR again. Each
// part lasts until its animation has faded out. Its name slides out of the
// bow while the part starts, and slides back into the bow before it ends.
// label: when the name comes out and when it starts to go back in, in s.
const SEQUENCE = [
  { id: "lidar", length: 4, label: [0.3, 3.6] },
  { id: "camera", length: 3.8, label: [0.05, 3.4] },
  { id: "ins", length: 3.8, label: [0.05, 3.4] },
];

// The name moves 80 units and fades in 0.35 s. A clip at the bow hides it
// while it is inside the boat. Its right end rests 36 units from the bow.
const LABEL = { move: 80, time: 0.35, gap: 36, size: 15 };
const EASE_OUT = [0.23, 1, 0.32, 1];

// The name of one part of the sequence, for the whole length of the part.
const SensorLabel = ({ text, part, clip, reduce }) => {
  const [inAt, outAt] = part.label;
  const { move, time } = LABEL;
  const at = (s) => s / part.length;
  // With reduced motion the name does not move: it stays, and only fades in.
  const motionProps = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: time } }
    : {
        initial: { x: move, opacity: 0 },
        animate: { x: [move, move, 0, 0, move], opacity: [0, 0, 1, 1, 0] },
        transition: {
          duration: part.length,
          times: [0, at(inAt), at(inAt + time), at(outAt), at(outAt + time)],
          ease: ["linear", EASE_OUT, "linear", EASE_OUT],
        },
      };
  return (
    <motion.g clipPath={`url(#${clip})`} {...motionProps}>
      <text
        x={BOAT.x - LABEL.gap}
        y={H / 2}
        textAnchor="end"
        dominantBaseline="central"
        fontSize={LABEL.size}
        letterSpacing="0.3em"
        fill="#FEFEFE"
      >
        {text.toUpperCase()}
      </text>
    </motion.g>
  );
};

// sensor: "lidar", "camera", "ins", "compute" (the fusion tab), or "all". With one sensor the
// stage shows that sensor alone, with no name.
const SensorStage = ({ sensor, names, className = "" }) => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const clip = useId().replace(/:/g, "");
  const [onScreen, setOnScreen] = useState(false);
  const [step, setStep] = useState(0);

  // The animations run only while the stage is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // The overview starts again from the LiDAR each time it comes back.
  useEffect(() => setStep(0), [sensor, onScreen]);

  // Move to the next part when this one ends. With reduced motion the
  // overview stays on the LiDAR.
  const sequence = sensor === "all" && onScreen && !reduce;
  useEffect(() => {
    if (!sequence) return undefined;
    const part = SEQUENCE[step % SEQUENCE.length];
    const timer = setTimeout(() => setStep((n) => n + 1), part.length * 1000);
    return () => clearTimeout(timer);
  }, [sequence, step]);

  const part = SEQUENCE[sensor === "all" ? step % SEQUENCE.length : 0];
  const shown = sensor === "all" ? part.id : sensor;
  // A new key at each step starts the part's animation from the beginning.
  const key = `${step}-${onScreen}`;
  return (
    <div ref={ref} className={`relative ${className}`} style={{ aspectRatio: `${W} / ${H}` }}>
      {shown === "lidar" && <LidarCloud key={key} center={LIDAR} playing={onScreen} reduce={reduce} />}
      {shown === "camera" && <CameraCone key={key} apex={CAMERA} playing={onScreen} reduce={reduce} />}
      {shown === "compute" && <FusionPulse key={key} center={CENTER} playing={onScreen} reduce={reduce} />}
      {shown === "ins" && <InsFix key={`${key}-under`} layer="under" center={CENTER} antennas={ANTENNAS} origin={BOX} bow={BOAT.x} reach={sensor === "all" ? REACH.all : REACH.alone} playing={onScreen} reduce={reduce} />}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <clipPath id={clip}>
          <rect x={0} y={0} width={BOAT.x} height={H} />
        </clipPath>
        {sensor === "all" && <SensorLabel key={key} text={names[part.id]} part={part} clip={clip} reduce={reduce} />}
        <image href={boatTop} x={BOAT.x} y={BOAT.y} width={BOAT.w} height={BOAT.h} transform={`rotate(180 ${W / 2} ${H / 2})`} />
      </svg>
      {shown === "ins" && <InsFix key={`${key}-over`} layer="over" center={CENTER} antennas={ANTENNAS} origin={BOX} bow={BOAT.x} reach={sensor === "all" ? REACH.all : REACH.alone} playing={onScreen} reduce={reduce} />}
    </div>
  );
};

export default SensorStage;
