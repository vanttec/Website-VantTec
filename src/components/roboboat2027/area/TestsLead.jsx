import { EvidenceLink, Status, TestDate, TestImage } from './testParts';

/**
 * Option A. The test that taught us the most opens the section, then the next
 * one with a photo, then the rest as short notes. Not in date order.
 */
const TestsLead = ({ tests }) => {
  const lead = tests.find((t) => t.lead);
  const second = tests.find((t) => t !== lead && t.image);
  const rest = tests.filter((t) => t !== lead && t !== second);

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <article className="grid gap-6 xl:gap-10 xl:grid-cols-[8fr_4fr] xl:items-end">
        <TestImage test={lead} />
        <div className="flex flex-col gap-3 md:gap-4">
          <Status test={lead} large />
          <h4 className="font-display text-m-h2 md:text-h2 text-text">{lead.name}</h4>
          <p className="text-m-body-lg md:text-body-lg text-text-2 max-w-prose">{lead.result}</p>
          <TestDate test={lead} />
          <EvidenceLink test={lead} />
        </div>
      </article>

      <div
        className={`border-t border-border pt-8 md:pt-10 grid gap-10 ${second ? 'xl:grid-cols-[8fr_4fr]' : ''}`}
      >
        {second && (
          <article className="grid gap-5 md:gap-8 xl:gap-10 md:grid-cols-2 xl:grid-cols-[5fr_3fr] items-start">
            <TestImage test={second} />
            <div className="flex flex-col gap-3">
              <Status test={second} />
              <h4 className="font-sans text-m-h3 md:text-h3 text-text">{second.name}</h4>
              <p className="text-m-body md:text-body text-text-2">{second.result}</p>
              <TestDate test={second} />
              <EvidenceLink test={second} />
            </div>
          </article>
        )}

        <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-1 xl:content-start">
          {rest.map((test) => {
            const waiting = test.status === 'in-progress';
            return (
              <article
                key={`${test.date}-${test.name}`}
                className={`flex flex-col gap-2 ${waiting ? 'border-t border-dashed border-pending pt-6 md:border-t-0 md:pt-0 xl:border-t xl:pt-6' : ''}`}
              >
                <Status test={test} />
                <h4 className={`font-sans text-m-h4 md:text-h4 ${waiting ? 'text-text-2' : 'text-text'}`}>{test.name}</h4>
                <p className={`text-m-small md:text-small ${waiting ? 'text-muted' : 'text-text-2'}`}>{test.result}</p>
                <TestDate test={test} />
                <EvidenceLink test={test} />
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TestsLead;
