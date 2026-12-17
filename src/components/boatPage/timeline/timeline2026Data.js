import rb26Team from "../../../assets/USV/timeline/rb26-team-sarasota.webp";
import t00OnWater from "../../../assets/USV/timeline/t00-rb26-s4-on-water.webp";
import t01S1 from "../../../assets/USV/timeline/t01-evolution-s1-mtm-definity-first.webp";
import t01S2 from "../../../assets/USV/timeline/t01-evolution-s2-prodigius.webp";
import t01S3 from "../../../assets/USV/timeline/t01-evolution-s3-barcolomeo.webp";
import t01S4 from "../../../assets/USV/timeline/t01-evolution-s4-junior.webp";
import t02Pool from "../../../assets/USV/timeline/t02-wellness-pool-test.webp";
import t02Box from "../../../assets/USV/timeline/t02-electronics-box-redesign-v1.webp";
import t03RedBuoy from "../../../assets/USV/timeline/t03-red-buoy-detection.webp";
import t04Grafana from "../../../assets/USV/timeline/t04-telemetry-dashboard-grafana.webp";
import t04Electronics from "../../../assets/USV/timeline/t04-electronics-closeup.webp";
import t05Banner from "../../../assets/USV/timeline/t05-boat-banner.webp";
import t06Onboarding from "../../../assets/USV/timeline/t06-onboarding.webp";
import t06Control from "../../../assets/USV/timeline/t06-control-onboarding.webp";
import t07Hull from "../../../assets/USV/timeline/t07-design-challenge-example-hull.webp";
import t07Loop from "../../../assets/USV/timeline/t07-freecad-hull-loop.mp4";
import t07LoopPoster from "../../../assets/USV/timeline/t07-freecad-hull-loop-poster.webp";
import t07Pcb from "../../../assets/USV/timeline/t07-motor-driver-pcb.webp";
import t08Dam from "../../../assets/USV/timeline/t08-dam-nov14.webp";
import t08DamAlt from "../../../assets/USV/timeline/t08-dam-nov14-alt.webp";
import t08DamWide from "../../../assets/USV/timeline/t08-dam-test-november.webp";
import t09Calibration from "../../../assets/USV/timeline/t09-camera-lidar-calibration.webp";
import t09Los from "../../../assets/USV/timeline/t09-los-trajectory.webp";
import t09Yolo from "../../../assets/USV/timeline/t09-yolo-detections-grid.webp";
import t10Loop from "../../../assets/USV/timeline/t10-presa2-oscillation-loop.mp4";
import t10LoopPoster from "../../../assets/USV/timeline/t10-presa2-oscillation-poster.webp";
import t10Main from "../../../assets/USV/timeline/t10-presa2-main.webp";
import t10GreenBuoy from "../../../assets/USV/timeline/t10-presa2-green-buoy.webp";
import t11Wide from "../../../assets/USV/timeline/t11-on-water-wide.webp";

const ALL = ["control", "vision", "mechanics", "electronics"];

export const AREA_LABELS = {
  control: "Control",
  vision: "Vision",
  mechanics: "Mechanics",
  electronics: "Electronics",
};

export const PHASES = [
  { id: "p1", number: 1, title: "Reset", range: "Feb–Apr" },
  { id: "p2", number: 2, title: "Foundations", range: "Apr–Sep" },
  { id: "p3", number: 3, title: "Grow the team", range: "Sep–Nov" },
  { id: "p4", number: 4, title: "Road to RB27", range: "Oct 2026 – Feb 2027" },
];

// after: the entry the chip follows
export const CHECKPOINTS = [
  { id: "c1", after: "t3", dateLabel: "Apr 14", label: "Mini Sprint 1: progress report and goals for the year" },
  { id: "c2", after: "t4", dateLabel: "Sep 1", label: "Mini Sprint 1 (AD26): back from summer" },
  { id: "c3", after: "t7", dateLabel: "Oct 28", label: "Mini Sprint 2: progress and welcome of new members" },
  { id: "c4", after: "t9", dateLabel: "Nov 17", label: "Mini Sprint 3: RoboBoat 2027 kickoff" },
];

