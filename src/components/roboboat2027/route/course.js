// What stands where in the hero, shared by the poster (plain images, instant)
// and the 3D scene (loads later). No three.js here, so it stays small.
// Meters: +x forward along the line, +z starboard. `anchor` is the point of the
// image, as fractions from its top left, that sits on the water.
import boatIso from '../../../assets/perception/boat-iso.webp';
import greenBall from '../../../assets/perception/buoy-green-ball.webp';
import redBall from '../../../assets/perception/buoy-red-ball.webp';
import greenPole from '../../../assets/perception/buoy-green-pole.webp';
import redPole from '../../../assets/perception/buoy-red-pole.webp';

export const BOAT_SPRITE = { url: boatIso, width: 2.8, anchor: [0.48, 0.61] };

// Green to port, red to starboard. The red pole stands far enough out that its
// top does not cover the line.
const BALL = { width: 0.6, anchor: [0.5, 0.9] };
const POLE = { width: 0.55, anchor: [0.5, 0.92] };
export const BUOYS = [
  { ...BALL, url: greenBall, x: 2.6, z: -1.2 },
  { ...BALL, url: redBall, x: 2.6, z: 1.2 },
  { ...POLE, url: greenPole, x: 5.4, z: -1.6 },
  { ...POLE, url: redPole, x: 5.4, z: 1.6 },
];

// Where the boat holds, past both gates
export const HOLD_X = 9;

// Meters across the screen, and where the boat starts, as fractions of the
// scene. Keep in step with .route-poster in route.css.
export const FRAMING = {
  landscape: { meters: 30, at: [0.57, 0.66] },
  portrait: { meters: 16, at: [0.38, 0.74] },
};
