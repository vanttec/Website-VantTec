// Control area of V-TEC-S-IV (tasks CTL-01 to CTL-05).
// Copy: plain language, no algorithm or code names. Detail lives in the docs.
// Every number comes from the team's documentation or a logged test.

import cardImage from '../../assets/roboboat2027/control/card-control.svg';
import damTest from '../../assets/roboboat2027/control/dam-path-test.mp4';
import damTestPoster from '../../assets/roboboat2027/control/dam-path-test-poster.webp';
import damApproach from '../../assets/roboboat2027/control/dam-approach.webp';
import damBehind from '../../assets/roboboat2027/control/dam-behind-buoy.webp';
import damAround from '../../assets/roboboat2027/control/dam-around-buoy.webp';
import mapMissedGate from '../../assets/roboboat2027/control/map-missed-gate.webp';
import mapRoute from '../../assets/roboboat2027/control/map-route.webp';
import simGazebo from '../../assets/roboboat2027/control/sim-gazebo.mp4';
import simGazeboPoster from '../../assets/roboboat2027/control/sim-gazebo-poster.webp';
import simMap from '../../assets/roboboat2027/control/sim-map.mp4';
import simMapPoster from '../../assets/roboboat2027/control/sim-map-poster.webp';
import loopWide from '../../assets/roboboat2027/control/control-loop.svg';
import loopTall from '../../assets/roboboat2027/control/control-loop-tall.svg';
import onCart from '../../assets/roboboat2027/season/s05-on-cart.webp';
import launch from '../../assets/roboboat2027/season/s07-launch.webp';
import curvedRoute from '../../assets/roboboat2027/season/s06-route.webp';
import firstMeeting from '../../assets/roboboat2027/season/s04-control-onboarding.webp';
import openWaterClip from '../../assets/roboboat2027/control/dam-open-water.mp4';
import openWaterPoster from '../../assets/roboboat2027/control/dam-open-water-poster.webp';
import riggingBuoy from '../../assets/roboboat2027/season/s07-rigging-buoy.webp';
import poolTest from '../../assets/roboboat2027/timeline/m02-pool-tests.webp';
import openWater from '../../assets/roboboat2027/timeline/m05-open-water.webp';
import atTheDam from '../../assets/roboboat2027/timeline/m08-roboboat-2027.webp';

const DOCS = 'https://vanttec-documentation.readthedocs.io/en/latest/usv/usv_software';
const CONTROL_DOCS = `${DOCS}/usv_software_control`;
const PLANNER_TESTS = 'https://github.com/vanttec/vanttec_usv/tree/develop/src/usv_control/test';

const image = (src, alt) => ({ src, alt, label: alt });

/** @type {import('./types').Test[]} */
export const controlTests = [
  {
    date: '21 Dec 2026',
    name: 'Route planner checks',
    result: 'All 68 automated checks passed, including 14 full courses with gates, walls and dead ends.',
    area: 'control',
    status: 'passed',
    evidence: PLANNER_TESTS,
  },
  {
    date: '20 Dec 2026',
    name: 'Two gates in simulation',
    result:
      'The planned route cleared both gates. The boat passed the first, then drifted right and went outside the second.',
    area: 'control',
    status: 'failed',
    evidence: simMap,
    lead: true,
    image: {
      src: mapMissedGate,
      alt: 'Map: the orange route passes between both pairs of buoys, but the blue line shows the boat to the right of the second pair',
    },
  },
  {
    date: '8 Dec 2026',
    name: 'Presa 2.0: following goal points',
    result:
      'The boat followed a list of goal points at the dam. Tighter tracking caused small side-to-side swings, so tuning is next.',
    area: 'control',
    status: 'passed',
    evidence: damTest,
    image: { src: damAround, alt: 'V-TEC-S-IV beside a green buoy at the dam' },
  },
  {
    date: '31 Oct 2026',
    name: 'Cart test on land',
    result: '[PENDING: result of the cart test, from the control lead]',
    area: 'control',
    status: 'in-progress',
  },
];

