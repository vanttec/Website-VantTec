import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import CourseHub from './CourseHub';
import LogbookHub from './LogbookHub';
import FleetHub from './FleetHub';
import { ResourceLinks } from './parts';
import { useReveal } from './useHubMotion';
import DesignPicker from '../DesignPicker';
import './history.css';

// RoboBoat history in three design options, to compare before the lead picks one.
// Pick one with ?history=course|logbook|fleet (the picker shows in dev only).

const DESIGNS = {
  course: { label: 'A · Course', Component: CourseHub },
  logbook: { label: 'B · Logbook', Component: LogbookHub },
  fleet: { label: 'C · Fleet', Component: FleetHub },
};
const DEFAULT_DESIGN = 'course';
const SECTION_ID = 'history-designs';

// Remounting on design change restarts the reveal for the new layout.
const HistoryContent = ({ Design }) => {
  const rootRef = useRef(null);
  useReveal(rootRef);
  return (
    <div ref={rootRef}>
      <Design />
      <ResourceLinks />
    </div>
  );
};

const HistoryDesigns = () => {
  const [params, setParams] = useSearchParams();
  const requested = import.meta.env.DEV ? params.get('history') : null;
  const design = DESIGNS[requested] ? requested : DEFAULT_DESIGN;
  const shown = useRef(design);

  // After a switch, bring the section back into view. Compare with the design
  // shown before instead of skipping "the first run": React's StrictMode runs
  // effects twice in development, and the second run used to look like a
  // switch, so the page jumped down to History on load.
  useEffect(() => {
    if (shown.current === design) return;
    shown.current = design;
    document.getElementById(SECTION_ID)?.scrollIntoView();
  }, [design]);

  return (
    <div id={SECTION_ID} className="hub scroll-mt-28">
      <HistoryContent key={design} Design={DESIGNS[design].Component} />
      {import.meta.env.DEV && (
        <DesignPicker
          options={DESIGNS}
          current={design}
          onPick={(key) => setParams({ history: key }, { replace: true, preventScrollReset: true })}
        />
      )}
    </div>
  );
};

export default HistoryDesigns;
