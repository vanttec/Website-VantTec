import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { MediaSlot, Pending, SpecList, Enter } from './primitives';
import { FOCUS } from './utils';
import Carousel from './Carousel';
import DiagramFrame from './DiagramFrame';
import MediaGallery from './MediaGallery';
import SimulationPair from './SimulationPair';
import VideoSlot from './VideoSlot';
import ComponentsViews from './area/ComponentsViews';
import TestsViews from './area/TestsViews';

/** Title + content for the blocks below the diagram. */
const Block = ({ title, children }) => (
  <Enter className="pt-18 md:pt-24 flex flex-col gap-8 md:gap-12">
    {title && <h3 className="font-display text-m-h2 md:text-h2 text-text">{title}</h3>}
    {children}
  </Enter>
);

/**
 * One feature row (spec §4.3). Rows alternate: odd rows put the media on the
 * left (7fr) and the text on the right (5fr); even rows flip. Tablets get two
 * equal columns; phones stack, media first.
 */
const FeatureRow = ({ feature, flip }) => {
  const media = (
    <Carousel images={feature.images} missing={feature._missing} />
  );
  const text = (
    <div className="flex flex-col gap-6">
      {feature.title ? (
        <h3 className="font-sans text-m-h3 md:text-h3 text-text">{feature.title}</h3>
      ) : (
        <Pending kind="DATA" missing={feature._missing} minH="min-h-[56px]" />
      )}
      {feature.body && <p className="text-m-body md:text-body text-text-2 max-w-prose">{feature.body}</p>}
      <SpecList items={feature.specs} emptyMissing="Key specs — 2 to 4 rows" />
    </div>
  );

  return (
    <Enter className="pt-14 md:pt-24 grid gap-6 md:gap-8 xl:gap-16 items-center md:grid-cols-2 xl:grid-cols-[7fr_5fr]">
      {flip ? (
        <>
          <div className="md:order-2">{media}</div>
          <div className="md:order-1">{text}</div>
        </>
      ) : (
        <>
          {media}
          {text}
        </>
      )}
    </Enter>
  );
};

/**
 * The detail that swaps in below the area selector. All four areas use exactly
 * this layout — only the data changes (spec §4.3). Order follows the five
 * pieces of the team workflow: overview, diagram, components, tests, gallery.
 * Blocks after the diagram only render once their data exists.
 */
const SubsystemDetail = ({ area, tests = [] }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="pt-12 mt-12 border-t border-border">
      <h2 className="font-display text-m-h2 md:text-h2 text-text mb-6 md:mb-10">{area.name}</h2>

      {/* Overview: text on the left (5fr), clip on the right (7fr). The first
          feature row below puts its photo on the left (7fr), so the images
          zigzag instead of stacking on one side. On phones the clip stays first. */}
      <div className="grid gap-6 md:gap-8 xl:gap-16 items-center md:grid-cols-2 xl:grid-cols-[5fr_7fr]">
        <div className="md:order-2">
          {area.video.poster ? (
            <VideoSlot video={area.video} />
          ) : (
            <MediaSlot
              label={area.video.label}
              src={area.video.src}
              alt={area.video.alt}
              ratio="aspect-video"
            />
          )}
        </div>
        <div className="md:order-1">
          {area.summary ? (
            <p className="text-m-body-lg md:text-body-lg text-text-2 max-w-prose">{area.summary}</p>
          ) : (
            <Pending
              kind="DATA"
              missing={`${area.name} summary — 2 sentences on what this subsystem does`}
            />
          )}
        </div>
      </div>

      {area.features.map((feature, i) => (
        <FeatureRow key={`${area.id}-${i}`} feature={feature} flip={i % 2 === 1} />
      ))}

      <div className="pt-14 md:pt-24">
        <DiagramFrame
          diagram={area.diagram}
          expanded={expanded}
          onExpand={() => setExpanded(true)}
          onClose={() => setExpanded(false)}
        />
      </div>

      {area.components?.length > 0 && (
        <Block title="Components and specs">
          <ComponentsViews area={area} />
        </Block>
      )}

      {area.simulation && (
        <Block>
          <SimulationPair simulation={area.simulation} />
        </Block>
      )}

      {tests.length > 0 && (
        <Block title="Tests and results">
          <TestsViews tests={tests} />
        </Block>
      )}

      {area.gallery?.length > 0 && (
        <Block title="Gallery">
          <MediaGallery items={area.gallery} />
        </Block>
      )}

      {area.docs && (
        <Block>
          <a
            href={area.docs.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`self-start border border-border-strong text-text font-bold rounded-sm min-h-12 px-5 inline-flex items-center gap-2.5 hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS}`}
          >
            {area.docs.label}
            <ExternalLink size={20} strokeWidth={1.75} aria-hidden="true" />
          </a>
        </Block>
      )}
    </div>
  );
};

export default SubsystemDetail;
