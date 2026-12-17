import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import boatTop from "../../assets/perception/boat-top.webp";
import LidarCloud from "./LidarCloud";

// The boat seen from above, with the LiDAR around it, like the car in the
// Waymo "multiple dimensions" section. viewBox 0 0 1010 722, the shape of
// Waymo's stage. For now only the LiDAR is animated: the other sensors show
// the boat alone, until their animations are made again.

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

// sensor: "lidar", "camera", "ins", "compute", or "all". With "all" the
// stage shows the LiDAR with its name to the left of the boat, like the
// label of Waymo's compilation video.
const SensorStage = ({ sensor, names, className = "" }) => {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(false);

  // The LiDAR runs only while the stage is on screen.
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const lidar = sensor === "all" || sensor === "lidar";
  return (
    <div ref={ref} className={`relative ${className}`} style={{ aspectRatio: `${W} / ${H}` }}>
      {lidar && <LidarCloud center={LIDAR} playing={onScreen} reduce={reduce} />}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <image href={boatTop} x={BOAT.x} y={BOAT.y} width={BOAT.w} height={BOAT.h} transform={`rotate(180 ${W / 2} ${H / 2})`} />
      </svg>
      {sensor === "all" && (
        <p
          className="absolute top-1/2 -translate-y-1/2 text-right text-xs uppercase tracking-[0.3em] text-[#FEFEFE] md:text-sm"
          style={{ right: `${((W - BOAT.x + 36) / W) * 100}%` }}
        >
          {names.lidar}
        </p>
      )}
    </div>
  );
};

export default SensorStage;