export const ENTRIES = [
  {
    id: "t0",
    dateLabel: "Feb 19–24",
    phase: "p1",
    areas: ALL,
    title: "RoboBoat 2026, Sarasota",
    body: "Our second season with V-TEC-S-IV, on the storm-response course. We passed safety inspection, completed Task 1 and did well in video and presentation. Autonomy and the design report fell short, and that set the agenda for 2026.",
    media: {
      kind: "photo",
      src: rb26Team,
      focus: "50% 25%",
      alt: "VantTec team members standing behind V-TEC-S-IV at RoboBoat 2026 in Sarasota",
    },
    alts: [{ src: t00OnWater, alt: "V-TEC-S-IV on the water at RoboBoat 2026" }],
  },
  {
    id: "t1",
    dateLabel: "Mar 17",
    phase: "p1",
    areas: ALL,
    title: "Kickoff: what RoboBoat taught us",
    body: "Back from Sarasota with a renewed team, we named the problems: we lost contact with the boat on the water, the IMU heading was unreliable, and the boat was too big and heavy and tracked off course. Step one: understand every system on board.",
    media: {
      kind: "strip",
      alt: "The four VantTec surface vehicles, from V-TEC-S-I to V-TEC-S-IV",
      srcs: [
        { kind: "photo", src: t01S1, alt: "V-TEC-S-I, a dark pontoon boat, on the water", caption: "V-TEC-S-I · MTM Definity First" },
        { kind: "photo", src: t01S2, alt: "V-TEC-S-II floating in a pool", caption: "V-TEC-S-II · Prodigius" },
        { kind: "photo", src: t01S3, alt: "V-TEC-S-III, a white enclosed boat with antennas, on the water", caption: "V-TEC-S-III · Barcolomeo" },
        { kind: "photo", src: t01S4, alt: "V-TEC-S-IV, a white catamaran carrying its electronics box, on the water", caption: "V-TEC-S-IV · Junior" },
      ],
    },
  },
  {
    id: "t2",
    dateLabel: "Mar 20 – Apr 14",
    phase: "p1",
    areas: ["mechanics", "electronics", "control"],
    title: "Back to the pool",
    body: "We took V-TEC-S-IV to the pool at the university's Wellness Center to record how it behaves and to get software driving it in a straight line. We also weighed every component, measured speed, draft and trim, and reorganized the electronics box.",
    media: {
      kind: "photo",
      src: t02Pool,
      alt: "V-TEC-S-IV in a lane of the Wellness Center pool, team members watching from the far end",
    },
    alts: [{ src: t02Box, alt: "3D model of the reorganized electronics box" }],
  },
  {
    id: "t3",
    dateLabel: "Mar 16 – Apr 14",
    phase: "p1",
    areas: ["control", "vision", "electronics"],
    title: "Software reset and bootcamps",
    body: "Every software member installed ROS 2 and wrote a node to drive the boat straight, verified in simulation. Then came a shared challenge: find the red buoy in the pool and stop by it. Software and electronics ran bootcamps on the key concepts.",
    media: {
      kind: "photo",
      src: t03RedBuoy,
      alt: "A red buoy in the lab next to a terminal printing buoy detection results",
    },
  },
  {
    id: "t4",
    dateLabel: "Apr – Aug",
    phase: "p2",
    areas: ["electronics", "control", "vision"],
    title: "Fixing the backbone",
    body: "A CAN-bus fault turned out to be a bad component on our board; moving to the PCB from our underwater vehicle fixed it. Over the summer we built a live InfluxDB and Grafana telemetry dashboard, re-implemented YOLO and tested GPS outdoors.",
    media: {
      kind: "photo",
      src: t04Grafana,
      alt: "Grafana telemetry dashboard showing battery voltage, GPS coordinates and live plots",
    },
    alts: [{ src: t04Electronics, alt: "Hands working on the wiring inside the boat's electronics box" }],
  },
  {
    id: "t5",
    dateLabel: "Sep 1",
    phase: "p2",
    areas: ALL,
    title: "All in on V-TEC-S-IV",
    body: "With RoboBoat close, we set two goals for the semester: make V-TEC-S-IV meet every competition requirement, and recruit members who could start contributing right away.",
    media: {
      kind: "photo",
      src: t05Banner,
      focus: "50% 80%",
      alt: "Close-up of V-TEC-S-IV's electronics box with the VantTec and USV logos, mountains behind",
    },
    alts: [{ src: t01S4, alt: "V-TEC-S-IV, a white catamaran carrying its electronics box, on the water" }],
  },
  {
    id: "t6",
    dateLabel: "Sep – Nov",
    phase: "p3",
    areas: ALL,
    title: "New members, real onboarding",
    body: "Recruitment opened in September. Newcomers went through ROS 2 and Docker workshops, an electronics induction with PCB walkthroughs and a C++ path for embedded work, followed by onboarding in each area, such as control's first meeting on 20 November.",
    media: {
      kind: "photo",
      src: t06Onboarding,
      focus: "50% 75%",
      alt: "New members seated around a meeting table during onboarding",
      caption: "General onboarding at Mini Sprint 3, 17 November",
    },
    alts: [
      {
        src: t06Control,
        alt: "A member presenting at a whiteboard to new control members in the lab",
        caption: "Control onboarding, 20 November",
      },
    ],
  },
  {
    id: "t7",
    dateLabel: "Oct 14–30",
    phase: "p3",
    areas: ["mechanics"],
    title: "The small-boat challenge",
    body: "New mechanics members learned naval architecture by doing it: surface modeling in SolidWorks and FreeCAD, buoyancy and metacentric height for stability, Froude number and Holtrop estimates for drag, all to design a small fiberglass boat that keeps 300 g dry.",
    media: {
      kind: "strip",
      alt: "Material from the small-boat design challenge",
      // pending: t07-design-challenge-free-surface ("Free-surface simulation around the example hull") is not in the brief's assets
      srcs: [
        {
          kind: "photo",
          src: t07Hull,
          alt: "3D model of an example boat hull sitting in a water plane",
          caption: "Example hull from the challenge brief",
        },
        {
          kind: "video",
          src: t07Loop,
          poster: t07LoopPoster,
          alt: "A hull surface being shaped in FreeCAD's 3D view",
          caption: "Hull surface modeled in FreeCAD, from our tutorial",
        },
      ],
    },
  },
  {
    id: "t8",
    dateLabel: "Oct 13 – Nov 14",
    phase: "p4",
    areas: ALL,
    title: "Fixes, then back on open water",
    body: "Mechanics took on the latches, propeller guards, an antenna mount and a camera hood; electronics moved its firmware to a new STM32 board. On 14 November, V-TEC-S-IV was back on open water at the dam for its first field test since RoboBoat.",
    media: {
      kind: "photo",
      src: t08Dam,
      focus: "50% 72%",
      alt: "V-TEC-S-IV on open water at the dam, mountains in the background",
    },
    alts: [
      { src: t08DamAlt, alt: "V-TEC-S-IV on the water at the dam" },
      { src: t08DamWide, alt: "Wide view of V-TEC-S-IV on the dam during the November field test" },
      { src: t07Pcb, alt: "Render of a motor driver circuit board" },
    ],
  },
  {
    id: "t9",
    dateLabel: "Nov 17",
    phase: "p4",
    areas: ["control", "vision"],
    title: "Guidance and perception",
    body: "By Mini Sprint 3 the boat could follow paths with line-of-sight guidance and plan routes with A*. Camera and LiDAR were calibrated together, and YOLO was retrained on buoys, with buoy and ball detection checked against their real positions.",
    media: {
      kind: "photo",
      src: t09Calibration,
      alt: "Laptop showing a LiDAR point cloud during camera and LiDAR calibration",
    },
    alts: [
      { src: t09Los, alt: "Plot of a path followed with line-of-sight guidance" },
      { src: t09Yolo, alt: "Grid of camera frames with YOLO detection boxes around buoys" },
    ],
  },
  {
    id: "t10",
    dateLabel: "Dec 8",
    phase: "p4",
    areas: ALL,
    title: "Presa 2.0, first proof-of-readiness attempt",
    body: "At Presa 2.0 we measured SBG noise to model its drift, deployed our own anchored red and green buoys (vision detected them like the real ones), ran a new waypoint node loaded from a YAML list, and recorded camera, LiDAR and IMU data for mapping and simulation.",
    media: {
      kind: "video",
      src: t10Loop,
      poster: t10LoopPoster,
      alt: "V-TEC-S-IV passing a green buoy at the dam, its heading swinging slightly from side to side",
      caption: "Tighter path tracking caused small oscillations. Next up: tuning.",
    },
    alts: [
      { src: t10Main, alt: "V-TEC-S-IV on the water at Presa 2.0" },
      { src: t10GreenBuoy, alt: "V-TEC-S-IV beside an anchored green buoy" },
    ],
  },
  {
    id: "t11",
    dateLabel: "Feb 18–23, 2027",
    phase: "p4",
    areas: ALL,
    title: "Next: RoboBoat 2027, Discover the Unknown",
    body: "Next stop: RoboBoat 2027 in Sarasota, 18–23 February, with V-TEC-S-IV. The 2027 tasks set our sights on two boats on the course, so a second boat is now in design, building on what our newest members learned in October's small-boat challenge.",
    link: { text: "October's small-boat challenge", target: "t7" },
    next: true,
    media: {
      kind: "photo",
      src: t11Wide,
      alt: "Wide view of V-TEC-S-IV on the dam near a green buoy, a team member at the controls on the dock",
    },
  },
];
