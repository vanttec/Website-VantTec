import DesignPicker from '../DesignPicker';
import { TestRow } from '../TestList';
import TestsByDate from './TestsByDate';
import TestsLead from './TestsLead';
import { useDesignOption } from './useDesignOption';

const TestsLog = ({ tests }) => (
  <ul className="flex flex-col">
    {tests.map((t) => (
      <TestRow key={`${t.date}-${t.name}`} test={t} />
    ))}
  </ul>
);

// "Tests and results" in design options to compare before the team picks one.
// Pick with ?tests=lead|dates|log (the picker shows in dev only).
const LEAD = { lead: { label: 'A · Lead with the miss', View: TestsLead } };
const DATES = { dates: { label: 'B · Growing evidence', View: TestsByDate } };
const LOG = { log: { label: 'C · Log', View: TestsLog } };
const MAX_COLUMNS = 5;

const TestsViews = ({ tests }) => {
  // A and B open with one test and its still; without it only the log works
  const hasLead = tests.some((t) => t.lead && t.image);
  const options = {
    ...(hasLead && LEAD),
    ...(hasLead && tests.length <= MAX_COLUMNS && DATES),
    ...LOG,
  };
  const { current, pick, showPicker } = useDesignOption('tests', options, 'lead');
  const { View } = options[current];

  return (
    <div>
      <div key={current} className="swap-in">
        <View tests={tests} />
      </div>
      {showPicker && (
        <DesignPicker options={options} current={current} onPick={pick} label="Preview a tests design" />
      )}
    </div>
  );
};

export default TestsViews;
