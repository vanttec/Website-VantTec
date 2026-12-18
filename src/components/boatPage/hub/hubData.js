// Single source of truth for the USV hub. To log a new event, add an entry to
// that year's `events` array: every design direction renders from this list.
// Event facts are condensed from `accordion_info_boat` in src/constants/index.js.
// Vehicle names follow the kickoff deck (docs/briefs/usv-timeline-2026): designation · nickname.

const base = "https://robonation.org/app/uploads/sites/3";

const S1 = "V-TEC-S-I · MTM Definity First";
const S3 = "V-TEC-S-III · Barcolomeo";
const S4 = "V-TEC-S-IV · Junior";

export const timeline = [
  {
    year: 2017,
    vehicle: S1,
    report: { label: "Download 2017 report (PDF)", url: `${base}/2019/10/TecMonterrey_RB17_Paper.pdf` },
    events: [
      {
        title: "RoboBoat 2017",
        when: "Jul 20–25",
        place: "Reed Canal Park, Florida",
        detail: "VantTec's first RoboBoat, landing an autonomous drone on the autonomous boat.",
        awards: ["Drone Award · $1,000"],
      },
    ],
  },
  {
    year: 2018,
    vehicle: S3, // RoboBoat 2018 ran V-TEC-S-III (accordion_info_boat, kickoff deck)
    report: { label: "Download 2018 report (PDF)", url: `${base}/2019/10/TecMonterrey_RB18_TDR.pdf` },
    events: [
      {
        title: "RoboBoat 2018",
        when: "Jun 18–24",
        detail: "A new iteration of the vehicle, supported by sponsors including Uber ATG, Google and NVIDIA.",
        awards: ["Engineering Integrity Award · $500"],
      },
    ],
  },
  {
    year: 2019,
    vehicle: S3,
    report: { label: "Download 2019 report (PDF)", url: `${base}/2019/10/VantTec_RB19_TDR.pdf` },
    events: [
      {
        title: "RoboBoat 2019",
        when: "Jun 17–23",
        detail: "Competed at RoboNation's annual challenge with V-TEC-S-III.",
        awards: ["5th place · $1,500"],
      },
    ],
  },
  {
    year: 2020,
    vehicle: S3,
    report: { label: "Download 2020 report (PDF)", url: `${base}/2020/06/RB_2020_TecMonterrey_TDR.pdf` },
    events: [
      {
        title: "RoboBoat 2020",
        place: "Held online during the COVID-19 pandemic",
        detail: "VantTec took first place competing virtually with its V-TEC-S-III work.",
        awards: ["1st place · $3,000", "Testing on the Horizon · $1,000", "Report, video & website prizes"],
      },
    ],
  },
  {
    year: 2021,
    vehicle: S3,
    report: {
      label: "Download 2021 report (PDF)",
      url: `${base}/2021/05/RoboBoat_2021_Monterrey-Inst-of-Tech-VantTec_TDR-min.pdf`,
    },
    events: [
      {
        title: "Rómulo Garza Award 2020",
        when: "Ceremony held in 2021",
        place: "Tec de Monterrey & Xignux",
        detail: "Their highest research recognition, won in the professional students category for six papers on control, 3D vision and obstacle detection.",
        awards: ["Rómulo Garza Award"],
      },
    ],
  },
  {
    year: 2022,
    vehicle: S3,
    report: { label: "Download 2022 report (PDF)", url: `${base}/2022/05/RB_2022_Vanttec_TecDeMonterrey_TDR.pdf` },
    events: [],
  },
  {
    year: 2024,
    vehicle: S3,
    report: { label: "Download 2024 report (PDF)", url: `${base}/2023/12/TDR_VantTec_RB2024.pdf` },
    events: [
      {
        title: "RoboBoat 2024",
        when: "Feb 5–11",
        place: "Nathan Benderson Park, Sarasota",
        detail: "Reached the finals, and the experience sparked the V-TEC-S-IV project.",
        awards: ["Persistence Award · $250"],
      },
      {
        title: "Xignux Challenge 2024",
        when: "May 7–8",
        detail: "Finalist in a 24-hour challenge with AWAS, an autonomous boat that maps water quality.",
        awards: ["Finalist"],
      },
    ],
  },
  {
    year: 2025,
    vehicle: S4,
    report: { label: "Download 2025 report (PDF)", url: `${base}/2025/02/TDR_VantTec_RB2025.pdf` },
    events: [],
  },
  {
    year: 2026,
    vehicle: S4,
    report: { label: "Download 2026 report (PDF)", url: `${base}/2026/02/TDR_VantTec_2026.pdf` },
    events: [],
    devTimeline: true, // opens the Road to RoboBoat 2027 timeline (boatPage/timeline)
  },
];

export const latestEntry = timeline[timeline.length - 1];

const inYears = (from, to) => timeline.filter(({ year }) => year >= from && year <= to);

export const eras = [
  {
    id: "mtm",
    name: "V-TEC-S-I",
    span: "2017",
    summary: "MTM Definity First: VantTec's first USV, and its first RoboBoat.",
    photo: "era-mtm",
    alt: "V-TEC-S-I, a dark pontoon boat with a drone on its deck, on the water",
    entries: inYears(2017, 2017),
  },
  {
    id: "s3",
    name: "V-TEC-S-III",
    span: "2018 – 2024",
    summary: "The platform behind VantTec's first RoboBoat win, in 2020.",
    photo: "era-s3",
    alt: "The VantTec team holding the Tecnológico de Monterrey and Mexican flags around their boat in 2019",
    entries: inYears(2018, 2024),
  },
  {
    id: "s4",
    name: "V-TEC-S-IV",
    span: "2025 – today",
    summary: "Started after RoboBoat 2024, for future competitions and external applications.",
    photo: "era-s4",
    alt: "V-TEC-S-IV, a white catamaran carrying its electronics box, on the water",
    entries: inYears(2025, 2026),
  },
];

export const resources = [
  {
    title: "USV Documentation",
    description: "Technical documentation for the VantTec USV project.",
    label: "Read the USV documentation",
    url: "https://vanttec-documentation.readthedocs.io/en/latest/usv_documentation.html",
    kind: "docs",
  },
  {
    title: "USV Software Repository",
    description: "The software that runs on the boat.",
    label: "View on GitHub",
    url: "https://github.com/vanttec/vanttec_usv",
    kind: "code",
  },
  {
    title: "USV Simulation Repository",
    description: "The boat's simulation environment.",
    label: "View on GitHub",
    url: "https://github.com/vanttec/vanttec_usv_gz",
    kind: "code",
  },
];
