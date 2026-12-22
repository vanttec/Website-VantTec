import { Clock } from 'lucide-react';
import { EvidenceLink, Status, TestDate, TestImage } from './testParts';

// Column width on desktop = how much the test has to show
const width = (test) => (test.lead ? 5 : test.image ? 3 : 2);

const Visual = ({ test }) => {
  if (test.image) return <TestImage test={test} />;
  if (test.evidence) return null;
  return (
    <div className="pending-hatch aspect-[4/3] rounded-md flex items-end p-3 text-pending">
      <Clock size={20} strokeWidth={1.75} aria-hidden="true" className="xl:hidden" />
      <span className="sr-only xl:not-sr-only xl:font-mono xl:text-[11px] xl:tracking-[.1em]">[EVIDENCE PENDING]</span>
    </div>
  );
};

/**
 * Option B. Oldest to newest, left to right, all standing on one line.
 * Phones: a list with small stills, where only the lead test goes full width.
 */
const TestsByDate = ({ tests }) => {
  const ordered = [...tests].reverse(); // the log is stored newest first
  const columns = ordered.map((t) => `minmax(0, ${width(t)}fr)`).join(' ');

  return (
    <ol
      style={{ '--columns': columns }}
      className="grid gap-y-8 xl:gap-x-8 xl:gap-y-6 xl:[grid-template-columns:var(--columns)] xl:grid-rows-[auto_auto]"
    >
      {ordered.map((test) => (
        <li
          key={`${test.date}-${test.name}`}
          className={`grid gap-4 md:gap-8 xl:gap-6 xl:row-span-2 xl:grid-cols-1 xl:[grid-template-rows:subgrid] ${
            test.lead ? 'md:grid-cols-[3fr_2fr]' : 'grid-cols-[96px_1fr] md:grid-cols-[240px_1fr]'
          }`}
        >
          <div className="xl:self-end">
            <Visual test={test} />
          </div>
          <div className="min-w-0 flex flex-col gap-2 md:gap-3 border-t border-border-strong pt-3 md:pt-4">
            <TestDate test={test} />
            <h4 className={`font-sans text-text ${test.lead ? 'text-m-h3 md:text-h3' : 'text-m-h4 md:text-h4'}`}>{test.name}</h4>
            <Status test={test} large={test.lead} />
            <p className={`text-text-2 ${test.lead ? 'text-m-body md:text-body' : 'text-m-small md:text-small'}`}>{test.result}</p>
            <EvidenceLink test={test} />
          </div>
        </li>
      ))}
    </ol>
  );
};

export default TestsByDate;
