import { DocLink, StatPair, Tag } from './componentParts';
import { splitArea } from './splitArea';

/**
 * Option A. Left: the parts that always run, in order. Right: one panel, one
 * slot, with the parts that can fill it. Below the line: what they all rely on.
 */
const ComponentsSlot = ({ area }) => {
  const { chain, options, statsOf, baseStats } = splitArea(area);
  const ready = options.filter((o) => !o.pending);
  const pending = options.filter((o) => o.pending);

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      <div className="grid gap-10 xl:gap-18 xl:grid-cols-[5fr_7fr]">
        <ol className="flex flex-col justify-between gap-10">
          {chain.map((item) => (
            <li key={item.title} className="flex flex-col gap-3">
              <h4 className="font-sans text-m-h3 md:text-h3 text-text">{item.title}</h4>
              <p className="text-m-body md:text-body text-text-2 max-w-prose">{item.body}</p>
              <StatPair stats={statsOf(item)} className="py-3" />
              <div className="flex flex-wrap items-center justify-between gap-x-6">
                <p className="text-m-small md:text-small text-muted">
                  {item.tag}. {item.when}
                </p>
                <DocLink item={item} />
              </div>
            </li>
          ))}
        </ol>

        <div className="bg-surface border border-border rounded-md overflow-hidden flex flex-col">
          <p className="font-sans text-m-h3 md:text-h3 text-text p-5 md:px-10 md:py-8 border-b border-border">
            {area.slotTitle}
          </p>
          <ul className="grow grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
            {ready.map((item) => (
              <li key={item.title} className="p-5 md:p-6 md:first:pl-10 md:pt-8 flex flex-col gap-3 md:gap-4">
                <Tag item={item} />
                <h4 className="font-sans text-m-h3 md:text-h3 text-text">{item.title}</h4>
                <p className="text-m-body md:text-body text-text-2">{item.body}</p>
                <div className="mt-auto flex flex-col">
                  <p className="text-m-small md:text-small text-muted">{item.when}</p>
                  <DocLink item={item} className="self-start" />
                </div>
              </li>
            ))}
          </ul>
          {pending.map((item) => (
            <div
              key={item.title}
              className="bg-bg border-t border-dashed border-pending p-5 md:px-10 md:py-6 grid gap-3 md:gap-8 md:grid-cols-[4fr_6fr]"
            >
              <div className="flex flex-col gap-2">
                <Tag item={item} />
                <h4 className="font-sans text-m-h4 md:text-h4 text-text">{item.title}</h4>
              </div>
              <div>
                <p className="text-m-small md:text-small text-text-2">{item.body}</p>
                <div className="flex flex-wrap items-center justify-between gap-x-6">
                  <p className="text-m-small md:text-small text-muted">{item.when}</p>
                  <DocLink item={item} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <StatPair stats={baseStats} className="border-t border-border-strong pt-8 xl:gap-18 xl:grid-cols-[5fr_7fr]" />
    </div>
  );
};

export default ComponentsSlot;
