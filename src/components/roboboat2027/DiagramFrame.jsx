import { useEffect } from 'react';
import { Maximize2, X, Clock } from 'lucide-react';
import { Badge } from './primitives';
import { FOCUS } from './utils';

/**
 * Technical diagrams come from KiCad, CAD and draw.io. We never restyle them
 * (guide §8) — we frame them all the same way and let them expand.
 */
const DiagramFrame = ({ diagram, expanded, onExpand, onClose }) => {
  // Esc closes the lightbox.
  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded, onClose]);

  if (!diagram) return null;

  const plate = diagram.src ? (
    <img src={diagram.src} alt={diagram.title} className="w-full h-full object-contain" />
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

        <div className={diagram.src ? 'bg-white rounded-sm p-6 h-[420px]' : 'h-[420px]'}>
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

      {expanded && diagram.src && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={diagram.title}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[rgb(6_18_40/.80)] flex items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative bg-white rounded-lg shadow-float max-w-[90vw] max-h-[90vh] overflow-auto p-6"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close diagram"
              className={`absolute top-3 right-3 w-11 h-11 rounded-full bg-surface text-text flex items-center justify-center ${FOCUS}`}
            >
              <X size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <img src={diagram.src} alt={diagram.title} className="max-w-full" />
          </div>
        </div>
      )}
    </>
  );
};

export default DiagramFrame;
