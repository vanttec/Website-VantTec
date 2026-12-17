// VantTEC design system on the perception page. The colors and fonts follow
// smalcPage/shared/designSystem.js:
//   Page background #1F233B: Dark #01072E made lighter and less saturated,
//   and turned a little toward the VantTEC violet (OKLCH 0.265 0.045 275),
//   like the muted navy of the Waymo page. Blue dots and white text stand
//   out on it more than on a saturated navy.
//   Dark #01072E: cards and frames inside the page.
//   Principal #0165C5: accents, active states, the path behind the boat.
//   Intern #23447F and Light #1042A2: panels, cards, map details.
//   Neutral #CCEAFF: accent text, detections, the path ahead of the boat.
//   Neutral #E5E8EF: body text on dark. White #FEFEFE: headings on dark.
//   Fonts: see DESIGN_FONTS below.
// The buoy colors in content.js stay the colors of the real buoys.
// Tailwind reads class names from the source, so these stay whole strings.

// The page's two fonts come from CSS variables that the page wrapper sets:
// --pf-head for headings and --pf-body for all other text. Both come from the
// VantTEC design system: Glacial Indifference headings, League Spartan text.
export const DESIGN_FONTS = [
  { name: "Glacial Indifference", stack: "'Glacial Indifference', sans-serif" },
  { name: "Garet", stack: "'Garet', sans-serif" },
  { name: "League Spartan", stack: "'League Spartan', sans-serif" },
  { name: "Montserrat", stack: "'Montserrat', sans-serif" },
  { name: "Roboto", stack: "'Roboto', sans-serif" },
];

export const DEFAULT_FONTS = { head: "Glacial Indifference", body: "League Spartan" };

export const fontVars = ({ head, body }) => ({
  "--pf-head": DESIGN_FONTS.find((f) => f.name === head)?.stack,
  "--pf-body": DESIGN_FONTS.find((f) => f.name === body)?.stack,
});

export const HEADING_FONT = "!font-[family-name:var(--pf-head)]";

// The boat's name in the hero. PAGE_FONTS' h1 rule gives it the heading font.
export const HERO_TITLE_FONT = "font-bold";

// Small uppercase line above a section title.
export const EYEBROW = "!font-[family-name:var(--pf-head)] text-sm font-bold uppercase tracking-[0.25em] text-[#CCEAFF]";

// index.css gives every element Nunito with a * rule, so the text font is set
// on every element of the page ([&_*]), and the headings rule wins over it.
export const PAGE_FONTS =
  "[&_*]:font-[family-name:var(--pf-body)] [&_h1]:font-[family-name:var(--pf-head)] [&_h2]:font-[family-name:var(--pf-head)] [&_h3]:font-[family-name:var(--pf-head)]";
