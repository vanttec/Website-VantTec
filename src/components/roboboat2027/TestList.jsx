import { useState } from 'react';
import { CircleCheck, CircleX, Clock, ArrowRight } from 'lucide-react';
import { Badge, Pending } from './primitives';
import { FOCUS } from './utils';
import { AREA_IDS, AREA_NAME } from '../../content/roboboat2027/types';

const STATUS = {
  passed: { variant: 'success', icon: CircleCheck, label: 'Passed' },
  failed: { variant: 'error', icon: CircleX, label: 'Failed' },
  'in-progress': { variant: 'pending', icon: Clock, label: 'In progress' },
};

/** One logged test. Also used inside a subsystem's detail. */
export const TestRow = ({ test }) => {
  const status = STATUS[test.status] ?? STATUS['in-progress'];
  return (
    <li className="grid gap-3 xl:grid-cols-[140px_1fr_150px_130px] xl:gap-5 xl:items-center py-4 border-t border-border">
      <span className="font-mono text-[13px] text-muted">{test.date}</span>
      <div className="flex flex-col gap-1">
        <span className="font-sans text-[18px] font-bold text-text">{test.name}</span>
        <span className="text-m-small md:text-small text-text-2">{test.result}</span>
      </div>
      <div className="flex items-center gap-3">
        <Badge variant={status.variant} icon={status.icon}>
          {status.label}
        </Badge>
      </div>
      {test.evidence ? (
        <a
          href={test.evidence}
          target="_blank"
          rel="noopener noreferrer"
          className={`text-data font-bold inline-flex items-center gap-2 min-h-11 justify-self-start hover:underline xl:justify-self-end ${FOCUS}`}
        >
          Evidence<span className="sr-only">: {test.name}</span>
          <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
        </a>
      ) : (
        <span className="font-mono text-[11px] tracking-[.1em] uppercase text-pending">
          [EVIDENCE PENDING]
        </span>
      )}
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
        <ul className="flex flex-col border-b border-border">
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
