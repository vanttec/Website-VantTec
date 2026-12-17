/* eslint-disable react/prop-types */
import { Fragment } from "react";
import TimelineEntry from "./TimelineEntry.jsx";
import CheckpointChip from "./CheckpointChip.jsx";
import { CHECKPOINTS, ENTRIES, PHASES } from "./timeline2026Data.js";

const PhaseHeader = ({ phase }) => (
  <div className="relative z-10 pb-8 pl-10 md:flex md:justify-center md:pb-12 md:pl-0 lg:sticky lg:top-24">
    <h3 className="font-quicksand text-white">
      {/* mobile: plain header */}
      <span className="block md:hidden">
        <span className="block font-raleway text-xs font-semibold uppercase tracking-[0.2em] text-[#9cc9c4]">
          Phase {phase.number} · {phase.range}
        </span>
        <span className="mt-1 block text-2xl font-bold">{phase.title}</span>
      </span>
      {/* md+: small label on the rail, sticky on lg */}
      <span className="hidden rounded-full border border-[#64827d] bg-black/90 px-4 py-1.5 font-raleway text-xs uppercase tracking-[0.18em] backdrop-blur md:inline-block">
        <span className="text-[#9cc9c4]">Phase {phase.number}</span> · {phase.title}
        <span className="text-white/70"> · {phase.range}</span>
      </span>
    </h3>
  </div>
);

const DevTimeline2026 = () => (
  <section
    id="usv-timeline"
    aria-labelledby="usv-timeline-title"
    className="relative w-full overflow-x-hidden bg-black py-16 text-white md:py-24"
  >
    <header className="mx-auto max-w-6xl px-6 text-center md:px-10 md:text-left">
      <p className="font-raleway text-xs font-semibold uppercase tracking-[0.25em] text-[#9cc9c4] sm:text-sm">
        Development timeline · 2026
      </p>
      <h2 id="usv-timeline-title" className="mt-3 font-quicksand text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
        Road to RoboBoat 2027
      </h2>
    </header>

    <ol className="relative mx-auto mt-12 max-w-6xl px-4 md:mt-16 md:px-10">
      {PHASES.map((phase) => (
        <li key={phase.id} className="relative">
          {/* rail */}
          <span aria-hidden="true" className="absolute inset-y-0 left-4 w-0.5 -translate-x-1/2 bg-[#427175] md:left-1/2" />
          <PhaseHeader phase={phase} />
          <ol>
            {ENTRIES.filter((e) => e.phase === phase.id).map((entry) => {
              const chip = CHECKPOINTS.find((c) => c.after === entry.id);
              return (
                <Fragment key={entry.id}>
                  <TimelineEntry entry={entry} index={ENTRIES.indexOf(entry)} />
                  {chip && <CheckpointChip checkpoint={chip} />}
                </Fragment>
              );
            })}
          </ol>
        </li>
      ))}
    </ol>
  </section>
);

export default DevTimeline2026;
