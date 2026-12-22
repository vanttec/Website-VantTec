import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Pending } from './primitives';
import { FOCUS } from './utils';
import { STATUS } from './testStatus';
import { AREA_IDS, AREA_NAME } from '../../content/roboboat2027/types';

/**
 * One logged test, a stop on a vertical log: the date on the left, a marker on
 * the line that carries the status icon, and the name, result and evidence on
 * the right. Also used inside a subsystem's detail.
 */
export const TestRow = ({ test }) => {
  const status = STATUS[test.status] ?? STATUS['in-progress'];
  const Icon = status.icon;
  return (
    <li className="group grid grid-cols-[28px_1fr] gap-x-4 xl:grid-cols-[140px_28px_1fr] xl:gap-x-6 pb-10 last:pb-0">
      <span className="col-start-2 row-start-1 xl:col-start-1 font-mono text-[13px] text-muted pt-1">
        {test.date}
      </span>

      <span className="relative col-start-1 row-start-1 row-span-2 xl:col-start-2 xl:row-span-1 flex justify-center">
        {/* the line: runs from marker to marker, starts and ends at the first and last one */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 w-px bg-border top-0 -bottom-10 group-first:top-3.5 group-last:bottom-auto group-last:h-3.5 group-only:hidden"
        />
        <span
          className={`relative z-10 w-7 h-7 rounded-full bg-bg border flex items-center justify-center ${status.text} ${status.ring}`}
        >
          <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
        </span>
      </span>

      <div className="col-start-2 row-start-2 xl:col-start-3 xl:row-start-1 flex flex-col gap-1 pt-1 xl:pt-0.5">
        <span className="font-sans text-[18px] font-bold text-text">{test.name}</span>
        <span className="text-m-small md:text-small text-text-2 max-w-prose">{test.result}</span>
        <span className="mt-2 flex items-center gap-x-5 gap-y-1 flex-wrap text-m-small md:text-small">
          <span className={`font-bold ${status.text}`}>{status.label}</span>
          {test.evidence ? (
            <a
              href={test.evidence}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-data font-bold inline-flex items-center gap-2 min-h-11 hover:underline ${FOCUS}`}
            >
              Evidence<span className="sr-only">: {test.name}</span>
              <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : (
            <span className="font-mono text-[11px] tracking-[.1em] uppercase text-pending">
              [EVIDENCE PENDING]
            </span>
          )}
        </span>
      </div>
    </li>
  );
};

/** Test log with client-side area filters (spec §4.5). */
const TestList = ({ tests = [], lessons }) => {
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? tests : tests.filter((t) => t.area === filter);
  const chips = ['all', ...AREA_IDS];

  return (
    <div className="flex flex-col gap-10">
      <div role="group" aria-label="Filter tests by subsystem" className="flex gap-2 flex-wrap">
        {chips.map((id) => {
          const active = filter === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(id)}
              className={`font-mono text-[11px] tracking-[.1em] uppercase px-4 min-h-11 rounded-full border transition-colors duration-hover ease-sea ${FOCUS} ${
                active
                  ? 'bg-accent text-accent-ink border-accent'
                  : 'border-border text-text-2 hover:text-text'
              }`}
            >
              {id === 'all' ? 'All' : AREA_NAME[id]}
            </button>
          );
        })}
      </div>

      {tests.length === 0 ? (
        <Pending
          kind="DATA"
          missing="Test log — date, test name, one-line result, subsystem, status and an evidence link per run"
        />
      ) : (
        <ul className="flex flex-col">
          {shown.length ? (
            shown.map((t) => <TestRow key={`${t.date}-${t.name}`} test={t} />)
          ) : (
            <li className="py-8 text-m-body md:text-body text-text-2">
              No tests logged for {AREA_NAME[filter]} yet.
            </li>
          )}
        </ul>
      )}

      {/* Failure lessons. Every failed test should be answered here (spec §4.5). */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="bg-surface border border-border rounded-md p-6 flex flex-col gap-3">
          <h3 className="font-sans text-m-h4 md:text-h4 text-text">What went wrong</h3>
          {lessons?.wentWrong ? (
            <p className="text-m-body md:text-body text-text-2">{lessons.wentWrong}</p>
          ) : (
            <Pending kind="DATA" missing="The failure, in plain words — from the test lead" />
          )}
        </div>
        <div className="bg-surface border border-border rounded-md p-6 flex flex-col gap-3">
          <h3 className="font-sans text-m-h4 md:text-h4 text-text">What we changed</h3>
          {lessons?.changed ? (
            <p className="text-m-body md:text-body text-text-2">{lessons.changed}</p>
          ) : (
            <Pending kind="DATA" missing="The fix and the lesson learned" />
          )}
        </div>
      </div>
    </div>
  );
};

export default TestList;
