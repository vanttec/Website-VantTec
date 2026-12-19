import { Pending } from './primitives';

/**
 * Project milestones (spec §4.4). Horizontal rail on desktop, vertical list on
 * mobile with the rail on the left.
 */
const Timeline = ({ milestones = [] }) => {
  if (!milestones.length) {
    return (
      <Pending
        kind="DATA"
        missing="Timeline — 5 to 8 milestones, each with a date, a title and whether it is done"
      />
    );
  }

  return (
    <>
      {/* Desktop: rail behind the dots */}
      <ol className="hidden md:grid gap-6" style={{ gridTemplateColumns: `repeat(${milestones.length}, minmax(0,1fr))` }}>
        <li className="col-span-full relative h-4" aria-hidden="true">
          <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-border" />
        </li>
        {milestones.map((m) => (
          <li key={`${m.date}-${m.title}`} className="flex flex-col items-center gap-3 -mt-10">
            <span
              className={`w-4 h-4 rounded-full ${m.done ? 'bg-accent' : 'bg-border-strong'}`}
              aria-hidden="true"
            />
            <span className="font-mono text-[12px] text-muted">{m.date}</span>
            <span className="w-full min-h-[88px] bg-surface border border-border rounded-md p-4 text-m-small md:text-small text-text">
              {m.title}
              <span className="sr-only">{m.done ? ' — done' : ' — upcoming'}</span>
            </span>
          </li>
        ))}
      </ol>

      {/* Mobile: vertical, rail on the left */}
      <ol className="md:hidden flex flex-col">
        {milestones.map((m, i) => (
          <li key={`${m.date}-${m.title}`} className="grid grid-cols-[16px_1fr] gap-4">
            <div className="flex flex-col items-center">
              <span
                className={`w-4 h-4 rounded-full shrink-0 ${m.done ? 'bg-accent' : 'bg-border-strong'}`}
                aria-hidden="true"
              />
              {i < milestones.length - 1 && <span className="w-0.5 flex-1 bg-border" aria-hidden="true" />}
            </div>
            <div className="flex flex-col gap-2 pb-8">
              <span className="font-mono text-[12px] text-muted">{m.date}</span>
              <span className="bg-surface border border-border rounded-md p-4 text-m-small text-text">
                {m.title}
                <span className="sr-only">{m.done ? ' — done' : ' — upcoming'}</span>
              </span>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
};

export default Timeline;
