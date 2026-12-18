/* eslint-disable react/prop-types */
import { ENTRIES, PHASES } from "./timeline2026Data.js";

const NEXT = ENTRIES.find((e) => e.next);

// compact 2026 overview for hub cards; children = the action that opens the full timeline
const Season2026Summary = ({ children }) => (
  <div className="min-w-0">
    <p className="font-quicksand text-lg font-bold text-white">Road to RoboBoat 2027</p>
    <ol aria-label="2026 phases" className="mt-3 space-y-1.5 font-raleway text-sm sm:text-[0.9375rem]">
      {PHASES.map((p) => (
        <li key={p.id} className="text-white/85">
          <span className="font-semibold text-[#7ad6cb]">Phase {p.number}</span> · {p.title}
          <span className="text-white/60"> · {p.range}</span>
        </li>
      ))}
    </ol>
    <p className="mt-3 font-raleway text-sm text-white/85 sm:text-[0.9375rem]">
      <span className="font-semibold text-white">{NEXT.title}</span>
      <span className="text-white/60"> · {NEXT.dateLabel}</span>
    </p>
    {children}
  </div>
);

export default Season2026Summary;
