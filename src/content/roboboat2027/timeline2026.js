// 2026 season of V-TEC-S-IV: 8 milestones (spec §4.4: 5 to 8), grouped into
// 4 chapters, plus the parts of the boat that changed. One source for every view
// of the season: the boat page's Timeline tab and the history teasers.
// Copy follows the plain-language rules (claude/usv_public_copy_rules.md).
// Dates use the guide's format (8 Dec 2026); ranges like 'Mar – Apr 2026' drive the month chart.
// Photos come from Notion (Bitácora, Trabajo Pasado) and Drive › Media USV. All cleared to publish.

import rb26Course from '../../assets/roboboat2027/timeline/m01-roboboat-2026.webp';
import rb26Team from '../../assets/roboboat2027/history/y2026-team.webp';
import pool from '../../assets/roboboat2027/timeline/m02-pool-tests.webp';
import boxCad from '../../assets/roboboat2027/season/s02-box-cad.webp';
import redBuoy from '../../assets/roboboat2027/season/s02-red-buoy.webp';
import boxHands from '../../assets/roboboat2027/season/s03-box-hands.webp';
import liveData from '../../assets/roboboat2027/timeline/m03-live-data.webp';
import hullRender from '../../assets/roboboat2027/timeline/m04-small-boat-challenge.webp';
import hullLoop from '../../assets/roboboat2027/season/s04-hull-loop.mp4';
import hullLoopPoster from '../../assets/roboboat2027/season/s04-hull-loop-poster.webp';
import onboarding from '../../assets/roboboat2027/season/s04-onboarding.webp';
import controlOnboarding from '../../assets/roboboat2027/season/s04-control-onboarding.webp';
import onCart from '../../assets/roboboat2027/season/s05-on-cart.webp';
import comingIn from '../../assets/roboboat2027/season/s05-coming-in.mp4';
import comingInPoster from '../../assets/roboboat2027/season/s05-coming-in-poster.webp';
import openWater from '../../assets/roboboat2027/timeline/m05-open-water.webp';
import board from '../../assets/roboboat2027/season/s05-board.webp';
import cameraLidar from '../../assets/roboboat2027/timeline/m06-camera-lidar.webp';
import detections from '../../assets/roboboat2027/season/s06-detections.webp';
import route from '../../assets/roboboat2027/season/s06-route.webp';
import riggingBuoy from '../../assets/roboboat2027/season/s07-rigging-buoy.webp';
import launch from '../../assets/roboboat2027/season/s07-launch.webp';
import pathTest from '../../assets/roboboat2027/season/s07-path-test.mp4';
import pathTestPoster from '../../assets/roboboat2027/season/s07-path-test-poster.webp';
import teamAndBoat from '../../assets/roboboat2027/season/s07-team-and-boat.webp';
import buoys from '../../assets/roboboat2027/timeline/m07-presa-2.webp';
import miniSprint from '../../assets/roboboat2027/season/s08-mini-sprint.webp';
import hullMockup from '../../assets/roboboat2027/season/s08-hull-mockup.webp';
import building from '../../assets/roboboat2027/season/s08-building.webp';
import marking from '../../assets/roboboat2027/season/s08-marking.webp';
import atTheDam from '../../assets/roboboat2027/timeline/m08-roboboat-2027.webp';

const photo = (src, alt, caption) => ({ type: 'photo', src, alt, caption });
const video = (src, poster, alt, caption) => ({ type: 'video', src, poster, alt, caption });

/**
 * @typedef {Object} SeasonMedia
 * @property {'photo'|'video'} type
 * @property {string} src
 * @property {string} [poster]  Videos only.
 * @property {string} alt
 * @property {string} caption
 */

/**
 * Milestone (types.js) plus `id`, `chapter` and `media`. `image` stays for the
 * skeleton's rail view: it is the first photo in `media`.
 * @typedef {import('./types').Milestone & {id: string, chapter: string, media: SeasonMedia[]}} SeasonMilestone
 */

