// Shape of the RoboBoat 2027 content. The repo is plain JS, so these are JSDoc
// typedefs instead of the TypeScript interfaces in the build spec (§7) — same
// field names, so the spec still reads true. Editors pick these up for
// autocomplete via the `@type` annotations in boats.js / team.js / sponsors.js.

/** @typedef {'mechanical' | 'electronics' | 'vision' | 'control'} AreaId */
/** @typedef {'overview' | 'subsystems' | 'timeline' | 'testing' | 'documents'} TabId */

/**
 * @typedef {Object} Media
 * @property {string} [src]   Real asset once it exists. Missing = Pending state.
 * @property {string} alt
 * @property {string} label   Placeholder text shown while src is missing.
 */

/**
 * @typedef {Object} Stat
 * @property {string} value
 * @property {string} [unit]
 * @property {string} [prefix]
 * @property {string} label
 * @property {boolean} [unofficial]
 */

/**
 * @typedef {Object} Spec
 * @property {string} label
 * @property {string} value
 */

/**
 * @typedef {Object} Feature
 * @property {string} title
 * @property {string} body     What we built · why · the alternative we dropped · result.
 * @property {Spec[]} specs    2–4 key specs.
 * @property {Media[]} images
 */

/**
 * @typedef {Object} Diagram
 * @property {string} fig
 * @property {string} title
 * @property {'CIRCUIT'|'CAD'|'SOFTWARE'|'MECHANICAL'} source
 * @property {string} [src]
 * @property {string} caption
 */

/**
 * @typedef {Object} Model
 * @property {string} src      .glb under public/ (meshopt compression is fine).
 * @property {string} alt
 * @property {string} label    Shown while the 3D viewer loads.
 * @property {string} [caption]
 */

/**
 * @typedef {Object} AreaContent
 * @property {AreaId} id
 * @property {string} name
 * @property {Media} cardImage
 * @property {Media} video
 * @property {Model} [model]   Interactive 3D model shown in place of the video.
 * @property {boolean} [showcase] Electronics only: render the v4 showcase instead of this layout.
 * @property {string} summary
 * @property {Feature[]} features  Exactly 3 in the layout.
 * @property {Diagram} [diagram]
 */

/**
 * @typedef {Object} Milestone
 * @property {string} date
 * @property {string} title
 * @property {boolean} done
 */

/**
 * @typedef {Object} Test
 * @property {string} date
 * @property {string} name
 * @property {string} result
 * @property {AreaId} area
 * @property {'passed'|'failed'|'in-progress'} status
 * @property {string} [evidence]
 */

/**
 * @typedef {Object} Doc
 * @property {string} title
 * @property {string} type
 * @property {string} size
 * @property {string} [href]
 * @property {Media} [preview]
 */

/**
 * @typedef {Object} Boat
 * @property {string} slug
 * @property {string} name
 * @property {string} role
 * @property {Media} photo
 * @property {Media} video
 * @property {Stat[]} stats
 * @property {string} description
 * @property {Spec[]} specs
 * @property {Record<AreaId, AreaContent>} areas
 * @property {Milestone[]} timeline
 * @property {Test[]} tests
 * @property {{wentWrong: string, changed: string}} lessons
 * @property {Doc[]} docs
 */

/**
 * @typedef {Object} Member
 * @property {string} name
 * @property {string} area
 * @property {Media} photo
 * @property {string} linkedin
 */

/**
 * @typedef {Object} Sponsor
 * @property {string} name
 * @property {Media} logo
 * @property {string} [href]
 */

/** The four subsystem areas, in display order. */
export const AREA_IDS = ['mechanical', 'electronics', 'vision', 'control'];

/** The five tabs on a boat page, in display order. */
export const TAB_IDS = ['overview', 'subsystems', 'timeline', 'testing', 'documents'];

/** Default card image label per area (build spec §6). */
export const AREA_CARD_LABEL = {
  mechanical: 'Hull / CAD',
  electronics: 'Boards / wiring',
  vision: 'Detections',
  control: 'Path / states',
};

export const AREA_NAME = {
  mechanical: 'Mechanical',
  electronics: 'Electronics',
  vision: 'Vision',
  control: 'Control',
};
