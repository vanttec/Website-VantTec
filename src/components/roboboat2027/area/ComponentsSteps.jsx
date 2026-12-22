import { DocLink, StatPair, Tag } from './componentParts';
import { splitArea } from './splitArea';

// Desktop: each part starts lower than the one before, down to the full-width
// row of options. Phones: a plain list, each part under its own line.
const STEP = ['', 'xl:mt-18', 'xl:mt-36'];

/** Option B. The order of the parts is a staircase, no arrows needed. */
const ComponentsSteps = ({ area }) => {
  const { chain, options, statsOf, baseStats } = splitArea(area);

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      <ol className="grid gap-8 xl:gap-0 xl:grid-cols-[3fr_5fr_4fr] items-start">
        {chain.map((item, i) => (
          <li
            key={item.title}
            className={`border-t border-border-strong pt-6 xl:pr-8 flex flex-col gap-3 ${STEP[i % STEP.length]}`}
          >
            <h4 className="font-sans text-m-h3 md:text-h3 text-text">{item.title}</h4>
            <p className="text-m-body md:text-body text-text-2 max-w-prose">{item.body}</p>
            <p className="text-m-small md:text-small text-muted">
              {item.tag}. {item.when}
            </p>
            <StatPair stats={statsOf(item)} className="pt-4" />
            <DocLink item={item} className="self-start" />
          </li>
        ))}
      </ol>

      <div className="border-t border-border-strong pt-6 flex flex-col gap-4 md:gap-6">
        <p className="font-sans text-m-h3 md:text-h3 text-text">{area.slotTitle}</p>
        <ul className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
          {options.map((item) => (
            <li
              key={item.title}
              className={`py-6 md:px-5 xl:px-8 flex flex-col gap-3 ${
                item.pending ? 'pending-hatch px-5' : 'md:first:pl-0'
              }`}
            >
              <Tag item={item} />
              <h4 className="font-sans text-m-h4 md:text-h4 text-text">{item.title}</h4>
              <p className="text-m-small md:text-small text-text-2">{item.body}</p>
              <p className="text-m-small md:text-small text-muted">{item.when}</p>
              <DocLink item={item} className="mt-auto self-start" />
            </li>
          ))}
        </ul>
      </div>

      <StatPair stats={baseStats} className="bg-surface rounded-md p-5 md:p-8" />
    </div>
  );
};

export default ComponentsSteps;
