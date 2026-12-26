import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { FOCUS } from '../utils';
import { SEASON_2026_PATH, timeline2026 as milestones } from '../../../content/roboboat2027/timeline2026';

// 2026 in the history designs is a teaser: the full season lives on the boat's
// own page (Timeline tab). Same milestones as there, from timeline2026.js.

/** Link to the boat page's Timeline tab. useScrollMemory opens it at the top. */
export const SeasonLink = () => (
  <Link
    to={SEASON_2026_PATH}
    className={`self-start min-h-11 inline-flex items-center gap-2 text-data font-bold hover:underline ${FOCUS}`}
  >
    Open the 2026 season
    <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
    <span className="sr-only">on V-TEC-S-IV’s page</span>
  </Link>
);

/** Compact list of the season for the 2026 entry, ending in the link. */
export const Season2026Summary = () => {
  const next = milestones.find((m) => !m.done);
  return (
    <div className="min-w-0 flex flex-col gap-3">
      <p className="font-sans text-m-h4 md:text-h4 text-text">The road to RoboBoat 2027</p>
      <ol aria-label="2026 milestones" className="flex flex-col gap-1">
        {milestones.filter((m) => m.done).map((m) => (
          <li key={m.id} className="grid grid-cols-[112px_minmax(0,1fr)] gap-3 text-m-small md:text-small text-text-2">
            <span className="font-mono text-[13px] text-muted">{m.date}</span>
            {m.title}
          </li>
        ))}
      </ol>
      {next && (
        <p className="text-m-small md:text-small text-text-2">
          <span className="font-bold text-text">Next: {next.title}</span>
          <span className="font-mono text-[13px] text-muted"> · {next.date}</span>
        </p>
      )}
      <SeasonLink />
    </div>
  );
};
