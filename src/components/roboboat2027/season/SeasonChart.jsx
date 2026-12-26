import { FOCUS } from '../utils';
import { AXIS, axisColumns, monthSpan, nowIndex } from './seasonUtils';

/**
 * The season month by month (data, so it uses the `data` color, guide rule 5).
 * One row per milestone; the bar spans its months. Rows are buttons that jump
 * to the milestone; `current` lights one row.
 */
const SeasonChart = ({ milestones, current = -1, onJump }) => {
  const now = nowIndex();
  return (
    <figure className="flex flex-col gap-3">
      <div className="grid gap-y-1 md:grid-cols-[200px_minmax(0,1fr)] md:gap-x-6">
        <div className="hidden md:block" aria-hidden="true" />
        <div className="relative grid pt-5 pb-2 border-b border-border" style={axisColumns} aria-hidden="true">
          {AXIS.map((m, i) => (
            <span key={`${m.label}-${m.year}`} className="font-mono text-[11px] text-muted text-center">
              <span className="md:hidden">{m.label[0]}</span>
              <span className="hidden md:inline">{m.label}</span>
              {(i === 0 || m.label === 'Jan') && (
                <span
                  className="absolute top-0 font-mono text-[11px] text-muted"
                  style={{ left: `${(i / AXIS.length) * 100}%` }}
                >
                  {m.year}
                </span>
              )}
            </span>
          ))}
        </div>

        {milestones.map((m, i) => {
          const [start, end] = monthSpan(m.date);
          const state = i === current ? 'current' : 'idle';
          return (
            <button
              key={m.id}
              type="button"
              data-state={state}
              aria-current={i === current ? 'step' : undefined}
              onClick={() => onJump?.(i)}
              className={`group col-span-full grid md:grid-cols-subgrid items-center gap-1 md:gap-x-6 min-h-11 py-1 text-left rounded-sm ${FOCUS}`}
            >
              <span className="text-m-small md:text-small text-text-2 group-hover:text-text group-data-[state=current]:text-text group-data-[state=current]:font-bold">
                {m.title}
                <span className="sr-only">, {m.date}{m.done ? '' : ', upcoming'}</span>
              </span>
              <span className="relative grid h-3 items-center" style={axisColumns} aria-hidden="true">
                {now !== null && (
                  <span
                    className="absolute -inset-y-1.5 w-px bg-border-strong"
                    style={{ left: `${((now + 0.5) / AXIS.length) * 100}%` }}
                  />
                )}
                <span
                  className={`h-2 rounded-full transition-colors duration-hover ease-sea ${
                    m.done
                      ? 'bg-border-strong group-hover:bg-data group-data-[state=current]:bg-data'
                      : 'border border-dashed border-pending group-data-[state=current]:bg-pending'
                  }`}
                  style={{ gridColumn: `${start + 1} / ${end + 2}` }}
                />
              </span>
            </button>
          );
        })}
      </div>
      <figcaption className="text-caption text-muted">
        Each bar is one milestone, January 2026 to February 2027.
        {now !== null && ' The thin line is this month.'}
      </figcaption>
    </figure>
  );
};

export default SeasonChart;
