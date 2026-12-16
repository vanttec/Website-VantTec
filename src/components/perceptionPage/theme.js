// VantTEC design system on the perception page. The colors and fonts follow
// smalcPage/shared/designSystem.js:
//   Dark #01072E: page background.
//   Principal #0165C5: accents, active states, the path behind the boat.
//   Intern #23447F and Light #1042A2: panels, cards, map details.
//   Neutral #CCEAFF: accent text, detections, the path ahead of the boat.
//   Neutral #E5E8EF: body text on dark. White #FEFEFE: headings on dark.
//   Montserrat for headings, Roboto for text.
// The buoy colors in content.js stay the colors of the real buoys.
// Tailwind reads class names from the source, so these stay whole strings.

export const HEADING_FONT = "font-['Montserrat',sans-serif]";

// Small uppercase line above a section title.
export const EYEBROW = "font-['Montserrat',sans-serif] text-sm font-bold uppercase tracking-[0.25em] text-[#CCEAFF]";

// Roboto for all text on the page, Montserrat for its headings.
export const PAGE_FONTS =
  "font-['Roboto',sans-serif] [&_h1]:font-['Montserrat',sans-serif] [&_h2]:font-['Montserrat',sans-serif] [&_h3]:font-['Montserrat',sans-serif]";
