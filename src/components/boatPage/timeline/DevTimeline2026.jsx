/* eslint-disable react/prop-types */
import { Fragment } from "react";
import TimelineEntry from "./TimelineEntry.jsx";
import CheckpointChip from "./CheckpointChip.jsx";
import { CHECKPOINTS, ENTRIES, PHASES } from "./timeline2026Data.js";

export const DEV_TIMELINE_ID = "road-to-rb27";

const PlainPhase = ({ phase, hidden = "" }) => (
  <span className={`block ${hidden}`}>
    <span className="block font-raleway text-xs font-semibold uppercase tracking-[0.2em] text-[#7ad6cb]">
      Phase {phase.number} · {phase.range}
    </span>
    <span className="mt-1 block text-2xl font-bold">{phase.title}</span>
  </span>
);

const PhaseHeader = ({ phase, stacked, Heading }) =>
  stacked ? (
    <div className="relative pb-8 pl-10">
      <Heading className="font-quicksand text-white">
        <PlainPhase phase={phase} />
      </Heading>
    </div>
  ) : (
    <div className="relative z-10 pb-8 pl-10 md:flex md:justify-center md:pb-12 md:pl-0 lg:sticky lg:top-24">
      <Heading className="font-quicksand text-white">
        {/* mobile: plain header */}
        <PlainPhase phase={phase} hidden="md:hidden" />
        {/* md+: small label on the rail, sticky on lg */}
        <span className="hidden rounded-full border border-[#64827d] bg-primary/90 px-4 py-1.5 font-raleway text-xs uppercase tracking-[0.18em] backdrop-blur md:inline-block">
          <span className="text-[#7ad6cb]">Phase {phase.number}</span> · {phase.title}
          <span className="text-white/70"> · {phase.range}</span>
        </span>
      </Heading>
    </div>
  );

// 2026 development timeline, embedded in the hub's 2026 season.
// stacked: single column with the rail on the left (narrow columns); level: heading level of its title
const DevTimeline2026 = ({ stacked = false, level = 3 }) => {
  const Title = `h${Math.min(level, 6)}`;
  const Phase = `h${Math.min(level + 1, 6)}`;
  return (
    <div id={DEV_TIMELINE_ID} tabIndex={-1} className="relative scroll-mt-28 overflow-x-clip text-white focus:outline-none">
      <header className={stacked ? "" : "text-center md:text-left"}>
        <p className="font-raleway text-xs font-semibold uppercase tracking-[0.25em] text-[#7ad6cb] sm:text-sm">
          Development timeline · 2026
        </p>
        <Title className={`mt-3 font-quicksand font-bold leading-tight ${stacked ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl lg:text-5xl"}`}>
          Road to RoboBoat 2027
        </Title>
      </header>

      <ol className={`relative ${stacked ? "mt-10" : "mt-12 md:mt-16"}`}>
        {PHASES.map((phase) => (
          <li key={phase.id} className="relative">
            {/* rail */}
            <span
              aria-hidden="true"
              className={`absolute inset-y-0 left-4 w-0.5 -translate-x-1/2 bg-[#427175] ${stacked ? "" : "md:left-1/2"}`}
            />
            <PhaseHeader phase={phase} stacked={stacked} Heading={Phase} />
            <ol>
              {ENTRIES.filter((e) => e.phase === phase.id).map((entry) => {
                const chip = CHECKPOINTS.find((c) => c.after === entry.id);
                return (
                  <Fragment key={entry.id}>
                    <TimelineEntry entry={entry} index={ENTRIES.indexOf(entry)} stacked={stacked} level={level + 2} />
                    {chip && <CheckpointChip checkpoint={chip} stacked={stacked} />}
                  </Fragment>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default DevTimeline2026;
