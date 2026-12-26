import y2017 from '../../assets/roboboat2027/history/y2017-team.webp';
import y2018 from '../../assets/roboboat2027/history/y2018-team.webp';
import y2019 from '../../assets/roboboat2027/history/y2019-team.webp';
import y2020 from '../../assets/roboboat2027/history/y2020-pool-test.webp';
import y2021 from '../../assets/roboboat2027/history/y2021-romulo-garza.webp';
import y2022 from '../../assets/roboboat2027/history/y2022-s3-on-water.webp';
import y2024 from '../../assets/roboboat2027/history/y2024-team.webp';
import y2025 from '../../assets/roboboat2027/history/y2025-s4-on-water.webp';
import y2026 from '../../assets/roboboat2027/history/y2026-team.webp';
import s1 from '../../assets/roboboat2027/history/era-s1-on-water.webp';

// RoboBoat history for design options A · Course, B · Logbook and C · Fleet.
// To log a new event, add it to that year's `events`: every design renders from this list.
// Sources: Notion › USV Barco › Trabajo Pasado (text and photos), roboboat.org standings.
// Photos follow the Notion captions, not the file names (some file names are off by a year).
// Vehicle names follow the kickoff deck: designation · nickname.
// 2023 is left out on purpose: VantTec did not compete that year.

const base = 'https://robonation.org/app/uploads/sites/3';

const S1 = 'V-TEC-S-I · MTM Definity First';
const S3 = 'V-TEC-S-III · Barcolomeo';
const S4 = 'V-TEC-S-IV · Junior';

/**
 * @typedef {Object} Season
 * @property {number} year
 * @property {string} vehicle
 * @property {string} tdr       That year's design report (PDF).
 * @property {{src: string, alt: string, caption: string}} photo  4:3
 * @property {{title: string, when?: string, place?: string, detail: string, awards?: string[]}[]} events
 * @property {boolean} [devTimeline] Opens the 2026 milestones (boat-1 in boats.js).
 */

