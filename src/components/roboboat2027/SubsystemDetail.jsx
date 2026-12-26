import { lazy, Suspense, useState } from 'react';
import { MediaSlot, Pending, SpecList, Enter } from './primitives';
import Carousel from './Carousel';
import DiagramFrame from './DiagramFrame';

// three.js only loads for an area that has a model.
const ModelViewer = lazy(() => import('./ModelViewer'));
// The Electronics showcase (v4 design) only loads where an area asks for it.
const ElectronicsShowcase = lazy(() => import('./electronics/ElectronicsShowcase'));

/**
 * One feature row (spec §4.3). Rows alternate: odd rows put the media on the
 * left (7fr) and the text on the right (5fr); even rows flip.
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
    <Enter className="pt-24 grid gap-10 xl:gap-16 items-center xl:grid-cols-[7fr_5fr]">
      {flip ? (
        <>
          <div className="xl:order-2">{media}</div>
          <div className="xl:order-1">{text}</div>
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
 * this layout — only the data changes (spec §4.3).
 */
const SubsystemDetail = ({ area }) => {
  const [expanded, setExpanded] = useState(false);

  // An area can opt into its own showcase layout (Electronics, see
  // content/roboboat2027/electronics.js). Every other area keeps the shared one.
  if (area.showcase) {
    return (
      <div className="pt-12 mt-12 border-t border-border">
        <h2 className="font-display text-m-h2 md:text-h2 text-text">{area.name}</h2>
        <Suspense fallback={<MediaSlot label={`${area.name} · loading`} ratio="aspect-video" />}>
          <ElectronicsShowcase />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="pt-12 mt-12 border-t border-border">
      <h2 className="font-display text-m-h2 md:text-h2 text-text mb-10">{area.name}</h2>

      <div className="grid gap-10 xl:gap-16 items-center xl:grid-cols-[7fr_5fr]">
        {area.model ? (
          <Suspense fallback={<MediaSlot label={area.model.label} ratio="aspect-video" />}>
            <ModelViewer model={area.model} />
          </Suspense>
        ) : (
          <MediaSlot
            label={area.video.label}
            src={area.video.src}
            alt={area.video.alt}
            ratio="aspect-video"
          />
        )}
        {area.summary ? (
          <p className="text-m-body-lg md:text-body-lg text-text-2 max-w-prose">{area.summary}</p>
        ) : (
          <Pending
            kind="DATA"
            missing={`${area.name} summary — 2 sentences on what this subsystem does`}
          />
        )}
      </div>

      {area.features.map((feature, i) => (
        <FeatureRow key={`${area.id}-${i}`} feature={feature} flip={i % 2 === 1} />
      ))}

      <div className="pt-24">
        <DiagramFrame
          diagram={area.diagram}
          expanded={expanded}
          onExpand={() => setExpanded(true)}
          onClose={() => setExpanded(false)}
        />
      </div>
    </div>
  );
};

export default SubsystemDetail;