export const controlLessons = {
  wentWrong:
    'Our route planner is ahead of our steering. In simulation the route was right, but the boat drifted off it and missed the second gate. At the dam, tighter tracking made it swing from side to side.',
  changed: '',
};

/** @type {import('./types').AreaContent} */
export const controlArea = {
  id: 'control',
  name: 'Control',
  cardImage: image(cardImage, 'Icon: an arrow following a route between two buoys to its goal'),
  video: {
    src: damTest,
    poster: damTestPoster,
    alt: 'V-TEC-S-IV driving around a green buoy on a lake',
    label: 'Control video',
    caption: 'V-TEC-S-IV around our green buoy at the dam, 8 Dec 2026. Shown at 2× speed.',
  },
  summary:
    'Control is how the boat drives itself. It answers three questions, in order, all the time: where am I, where do I go, and how do I get there? Each answer is a separate part, so we can test or replace one without touching the others.',

  features: [
    {
      title: 'Where am I?',
      body: 'GPS and motion sensors work together to tell the boat where it is and which way it points. We turn that into meters on a flat map, so the boat, the buoys and the route all share one set of coordinates. Indoors there is no GPS, so pool tests use a second mode that gives heading only.',
      specs: [
        { label: 'Updates', value: '200 per second' },
        { label: 'Outdoors', value: 'Position, heading, speed' },
        { label: 'Indoors', value: 'Heading only' },
      ],
      images: [
        image(onCart, 'V-TEC-S-IV on its cart at the shore, with its electronics box and sensors in view'),
        image(launch, 'A team member lowering V-TEC-S-IV into the lake'),
      ],
    },
    {
      title: 'Where do I go?',
      body: 'Given a goal, the boat works out its own route to get there. It treats every buoy as wider than it really is, which leaves room to pass. An earlier version drew smooth curves between goals but could not avoid obstacles, so we replaced it. So far the new one has been tested in simulation.',
      specs: [
        { label: 'Margin per buoy', value: '0.3 m' },
        { label: 'Map detail', value: '0.2 m squares' },
        { label: 'Test courses', value: '14' },
      ],
      images: [
        image(mapRoute, 'Map view: an orange route passing between two pairs of red and green buoys'),
        image(curvedRoute, 'Map view: a green route curving between blue arrows'),
      ],
    },
    {
      title: 'How do I get there?',
      body: 'By powering its left and right thrusters separately, the boat turns and holds its route, correcting itself as it goes. It aims at a point a little ahead instead of the nearest one, and steers back harder the further it drifts.',
      specs: [
        { label: 'Aims ahead', value: '2 m' },
        { label: 'Cruise speed', value: '0.6 m/s' },
        { label: 'Steering', value: 'Left and right thrust' },
      ],
      images: [
        image(damApproach, 'V-TEC-S-IV seen from behind, heading out past a green buoy'),
        image(damBehind, 'V-TEC-S-IV passing behind the green buoy'),
      ],
    },
  ],

  diagram: {
    fig: 'FIG. 01',
    dark: true,
    title: 'The control loop',
    source: 'SOFTWARE',
    src: loopWide,
    srcMobile: loopTall,
    alt: 'Control loop. The goal list feeds the route planner, which also uses buoys found by the camera and LiDAR. The route goes to the path follower, then to the boat controller, then to the thrusters. GPS and motion sensors measure how the boat moved and feed position and heading back to the planner, the follower and the controller.',
    caption: 'Follow the blue line: every move is measured and fed back, so the boat keeps correcting itself.',
  },

  stats: [
    { value: '200', unit: '/s', label: 'Position and heading updates' },
    { value: '68', label: 'Automated checks passed by the route planner', component: 'Route planner' },
    { value: '0.3', unit: 'm', label: 'Safety margin added around each buoy', component: 'Route planner' },
    { value: '0.44', unit: '°', label: 'Heading noise', unofficial: true },
  ],

  // Components marked `slot: true` are alternatives for the same place
  slotTitle: 'Only one controller runs at a time.',

  components: [
    {
      title: 'Goal list',
      tag: 'In use',
      body: 'Sends the boat its goals one by one, from a file we prepare or live from shore.',
      when: 'Every autonomous run.',
      href: `${DOCS}/usv_software_waypoints.html`,
    },
    {
      title: 'Route planner',
      tag: 'In use',
      body: 'Finds a clear route to each goal, around buoys and inside the limits we set.',
      when: 'Each time there is a new goal.',
      href: `${CONTROL_DOCS}/usv_software_control_a_star_planner.html`,
    },
    {
      title: 'Path follower',
      tag: 'In use',
      body: 'Turns the route into a heading and a speed, and holds position at the end.',
      when: 'While the boat is moving along a route.',
      href: `${CONTROL_DOCS}/usv_software_control_los_path.html`,
    },
    {
      title: 'Simple controller',
      slot: true,
      tag: 'One of two',
      body: 'Pushes harder the further the boat is from its heading and speed. Easy to understand and to tune.',
      when: 'As our baseline.',
      href: `${CONTROL_DOCS}/usv_software_control_classic_pid.html`,
    },
    {
      title: 'Adaptive controller',
      slot: true,
      tag: 'One of two',
      body: 'Adjusts its own strength to push back against wind and current. Built on research published by VantTEC.',
      when: 'In place of the simple controller.',
      href: `${CONTROL_DOCS}/usv_software_control_aitsmc_new.html`,
    },
    {
      title: 'Predictive controller',
      slot: true,
      tag: 'Not on the boat yet',
      pending: true,
      body: 'Looks ahead and picks the best set of moves before making the first one. We are setting it up; it does not steer the boat yet.',
      when: 'In development.',
      href: `${CONTROL_DOCS}/mpc_acados/mpc_acados.html`,
    },
  ],

  simulation: {
    title: 'Two gates in simulation',
    intro:
      'The same run from our simulator, seen from the water and on the boat’s map. The route is right, but the boat drifts off it after the first gate. We caught it here, before our next day on the water.',
    views: [
      {
        src: simGazebo,
        poster: simGazeboPoster,
        title: 'On the water',
        alt: 'Simulated lake with two pairs of red and green buoys and the boat driving away from the camera',
      },
      {
        src: simMap,
        poster: simMapPoster,
        title: 'On the boat’s map',
        alt: 'Map with an orange route through two pairs of buoys and a thin blue line that drifts to the right of it',
      },
    ],
    legend: 'Orange: planned route. Blue: from the boat to the point it aims at. Circles: buoys plus their margin.',
    note: 'Simulation, 20 Dec 2026. Shown at 3× speed.',
  },

  // Nothing here repeats media from higher on the page
  gallery: [
    // Newest first, so the dates read in one direction.
    {
      type: 'photo',
      src: atTheDam,
      alt: 'V-TEC-S-IV floating near the shore of a lake with mountains behind it',
      caption: 'Back at the dam for more tests, 8 Dec 2026.',
    },
    {
      type: 'photo',
      src: riggingBuoy,
      alt: 'Four team members sitting on the shore, tying an anchor to a red buoy',
      caption: 'Rigging our own buoys, 8 Dec 2026.',
    },
    {
      type: 'photo',
      src: firstMeeting,
      alt: 'Control members gathered around a desk with a whiteboard behind them',
      caption: 'The control area’s first meeting, 20 Nov 2026.',
    },
    {
      type: 'photo',
      src: openWater,
      alt: 'V-TEC-S-IV moving across a lake with mountains behind it',
      caption: 'First time on open water since RoboBoat 2026, 14 Nov 2026.',
    },
    {
      type: 'video',
      src: openWaterClip,
      poster: openWaterPoster,
      alt: 'V-TEC-S-IV driving across the lake from left to right, leaving a small wake',
      caption: 'Driving across the dam, 14 Nov 2026.',
    },
    {
      type: 'photo',
      src: poolTest,
      alt: 'V-TEC-S-IV floating in a lane of an indoor swimming pool',
      caption: 'Pool tests, Mar–Apr 2026.',
    },
  ],

  docs: { label: 'Read the control documentation', href: `${DOCS}/usv_software_control.html` },
};
