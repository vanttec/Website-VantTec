import { useState } from 'react';
import { CircleCheck, Clock } from 'lucide-react';
import { Badge, MediaSlot, Pending } from './primitives';
import { FOCUS, HOVER } from './utils';

/**
 * Project milestones (spec §4.4). Horizontal rail on desktop, vertical list on
 * mobile with the rail on the left.
 * Optional per milestone: `summary` and `image` ({ src, alt, caption }). When a
 * milestone has them, its card becomes a selector (same pattern as the
 * Subsystems tab) and the detail shows one milestone at a time.
 */

const hasDetail = (m) => Boolean(m.summary || m.image);

// Default selection: the latest milestone that is done.
const latestDone = (milestones) => {
  const i = milestones.map((m) => m.done).lastIndexOf(true);
  return i === -1 ? 0 : i;
};

const Status = ({ done }) =>
  done ? (
    <Badge variant="success" icon={CircleCheck}>
      Done
    </Badge>
  ) : (
    <Badge variant="pending" icon={Clock}>
      Upcoming
    </Badge>
  );

// Photo + caption, shared by both layouts.
const Photo = ({ milestone }) => (
  <figure className="flex flex-col gap-2">
    <MediaSlot
      label={milestone.image?.caption ?? 'Milestone'}
      src={milestone.image?.src}
      alt={milestone.image?.alt}
      ratio="aspect-[4/3]"
    />
    {milestone.image?.caption && (
      <figcaption className="text-m-small md:text-small text-muted">{milestone.image.caption}</figcaption>
    )}
  </figure>
);

// Desktop detail below the rail: photo 7fr, text 5fr (same split as FeatureRow).
const Detail = ({ milestone }) => (
  <div
    key={`${milestone.date}-${milestone.title}`}
    className="swap-in mt-12 grid gap-10 xl:gap-16 items-center xl:grid-cols-[7fr_5fr]"
  >
    <Photo milestone={milestone} />
    <div className="flex flex-col gap-4">
      <span className="font-mono text-[13px] text-muted">{milestone.date}</span>
      <h3 className="font-sans text-m-h3 md:text-h3 text-text">{milestone.title}</h3>
      {milestone.summary && (
        <p className="text-m-body md:text-body text-text-2 max-w-prose">{milestone.summary}</p>
      )}
      <div>
        <Status done={milestone.done} />
      </div>
    </div>
  </div>
);

const cardBase = 'w-full bg-surface border rounded-md p-4 text-m-small md:text-small text-text text-left';

// Card on the rail: a button when there is detail to show, plain text otherwise.
// Lives outside Timeline so React keeps the same button between renders (focus stays).
const Card = ({ m, active, onSelect, className = '' }) => {
  const label = (
    <>
      {m.title}
      <span className="sr-only">{m.done ? ' — done' : ' — upcoming'}</span>
    </>
  );
  if (!hasDetail(m)) {
    return <span className={`${cardBase} border-border ${className}`}>{label}</span>;
  }
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onSelect}
      className={`${cardBase} border-2 ${FOCUS} ${HOVER} ${
        active ? 'border-accent shadow-[0_0_0_4px_rgb(255_210_63/.18)]' : 'border-border'
      } ${className}`}
    >
      {label}
    </button>
  );
};

const Timeline = ({ milestones = [] }) => {
  const [selected, setSelected] = useState(() => latestDone(milestones));
  const interactive = milestones.some(hasDetail);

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
      {/* Desktop: rail behind the dots. Fits from xl; on tablets it scrolls sideways. */}
      <div className="hidden md:block overflow-x-auto no-scrollbar">
        <ol
          className="grid gap-4 xl:gap-6 pt-10"
          style={{ gridTemplateColumns: `repeat(${milestones.length}, minmax(120px, 1fr))` }}
        >
          <li className="col-span-full relative h-4" aria-hidden="true">
            <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 bg-border" />
          </li>
          {milestones.map((m, i) => (
            <li key={`${m.date}-${m.title}`} className="flex flex-col items-center gap-3 -mt-10">
              <span
                className={`w-4 h-4 rounded-full ${m.done ? 'bg-accent' : 'bg-border-strong'}`}
                aria-hidden="true"
              />
              <span className="font-mono text-[12px] text-muted text-center">{m.date}</span>
              <Card m={m} active={i === selected} onSelect={() => setSelected(i)} className="min-h-[88px] flex-1" />
            </li>
          ))}
        </ol>
      </div>
      {interactive && (
        <div className="hidden md:block">
          <Detail milestone={milestones[selected]} />
        </div>
      )}

      {/* Mobile: vertical, rail on the left. The selected card opens in place. */}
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
              <Card m={m} active={i === selected} onSelect={() => setSelected(i)} />
              {i === selected && hasDetail(m) && (
                <div className="swap-in flex flex-col gap-3 pt-2">
                  <Photo milestone={m} />
                  {m.summary && <p className="text-m-body text-text-2">{m.summary}</p>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
};

export default Timeline;
