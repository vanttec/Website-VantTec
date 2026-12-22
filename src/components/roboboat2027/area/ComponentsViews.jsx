import DesignPicker from '../DesignPicker';
import ComponentsSlot from './ComponentsSlot';
import ComponentsSteps from './ComponentsSteps';
import ComponentsTable from './ComponentsTable';
import { useDesignOption } from './useDesignOption';

// "Components and specs" in design options to compare before the team picks one.
// Pick with ?components=slot|steps|table (the picker shows in dev only).
const SLOT_VIEWS = {
  slot: { label: 'A · The slot', View: ComponentsSlot },
  steps: { label: 'B · The staircase', View: ComponentsSteps },
};
const TABLE = { table: { label: 'C · Table', View: ComponentsTable } };

const ComponentsViews = ({ area }) => {
  // A and B are about interchangeable parts, so they need some
  const options = area.components.some((c) => c.slot) ? { ...SLOT_VIEWS, ...TABLE } : TABLE;
  const { current, pick, showPicker } = useDesignOption('components', options, 'slot');
  const { View } = options[current];

  return (
    <div>
      <div key={current} className="swap-in">
        <View area={area} />
      </div>
      {showPicker && (
        <DesignPicker options={options} current={current} onPick={pick} label="Preview a components design" />
      )}
    </div>
  );
};

export default ComponentsViews;
