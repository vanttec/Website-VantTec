import { Maximize2, Clock } from 'lucide-react';
import { Badge } from './primitives';
import { FOCUS } from './utils';
import Lightbox from './season/Lightbox';
import './season/season.css';

// Below lg the tall version of a diagram is used, when there is one
const TALL = '(max-width: 1023px)';

/**
 * Technical diagrams come from KiCad, CAD and draw.io. We never restyle them
 * (guide §8) — we frame them all the same way and let them expand.
 * Exception: a diagram the team drew itself in the page palette sets
 * `dark: true` and sits on the page background instead of a white plate.
 */
const DiagramFrame = ({ diagram, expanded, onExpand, onClose }) => {
  if (!diagram) return null;

  const plate = diagram.src ? (
    // Tall version on phones and tablets, so the text stays readable
    <picture>
      {diagram.srcMobile && <source media={TALL} srcSet={diagram.srcMobile} />}
      <img
        src={diagram.src}
        alt={diagram.alt ?? diagram.title}
        className={diagram.srcMobile ? 'w-full h-auto max-w-[380px] lg:max-w-none mx-auto' : 'w-full h-full object-contain'}
      />
    </picture>
  ) : (
    <div className="w-full h-full pending-hatch rounded-sm flex flex-col items-center justify-center gap-2 text-center px-6">
      <span className="font-mono text-[11px] tracking-[.1em] uppercase text-pending inline-flex items-center gap-2">
        <Clock size={12} strokeWidth={1.75} aria-hidden="true" />
        [DIAGRAM PENDING]
      </span>
      {diagram._missing && (
        <span className="text-m-small md:text-small text-text-2">{diagram._missing}</span>
      )}
    </div>
  );

  return (
    <>
      <figure className="bg-surface border border-border rounded-md p-4 flex flex-col gap-4">
        <figcaption className="flex items-center justify-between gap-4 flex-wrap">
          <span className="font-mono text-[11px] tracking-[.1em] uppercase text-muted">
            {diagram.fig ? `${diagram.fig} · ` : ''}
            {diagram.title}
          </span>
          <Badge>{diagram.source}</Badge>
        </figcaption>

        <div className={diagram.src ? `${diagram.dark ? 'bg-bg' : 'bg-white'} rounded-sm p-4 md:p-6 ${diagram.srcMobile ? '' : 'h-[420px]'}` : 'h-[420px]'}>
          {plate}
        </div>

        <div className="flex items-end justify-between gap-4 flex-wrap">
          <p className="text-caption text-text-2 max-w-prose">
            {diagram.caption || 'Caption pending — one sentence on what to look at.'}
          </p>
          <button
            type="button"
            onClick={onExpand}
            disabled={!diagram.src}
            className={`inline-flex items-center gap-2 border border-border-strong text-text rounded-sm min-h-12 px-5 hover:bg-surface-raised transition-colors duration-hover ease-sea disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS}`}
          >
            <Maximize2 size={20} strokeWidth={1.75} aria-hidden="true" />
            Expand
          </button>
        </div>
      </figure>

      {/* Same lightbox as the gallery: portal over the navbar, focus, X and Esc */}
      {expanded && diagram.src && (
        <Lightbox
          items={[
            {
              type: 'photo',
              src: diagram.srcMobile && window.matchMedia(TALL).matches ? diagram.srcMobile : diagram.src,
              alt: diagram.alt ?? diagram.title,
              caption: diagram.caption || diagram.title,
            },
          ]}
          index={0}
          onIndex={() => {}}
          onClose={onClose}
        />
      )}
    </>
  );
};

export default DiagramFrame;
