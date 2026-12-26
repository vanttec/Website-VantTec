import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FOCUS } from '../utils';

/**
 * Expand pattern (guide §6, §10.4): full-screen view of one photo or clip with
 * its caption, arrows to move, X and Esc to close. Focus moves in on open and
 * back to the tile on close. Clips play muted with controls, never with sound
 * on their own.
 *
 * Rendered with a portal straight into <body>. Inside the page it would be
 * trapped in its section's stacking context (sections use transforms for the
 * enter animation), and the fixed navbar would paint over the close button.
 * The wrapper repeats the `rb27` class because the colour tokens live there.
 *
 * Layout: the controls are positioned against the screen, not the photo, so
 * the arrows and the X never move when the next photo has another size.
 */
const GLASS = 'bg-glass backdrop-blur-[16px] border border-white/20 text-text hover:bg-surface-raised transition-colors duration-hover ease-sea';

const Lightbox = ({ items, index, onIndex, onClose }) => {
  const closeRef = useRef(null);
  const item = items[index];
  const many = items.length > 1;
  const go = (dir) => onIndex((index + dir + items.length) % items.length);

  useEffect(() => {
    const opener = document.activeElement;
    closeRef.current?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (many && e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      if (many && e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, many, onClose, onIndex]);

  return createPortal(
    <div className="rb27">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.caption}
        className="rb27-backdrop fixed inset-0 z-[1000]"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        {/* Photo area: fixed band between the top bar and the counter */}
        <div
          className="absolute inset-x-0 top-20 bottom-20 md:top-24 md:bottom-24 px-4 md:px-24 flex items-center justify-center"
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <figure key={item.src} className="rb27-expand flex flex-col items-center gap-3 max-w-content max-h-full">
            {item.type === 'video' ? (
              <video
                src={item.src}
                poster={item.poster}
                controls
                muted
                loop
                playsInline
                autoPlay
                aria-label={item.alt}
                className="max-h-[calc(100dvh-14rem)] md:max-h-[calc(100dvh-16rem)] w-auto max-w-full rounded-lg shadow-float bg-surface"
              />
            ) : (
              <img
                src={item.src}
                alt={item.alt}
                className="max-h-[calc(100dvh-14rem)] md:max-h-[calc(100dvh-16rem)] w-auto max-w-full object-contain rounded-lg shadow-float"
              />
            )}
            <figcaption className="text-caption text-text-2 text-center max-w-prose">{item.caption}</figcaption>
          </figure>
        </div>

        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={`absolute top-5 right-5 md:top-8 md:right-8 w-12 h-12 rounded-full flex items-center justify-center ${GLASS} ${FOCUS}`}
        >
          <X size={24} strokeWidth={1.75} aria-hidden="true" />
        </button>

        {many && (
          <>
            {/* Desktop: arrows at the middle of the screen, always the same place */}
            <button
              type="button"
              aria-label="Previous"
              onClick={() => go(-1)}
              className={`hidden md:flex absolute left-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full items-center justify-center ${GLASS} ${FOCUS}`}
            >
              <ChevronLeft size={24} strokeWidth={1.75} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => go(1)}
              className={`hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full items-center justify-center ${GLASS} ${FOCUS}`}
            >
              <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" />
            </button>

            {/* Counter, fixed to the bottom. On mobile the arrows live here, under your thumb. */}
            <div className="absolute inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] md:bottom-8 flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous"
                onClick={() => go(-1)}
                className={`md:hidden w-12 h-12 rounded-full flex items-center justify-center ${GLASS} ${FOCUS}`}
              >
                <ChevronLeft size={24} strokeWidth={1.75} aria-hidden="true" />
              </button>
              <span className="font-mono text-[13px] text-muted tabular-nums min-w-[4.5rem] text-center" aria-live="polite">
                {index + 1} of {items.length}
              </span>
              <button
                type="button"
                aria-label="Next"
                onClick={() => go(1)}
                className={`md:hidden w-12 h-12 rounded-full flex items-center justify-center ${GLASS} ${FOCUS}`}
              >
                <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default Lightbox;