const milestones = [
  {
    id: 'rb26',
    chapter: 'reset',
    date: '19–24 Feb 2026',
    title: 'RoboBoat 2026',
    done: true,
    summary:
      'Our second season with V-TEC-S-IV. We passed safety inspection and completed the first task, but our autonomy fell short. That set our goals for 2026.',
    media: [
      photo(rb26Course, 'V-TEC-S-IV on the competition lake in Sarasota, between a red and a green buoy', 'V-TEC-S-IV on the course at RoboBoat 2026, Sarasota.'),
      photo(rb26Team, 'Eight team members in black polos behind V-TEC-S-IV at RoboBoat 2026', 'The team that travelled to Sarasota.'),
    ],
  },
  {
    id: 'pool',
    chapter: 'reset',
    date: 'Mar – Apr 2026',
    title: 'Pool tests',
    done: true,
    summary:
      "We started by understanding every system on board. In the university's Wellness Center pool we weighed each part, measured speed and balance, and got the boat to drive straight and stop by a red buoy.",
    media: [
      photo(pool, 'V-TEC-S-IV floating in a lane of an indoor swimming pool', 'Testing in the Wellness Center pool.'),
      photo(redBuoy, 'A laptop screen full of detection results next to a red buoy on a lab table', 'Teaching the boat to find the red buoy.'),
      photo(boxCad, 'A 3D model of the electronics box with its parts laid out inside', 'The electronics box, reorganized.'),
    ],
  },
  {
    id: 'electronics',
    chapter: 'foundations',
    date: 'Apr – Aug 2026',
    title: 'Electronics fixes',
    done: true,
    summary:
      'We traced lost connections to a faulty part and switched to the circuit board from our underwater vehicle. Over the summer we built a live view of the boat’s data and tested GPS outdoors.',
    media: [
      photo(boxHands, 'Hands working inside the open electronics box, full of wires and boards', 'Inside the electronics box.'),
      photo(liveData, 'A dark dashboard showing the boat’s battery voltage, position and live charts', 'Live data from the boat.'),
    ],
  },
  {
    id: 'members',
    chapter: 'team',
    date: 'Sep – Oct 2026',
    title: 'New members',
    done: true,
    summary:
      'Recruitment opened in September and every area trained its newcomers. New mechanics members designed small boats of their own, learning how a hull floats, stays upright and moves through water.',
    media: [
      video(hullLoop, hullLoopPoster, 'A hull surface turning slowly in a 3D modeling program', 'Modeling a hull, from our training tutorial.'),
      photo(hullRender, 'A 3D model of a small boat hull sitting in a flat plane of water', 'The example hull from our small-boat challenge.'),
      photo(onboarding, 'New members seated around a long meeting table', 'Onboarding at Mini Sprint 3, 17 Nov.'),
      photo(controlOnboarding, 'Control members gathered around a desk with a whiteboard behind them', 'The control area’s first meeting, 20 Nov.'),
    ],
  },
  {
    id: 'dam',
    chapter: 'water',
    date: '14 Nov 2026',
    title: 'First dam test',
    done: true,
    summary:
      'With new latches, propeller guards, an antenna mount and a camera hood, V-TEC-S-IV returned to open water at the dam. It was the first field test since RoboBoat.',
    media: [
      video(comingIn, comingInPoster, 'V-TEC-S-IV driving toward the camera across choppy water', 'Coming back to shore, 14 Nov.'),
      photo(onCart, 'V-TEC-S-IV on its cart at the shore, with the lake and mountains behind it', 'Ready to launch at the dam.'),
      photo(openWater, 'V-TEC-S-IV moving across a lake with mountains behind it', 'Out on open water for the first time since Sarasota.'),
      photo(board, 'A green circuit board design with rows of small components', 'The new board for the motors.'),
    ],
  },
  {
    id: 'vision',
    chapter: 'water',
    date: '17 Nov 2026',
    title: 'Route planning and vision',
    done: true,
    summary:
      'By our November checkpoint the boat could follow a path and plan its own route. We calibrated the camera and LiDAR together and taught the vision system to recognize buoys.',
    media: [
      photo(cameraLidar, 'A laptop showing colored LiDAR points lined up with a camera view', 'Camera and LiDAR, calibrated together.'),
      photo(detections, 'A grid of camera frames with buoys outlined by the vision system', 'Buoys, found by the vision system.'),
      photo(route, 'A green planned path curving between two blue arrows', 'A route the boat planned and followed.'),
    ],
  },
  {
    id: 'presa2',
    chapter: 'water',
    date: '8 Dec 2026',
    title: 'Presa 2.0',
    done: true,
    summary:
      'Back at the dam we placed our own red and green buoys, and the boat’s vision found them. The boat followed a list of goal points, and we recorded data for mapping and simulation.',
    media: [
      photo(riggingBuoy, 'Four team members sitting on the shore, tying an anchor to a red buoy', 'Rigging our own buoys.'),
      video(pathTest, pathTestPoster, 'V-TEC-S-IV moving between a red and a green buoy on the lake', 'Tighter path tracking caused small oscillations. Next up: tuning.'),
      photo(launch, 'A team member at the water’s edge lowering V-TEC-S-IV into the lake', 'Launching V-TEC-S-IV.'),
      photo(teamAndBoat, 'The team taking a selfie around V-TEC-S-IV at the shore', 'The Presa 2.0 crew.'),
      photo(buoys, 'V-TEC-S-IV on a lake beside a red and a green buoy, with a team member at the shore', 'Our buoys, on the water.'),
    ],
  },
  {
    id: 'rb27',
    chapter: 'water',
    date: '18–23 Feb 2027',
    title: 'RoboBoat 2027',
    done: false,
    summary:
      'We go back to Sarasota with V-TEC-S-IV. The 2027 tasks set our sights on two boats on the course, so a second boat is now in design.',
    media: [
      photo(hullMockup, 'Six team members holding a full-size white hull mockup wrapped in red tape', 'A full-size hull mockup, 21 Nov.'),
      photo(miniSprint, 'Five team members seated along a meeting table, listening', 'Mini Sprint 3, 17 Nov: planning RoboBoat 2027.'),
      photo(building, 'Three team members cutting and taping the hull mockup in the lab', 'Building the mockup.'),
      photo(marking, 'A team member kneeling on the floor, marking a white sheet with a pen', 'Marking out the first panel.'),
      photo(atTheDam, 'V-TEC-S-IV floating near the shore of a lake with mountains behind it', 'V-TEC-S-IV at the dam, 8 Dec 2026.'),
    ],
  },
];