/** @type {Season[]} */
export const seasons = [
  {
    year: 2017,
    vehicle: S1,
    tdr: `${base}/2019/10/TecMonterrey_RB17_Paper.pdf`,
    photo: {
      src: y2017,
      alt: 'The VantTec team in white shirts around V-TEC-S-I, a black pontoon boat with a drone on its deck',
      caption: 'The team and V-TEC-S-I at RoboBoat 2017.',
    },
    events: [
      {
        title: 'RoboBoat 2017',
        when: '20–25 Jul 2017',
        place: 'Reed Canal Park, Florida',
        detail: 'Our first RoboBoat. We landed an autonomous drone on the autonomous boat.',
        awards: ['Drone Award'],
      },
    ],
  },
  {
    year: 2018,
    vehicle: S3,
    tdr: `${base}/2019/10/TecMonterrey_RB18_TDR.pdf`,
    photo: {
      src: y2018,
      alt: 'The team holding the Tecnológico de Monterrey and Mexican flags on either side of V-TEC-S-III',
      caption: 'The team and V-TEC-S-III at RoboBoat 2018.',
    },
    events: [
      {
        title: 'RoboBoat 2018',
        when: '18–24 Jun 2018',
        detail: 'A new boat, V-TEC-S-III, backed by sponsors including Uber ATG, Google and NVIDIA.',
        awards: ['Engineering Integrity Award'],
      },
    ],
  },
  {
    year: 2019,
    vehicle: S3,
    tdr: `${base}/2019/10/VantTec_RB19_TDR.pdf`,
    photo: {
      src: y2019,
      alt: 'Four team members in red shirts standing next to V-TEC-S-III on its cart',
      caption: 'Part of the team at RoboBoat 2019.',
    },
    events: [
      {
        title: 'RoboBoat 2019',
        when: '17–23 Jun 2019',
        detail: 'Our third RoboBoat, and the second with V-TEC-S-III.',
        awards: ['5th place'],
      },
    ],
  },
  {
    year: 2020,
    vehicle: S3,
    tdr: `${base}/2020/06/RB_2020_TecMonterrey_TDR.pdf`,
    photo: {
      src: y2020,
      alt: 'A team member working on a laptop at the edge of a pool while V-TEC-S-III floats beside him',
      caption: 'Testing V-TEC-S-III in a pool, 2020.',
    },
    events: [
      {
        title: 'RoboBoat 2020',
        place: 'Held online',
        detail: 'The competition moved online because of the pandemic. We took first place overall.',
        awards: ['1st place', 'Testing on the Horizon', '1st in report, video and website'],
      },
    ],
  },
  {
    year: 2021,
    vehicle: S3,
    tdr: `${base}/2021/05/RoboBoat_2021_Monterrey-Inst-of-Tech-VantTec_TDR-min.pdf`,
    photo: {
      src: y2021,
      alt: 'The VantTec student group seated on outdoor steps for a group photo',
      caption: 'The group photo shown at the Rómulo Garza Award ceremony.',
    },
    events: [
      {
        title: 'RoboBoat 2021',
        detail: 'Our results came from the report, the website and the skills videos.',
        awards: ['4th in design report', '3rd in website', '1st in two skills videos'],
      },
      {
        title: 'Rómulo Garza Award 2020',
        when: 'Ceremony held in 2021',
        place: 'Tec de Monterrey and Xignux',
        detail: 'The university’s top research award, in the undergraduate category, for six papers on control, 3D vision and obstacle detection.',
        awards: ['Rómulo Garza Award'],
      },
    ],
  },
  {
    year: 2022,
    vehicle: S3,
    tdr: `${base}/2022/05/RB_2022_Vanttec_TecDeMonterrey_TDR.pdf`,
    photo: {
      src: y2022,
      alt: 'V-TEC-S-III, a white boat with four antennas and a LiDAR on top, floating on open water',
      caption: 'V-TEC-S-III on the water.',
    },
    events: [
      {
        title: 'RoboBoat 2022',
        detail: 'The fifth RoboBoat for V-TEC-S-III.',
        awards: ['5th in design documentation'],
      },
    ],
  },
  {
    year: 2024,
    vehicle: S3,
    tdr: `${base}/2023/12/TDR_VantTec_RB2024.pdf`,
    photo: {
      src: y2024,
      alt: 'Five team members giving a thumbs up behind V-TEC-S-III in a competition tent',
      caption: 'The team at RoboBoat 2024, Sarasota.',
    },
    events: [
      {
        title: 'RoboBoat 2024',
        when: '5–11 Feb 2024',
        place: 'Nathan Benderson Park, Sarasota',
        detail: 'We reached the finals. That season led us to start a new boat: V-TEC-S-IV.',
        awards: ['Finalist', 'Persistence Award'],
      },
      {
        title: 'Xignux Challenge 2024',
        when: '7–8 May 2024',
        detail: 'A 24-hour challenge, with AWAS: an autonomous boat that measures water quality.',
        awards: ['Finalist'],
      },
    ],
  },
  {
    year: 2025,
    vehicle: S4,
    tdr: `${base}/2025/02/TDR_VantTec_RB2025.pdf`,
    photo: {
      src: y2025,
      alt: 'V-TEC-S-IV, a white catamaran carrying its electronics box, on the water',
      caption: 'V-TEC-S-IV on the water.',
    },
    events: [
      {
        title: 'RoboBoat 2025',
        detail: 'Our first season with V-TEC-S-IV, the catamaran we started after 2024.',
      },
    ],
  },
  {
    year: 2026,
    vehicle: S4,
    tdr: `${base}/2026/02/TDR_VantTec_2026.pdf`,
    photo: {
      src: y2026,
      alt: 'Eight team members in black polos behind V-TEC-S-IV at RoboBoat 2026',
      caption: 'The team and V-TEC-S-IV at RoboBoat 2026, Sarasota.',
    },
    events: [],
    devTimeline: true,
  },
];

export const latest = seasons[seasons.length - 1];

const inYears = (from, to) => seasons.filter(({ year }) => year >= from && year <= to);

export const eras = [
  {
    id: 's1',
    name: 'V-TEC-S-I',
    span: '2017',
    summary: 'MTM Definity First: our first boat, and our first RoboBoat.',
    photo: {
      src: s1,
      alt: 'V-TEC-S-I, a dark pontoon boat with a drone on its deck, on the water',
      caption: 'V-TEC-S-I on the water.',
    },
    entries: inYears(2017, 2017),
  },
  {
    id: 's3',
    name: 'V-TEC-S-III',
    span: '2018 – 2024',
    summary: 'The boat behind our first RoboBoat win, in 2020.',
    photo: {
      src: y2022,
      alt: 'V-TEC-S-III, a white boat with four antennas and a LiDAR on top, floating on open water',
      caption: 'V-TEC-S-III on the water.',
    },
    entries: inYears(2018, 2024),
  },
  {
    id: 's4',
    name: 'V-TEC-S-IV',
    span: '2025 – today',
    summary: 'Started after RoboBoat 2024, for future competitions and outside projects.',
    photo: {
      src: y2025,
      alt: 'V-TEC-S-IV, a white catamaran carrying its electronics box, on the water',
      caption: 'V-TEC-S-IV on the water.',
    },
    entries: inYears(2025, 2026),
  },
];

export const resources = [
  {
    title: 'USV documentation',
    description: 'How the boat is built, wired and programmed.',
    url: 'https://vanttec-documentation.readthedocs.io/en/latest/usv_documentation.html',
  },
  {
    title: 'Boat software',
    description: 'The code that runs on V-TEC-S-IV.',
    url: 'https://github.com/vanttec/vanttec_usv',
  },
  {
    title: 'Simulation',
    description: 'The virtual course we test the boat in.',
    url: 'https://github.com/vanttec/vanttec_usv_gz',
  },
];
