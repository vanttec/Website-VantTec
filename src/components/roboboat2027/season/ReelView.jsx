import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { Badge } from '../primitives';
import { FOCUS } from '../utils';
import MediaTile from './MediaTile';
import SeasonChart from './SeasonChart';
import { useLightbox } from './useLightbox';

// Option C · Reel. The month chart on top, a swipeable reel of milestone cards
// below, and the two stay in sync: the card in view lights its bar, and a bar
// brings its card into view. The reel is the guide's mobile MediaGallery
// (snap, 85% width so the next card peeks), used at every width.

const ArrowButton = ({ label, Icon, ...props }) => (
  <button
    type="button"
    aria-label={label}
    className={`w-11 h-11 rounded-sm border border-border-strong text-text flex items-center justify-center hover:bg-surface-raised transition-colors duration-hover ease-sea disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS}`}
    {...props}
  >
    <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
  </button>
);

const ReelView = ({ milestones }) => {
  const { open, lightbox } = useLightbox();
  const reelRef = useRef(null);
  const cardRefs = useRef([]);
  const [current, setCurrent] = useState(0);

  // The first card that is mostly in view is the current one. Desktop shows
  // two or three cards at once, so keep the set and take the leftmost.
  useEffect(() => {
    const visible = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const i = Number(e.target.dataset.index);
          if (e.isIntersecting) visible.add(i);
          else visible.delete(i);
        });
        if (visible.size) setCurrent(Math.min(...visible));
      },
      { root: reelRef.current, threshold: 0.6 },
    );
    cardRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (i) => {
    const bounded = Math.max(0, Math.min(milestones.length - 1, i));
    const card = cardRefs.current[bounded];
    const reel = reelRef.current;
    if (!card || !reel) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Scroll the reel only (scrollIntoView would also move the page).
    reel.scrollTo({ left: card.offsetLeft - reel.offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    setCurrent(bounded);
  };

  const m = milestones[current];

  return (
    <div className="flex flex-col gap-10 md:gap-12">
      <SeasonChart milestones={milestones} current={current} onJump={go} />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-[13px] text-muted" aria-live="polite">
            {m.date} · <span className="text-text">{m.title}</span>
          </p>
          <div className="flex gap-2">
            <ArrowButton label="Previous milestone" Icon={ChevronLeft} onClick={() => go(current - 1)} disabled={current === 0} />
            <ArrowButton label="Next milestone" Icon={ChevronRight} onClick={() => go(current + 1)} disabled={current === milestones.length - 1} />
          </div>
        </div>

        <ol
          ref={reelRef}
          className="relative -mx-5 px-5 md:mx-0 md:px-0 flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain"
          aria-label="2026 milestones"
        >
          {milestones.map((item, i) => {
            const [lead, ...more] = item.media;
            return (
              <li
                key={item.id}
                ref={(el) => { cardRefs.current[i] = el; }}
                data-index={i}
                className="snap-start shrink-0 w-[85%] md:w-[calc(50%-12px)] xl:w-[calc(40%-14px)] bg-surface border border-border rounded-md p-4 md:p-5 flex flex-col gap-4"
              >
                <MediaTile item={lead} onOpen={() => open(item.media, 0)} sizes="(min-width: 1280px) 480px, (min-width: 768px) 45vw, 85vw" />
                <div className="flex flex-col gap-2 flex-1">
                  <p className="font-mono text-[13px] text-muted">{item.date}</p>
                  <h3 className="font-sans text-m-h4 md:text-h4 text-text">{item.title}</h3>
                  <p className="text-m-small md:text-small text-text-2">{item.summary}</p>
                </div>
                {!item.done && (
                  <div>
                    <Badge variant="pending" icon={Clock}>Upcoming</Badge>
                  </div>
                )}
                {more.length > 0 && (
                  <ul className="grid grid-cols-3 min-[360px]:grid-cols-4 gap-2" aria-label={`More from ${item.title}`}>
                    {more.slice(0, 4).map((x, k) => (
                      <li key={x.src} className={k === 3 ? 'hidden min-[360px]:block' : undefined}>
                        <MediaTile item={x} caption={false} onOpen={() => open(item.media, k + 1)} sizes="96px" />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {lightbox}
    </div>
  );
};

export default ReelView;