/** @type {SeasonMilestone[]} */
export const timeline2026 = milestones.map((m) => ({
  ...m,
  image: m.media.find((x) => x.type === 'photo'),
}));

/** The season in four chapters. `cover` is the milestone whose first media leads the chapter. */
export const chapters2026 = [
  {
    id: 'reset',
    number: 1,
    title: 'Reset',
    range: 'Feb – Apr 2026',
    intro: 'RoboBoat 2026 showed us what to fix. We went back to basics and tested every system in the pool.',
  },
  {
    id: 'foundations',
    number: 2,
    title: 'Foundations',
    range: 'Apr – Aug 2026',
    intro: 'A summer inside the electronics box, so the boat stays connected and tells us what it is doing.',
  },
  {
    id: 'team',
    number: 3,
    title: 'A bigger team',
    range: 'Sep – Nov 2026',
    intro: 'New members joined every area and learned by building, from 3D hulls to their first meetings.',
  },
  {
    id: 'water',
    number: 4,
    title: 'Back on the water',
    range: 'Nov 2026 – Feb 2027',
    intro: 'Two days at the dam, a boat that finds its own way, and a plan for two boats in Sarasota.',
  },
];

/**
 * What changed on V-TEC-S-IV in 2026, part by part. `milestones` are ids above.
 * - `x`/`y`: marker on `boatPhoto`, in percent (measured on s05-on-cart.webp).
 *   Used when the browser can't draw 3D.
 * - `point`: marker on the 3D model, in model units (centre of the boat = 0,0,0;
 *   +x towards the bow, +y up). Measured from the SolidWorks part names.
 * - `view`: where the camera goes when the part is picked: [angle around the
 *   boat in degrees (0 = one side, 90 = bow), angle down from straight above
 *   in degrees, distance].
 */
// Parts reuse the milestones' media (same alt text and captions).
const media = (...srcs) => srcs.map((src) => milestones.flatMap((m) => m.media).find((x) => x.src === src));

export const boatPhoto = photo(onCart, 'V-TEC-S-IV on its cart at the shore of the dam, side view', 'V-TEC-S-IV at the dam, 14 Nov 2026.');

export const boatParts = [
  {
    id: 'box',
    name: 'Electronics box',
    x: 47.8,
    y: 37.8,
    point: [-2.97, 2.3, 0],
    view: [330, 42, 18],
    text: 'Reorganized in spring so every part is easy to reach. In summer we traced lost connections to a faulty part and moved to the circuit board from our underwater vehicle.',
    milestones: ['pool', 'electronics'],
    media: media(boxHands, boxCad),
  },
  {
    id: 'lidar',
    name: 'LiDAR and camera',
    x: 89.4,
    y: 21.4,
    point: [0.78, 2.75, 0],
    view: [60, 55, 17],
    text: 'Calibrated together, so the camera and the LiDAR agree on where each buoy is. A new hood keeps the sun off the camera.',
    milestones: ['dam', 'vision'],
    media: media(cameraLidar, detections),
  },
  {
    id: 'gps',
    name: 'GPS and motion sensors',
    x: 21.7,
    y: 51.9,
    point: [-1.63, 0.9, -0.62],
    view: [200, 38, 17],
    text: 'At RoboBoat 2026 the boat was not sure which way it was pointing. At Presa 2.0 we measured how much its readings drift, so we can correct for it.',
    milestones: ['rb26', 'presa2'],
    media: media(launch, riggingBuoy),
  },
  {
    id: 'latches',
    name: 'Latches and mounts',
    x: 85,
    y: 74.1,
    point: [2.1, 0.35, 2.18],
    view: [30, 62, 17],
    text: 'In Sarasota we lost contact with the boat on the water. New latches and a new antenna mount came with the November fixes.',
    milestones: ['rb26', 'dam'],
    media: media(onCart, openWater),
  },
  {
    id: 'hulls',
    name: 'Hulls',
    x: 53.3,
    y: 71.1,
    point: [-1.5, -1.25, 3.35],
    view: [10, 80, 20],
    text: 'In the pool we weighed every part and measured how the two hulls sit and move. The boat was too heavy and drifted off course, so this is where we started.',
    milestones: ['rb26', 'pool'],
    media: media(pool, rb26Course),
  },
  {
    id: 'thrusters',
    name: 'Thrusters and guards',
    x: 22.8,
    y: 88.1,
    point: [-4.6, -2.2, 2.6],
    view: [300, 74, 17],
    text: 'Two thrusters, left and right, steer the boat by pushing differently. Guards made of PVC and foam now protect the propellers.',
    milestones: ['dam', 'presa2'],
    media: media(onCart, teamAndBoat),
  },
];

/** Where the history teasers send people for the full season. */
export const SEASON_2026_PATH = '/roboboat-2027/boat-1?tab=timeline';
