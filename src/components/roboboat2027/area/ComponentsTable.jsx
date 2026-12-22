import ComponentCard, { ComponentHead } from '../ComponentCard';
import { StatBlock } from '../primitives';

/** Option C, and the fallback for areas without interchangeable parts. */
const ComponentsTable = ({ area }) => (
  <div className="flex flex-col gap-6 md:gap-8">
    {area.stats?.length > 0 && (
      <div className="grid grid-cols-2 xl:grid-cols-4 border-y border-border">
        {area.stats.map((s) => (
          <div
            key={s.label}
            className="py-6 pr-4 xl:px-8 border-border xl:border-l xl:first:border-l-0 xl:first:pl-0 [&:nth-child(n+3)]:border-t xl:[&:nth-child(n+3)]:border-t-0"
          >
            <StatBlock {...s} />
          </div>
        ))}
      </div>
    )}
    <ul className="flex flex-col">
      <ComponentHead />
      {area.components.map((item) => (
        <ComponentCard key={item.title} item={item} />
      ))}
    </ul>
  </div>
);

export default ComponentsTable;
