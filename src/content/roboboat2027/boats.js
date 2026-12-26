import { AREA_IDS, AREA_CARD_LABEL, AREA_NAME } from './types';
import {
  boat1Electronics,
  boat1ElectronicsTests,
  boat2Electronics,
  boat2ElectronicsTests,
} from './electronics';

// Everything the RoboBoat 2027 pages render lives here, never hard-coded in a
// component (build spec §7). Fields the boat team hasn't sent yet are left
// empty on purpose: the components render the Pending state for those, which
// keeps the real ratio and says what is missing. Never fill these with lorem
// ipsum or invented numbers — see the design guide §11.

/** Blank media slot that still carries its placeholder label. */
const slot = (label, alt = label) => ({ src: undefined, alt, label });

/** One subsystem area, pre-shaped with the 3 feature rows the layout expects. */
const area = (id, { summary = '', features, diagram, model, showcase = false } = {}) => ({
  id,
  name: AREA_NAME[id],
  cardImage: slot(AREA_CARD_LABEL[id], `${AREA_NAME[id]} — ${AREA_CARD_LABEL[id]}`),
  video: slot(`${AREA_NAME[id]} video`),
  model,
  showcase,
  summary,
  features:
    features ??
    // Exactly 3, as the layout alternates sides (spec §4.3).
    Array.from({ length: 3 }, (_, i) => ({
      title: '',
      body: '',
      specs: [],
      images: [
        slot(`${AREA_NAME[id]} — image 1`),
        slot(`${AREA_NAME[id]} — image 2`),
        slot(`${AREA_NAME[id]} — image 3`),
      ],
      _missing: `Feature ${i + 1}: title, write-up (what · why · alternative · result), key specs and photos — from the ${AREA_NAME[id].toLowerCase()} lead`,
    })),
  diagram: diagram ?? {
    fig: '',
    title: `${AREA_NAME[id]} diagram`,
    source: id === 'electronics' ? 'CIRCUIT' : id === 'mechanical' ? 'CAD' : 'SOFTWARE',
    src: undefined,
    caption: '',
    _missing: `${AREA_NAME[id]} diagram — SVG, or PNG at 2× (min 1600px wide), white background`,
  },
});

/** Every area, with real content for the ones that have sent it. */
const allAreas = (content = {}) =>
  Object.fromEntries(AREA_IDS.map((id) => [id, area(id, content[id])]));

/** The four documents every boat page ships with (spec §4.6). */
const defaultDocs = () => [
  { title: 'Technical Design Report', type: 'PDF', size: '', href: undefined, preview: slot('Preview') },
  { title: 'Spec sheet', type: 'PDF', size: '', href: undefined, preview: slot('Preview') },
  { title: 'CAD files', type: 'ZIP', size: '', href: undefined, preview: slot('Preview') },
  { title: 'Team video', type: 'MP4', size: '', href: undefined, preview: slot('Preview') },
];

/** @type {import('./types').Boat[]} */
export const boats = [
  {
    slug: 'boat-1',
    name: '[Boat 1 name]',
    role: '',
    photo: slot('Boat 1'),
    video: slot('Boat 1 video'),
    // NOTE: the brief gave these three numbers without saying which boat they
    // belong to. Confirm with the boat team before publishing (spec §7).
    stats: [
      { value: '12.5', unit: 'kg', label: 'Payload' },
      { prefix: '>', value: '1.677', unit: 'm/s', label: 'Top speed' },
      { value: '0.3', unit: 's', label: 'Detection latency', unofficial: true },
      { value: '', unit: '', label: '' },
    ],
    description: '',
    specs: [],
    areas: allAreas({ electronics: boat1Electronics }),
    timeline: [],
    tests: [...boat1ElectronicsTests],
    lessons: { wentWrong: '', changed: '' },
    docs: defaultDocs(),
  },
  {
    slug: 'boat-2',
    name: '[Boat 2 name]',
    role: '',
    photo: slot('Boat 2'),
    video: slot('Boat 2 video'),
    stats: [
      { value: '', unit: '', label: '' },
      { value: '', unit: '', label: '' },
      { value: '', unit: '', label: '' },
      { value: '', unit: '', label: '' },
    ],
    description: '',
    specs: [],
    areas: allAreas({ electronics: boat2Electronics }),
    timeline: [],
    tests: [...boat2ElectronicsTests],
    lessons: { wentWrong: '', changed: '' },
    docs: defaultDocs(),
  },
];

export const getBoat = (slug) => boats.find((b) => b.slug === slug);

/** The other boat, for the "Next vehicle →" pager. Wraps around. */
export const getNextBoat = (slug) => {
  const i = boats.findIndex((b) => b.slug === slug);
  if (i === -1) return undefined;
  return boats[(i + 1) % boats.length];
};
