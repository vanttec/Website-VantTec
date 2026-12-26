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
 * @typedef {Object} AreaContent
 * @property {AreaId} id
 * @property {string} name
 * @property {Media} cardImage
 * @property {Media} video
 * @property {string} summary
 * @property {Feature[]} features  Exactly 3 in the layout.
 * @property {Diagram} [diagram]
 */

/**
 * @typedef {Object} Milestone
 * @property {string} date
 * @property {string} title
 * @property {boolean} done
 * @property {string} [summary] About 40 words, shown when the milestone is selected.
 * @property {{src?: string, alt: string, caption?: string}} [image] 4:3 photo for the detail.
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
 * @property {{chapters: Object[], parts: Object[], partsPhoto: Object}} [season] Extra data for the season views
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
