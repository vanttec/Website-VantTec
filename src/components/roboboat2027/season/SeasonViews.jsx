import { useSearchParams } from 'react-router-dom';
import Timeline from '../Timeline';
import DesignPicker from '../DesignPicker';
import ChaptersView from './ChaptersView';
import BoatView from './BoatView';
import ReelView from './ReelView';
import './season.css';

// The boat page's Timeline tab, in design options to compare before the lead
// picks one. Pick with ?view=chapters|boat|reel|rail (the picker shows in dev only).
// A boat without season data falls back to the skeleton's rail (or its Pending state).

const VIEWS = {
  chapters: { label: 'A · Chapters', needs: 'chapters', render: (b) => <ChaptersView milestones={b.timeline} chapters={b.season.chapters} /> },
  boat: { label: 'B · On the boat', needs: 'parts', render: (b) => <BoatView milestones={b.timeline} photo={b.season.partsPhoto} parts={b.season.parts} /> },
  reel: { label: 'C · Reel', needs: null, render: (b) => <ReelView milestones={b.timeline} /> },
  rail: { label: 'Skeleton rail', needs: null, render: (b) => <Timeline milestones={b.timeline} /> },
};
const DEFAULT_VIEW = 'chapters';

const SeasonViews = ({ boat }) => {
  const [params, setParams] = useSearchParams();
  const hasMedia = boat.timeline.length > 0 && boat.timeline.every((m) => m.media?.length);

  // Only the views this boat has data for.
  const available = Object.fromEntries(
    Object.entries(VIEWS).filter(([key, v]) =>
      key === 'rail' || (hasMedia && (!v.needs || boat.season?.[v.needs])),
    ),
  );
  const requested = import.meta.env.DEV ? params.get('view') : null;
  const view = available[requested] ? requested : available[DEFAULT_VIEW] ? DEFAULT_VIEW : 'rail';

  const pick = (key) => {
    const p = new URLSearchParams(params);
    p.set('view', key);
    setParams(p, { replace: true, preventScrollReset: true });
  };

  return (
    <div>
      <div key={view} className="swap-in">{available[view].render(boat)}</div>
      {import.meta.env.DEV && Object.keys(available).length > 1 && (
        <DesignPicker options={available} current={view} onPick={pick} label="Preview a timeline design" />
      )}
    </div>
  );
};

export default SeasonViews;
