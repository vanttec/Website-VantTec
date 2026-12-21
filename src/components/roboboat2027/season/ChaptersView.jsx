import { useEffect, useRef, useState } from 'react';
import { Clock, Maximize2 } from 'lucide-react';
import { Badge, StatBlock } from '../primitives';
import { FOCUS } from '../utils';
import MediaTile from './MediaTile';
import { useLightbox } from './useLightbox';

// Option A · Chapters. The season as four chapters, each led by its photos:
// a sticky chapter index on desktop (it follows your scroll), a compact
// "where am I" bar on mobile, and the guide's MediaGallery in every chapter.

const scrollToId = (id) => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
};

/** Guide §10.4: first item 8 of 12 and the rest 4 of 12; a swipe row on mobile. */
const Gallery = ({ items, onOpen }) => (
  <>
    <div className="hidden md:grid grid-cols-12 gap-6">
      {items.slice(0, 3).map((item, i) => (
        <MediaTile
          key={item.src}
          item={item}
          onOpen={() => onOpen(i)}
          className={i === 0 ? 'col-span-8 row-span-2' : 'col-span-4'}
          sizes={i === 0 ? '(min-width: 1280px) 600px, 60vw' : '(min-width: 1280px) 290px, 30vw'}
        />
      ))}
    </div>
    <div className="md:hidden -mx-5 px-5 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain">
      {items.map((item, i) => (
        <MediaTile key={item.src} item={item} onOpen={() => onOpen(i)} className="snap-start shrink-0 w-[85%]" sizes="85vw" />
      ))}
    </div>
  </>
);

const mediaLabel = (media) => {
  const clips = media.filter((x) => x.type === 'video').length;
  const photos = media.length - clips;
  const n = (k, word) => `${k} ${word}${k === 1 ? '' : 's'}`;
  return [photos && n(photos, 'photo'), clips && n(clips, 'clip')].filter(Boolean).join(' and ');
};

const MilestoneRow = ({ m, onPhotos }) => (
  <li className="grid gap-2 md:grid-cols-[176px_minmax(0,1fr)_auto] md:gap-6 py-6 border-t border-border">
    <p className="font-mono text-[13px] text-muted pt-1">{m.date}</p>
    <div className="flex flex-col gap-2 min-w-0">
      <h3 className="font-sans text-m-h4 md:text-h4 text-text">{m.title}</h3>
      <p className="text-m-small md:text-small text-text-2 max-w-prose">{m.summary}</p>
      {!m.done && (
        <div className="pt-1">
          <Badge variant="pending" icon={Clock}>Upcoming</Badge>
        </div>
      )}
    </div>
    <button
      type="button"
      onClick={onPhotos}
      className={`self-start min-h-11 inline-flex items-center gap-2 text-data font-bold hover:underline ${FOCUS}`}
    >
      <Maximize2 size={20} strokeWidth={1.75} aria-hidden="true" />
      {mediaLabel(m.media)}
      <span className="sr-only">from {m.title}</span>
    </button>
  </li>
);

const ChaptersView = ({ milestones, chapters }) => {
  const { open, lightbox } = useLightbox();
  const [active, setActive] = useState(chapters[0].id);
  const sectionRefs = useRef({});

  // The chapter crossing the middle of the screen is the current one.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.dataset.chapter)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    Object.values(sectionRefs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const current = chapters.find((c) => c.id === active);
  const fieldTests = milestones.filter((m) => ['dam', 'presa2'].includes(m.id)).length;

  return (
    <div className="flex flex-col gap-12 md:gap-18">
      {/* The season in numbers (guide rule 3: numbers go in a StatBlock) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-6">
        <StatBlock value={String(milestones.length)} label="Milestones" />
        <StatBlock value="12" unit="months" label="From one RoboBoat to the next" />
        <StatBlock value={String(fieldTests)} label="Field tests at the dam" />
        <StatBlock value="4" label="Team checkpoints (Mini Sprints)" />
      </div>

      {/* Mobile: where am I */}
      <div className="xl:hidden sticky top-28 z-10 -mx-1">
        <p className="inline-flex items-center gap-3 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 px-4 min-h-11 font-mono text-[13px] text-text">
          <span className="text-muted">Chapter {current.number} of {chapters.length}</span>
          {current.title}
        </p>
      </div>

      <div className="grid gap-12 xl:grid-cols-[minmax(0,3fr)_minmax(0,9fr)] xl:gap-6">
        {/* Desktop: chapter index, sticky, follows the scroll */}
        <nav aria-label="Chapters" className="hidden xl:block">
          <ol className="sticky top-32 flex flex-col gap-1">
            {chapters.map((c) => {
              const on = c.id === active;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    aria-current={on ? 'true' : undefined}
                    onClick={() => scrollToId(`chapter-${c.id}`)}
                    className={`w-full text-left rounded-sm px-4 py-3 flex flex-col gap-1 transition-colors duration-hover ease-sea ${FOCUS} ${
                      on ? 'bg-accent text-accent-ink' : 'text-text-2 hover:bg-surface-raised'
                    }`}
                  >
                    <span className="font-mono text-[12px]">{String(c.number).padStart(2, '0')} · {c.range}</span>
                    <span className="font-sans text-h4">{c.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-col gap-24 md:gap-32 min-w-0">
          {chapters.map((c) => {
            const list = milestones.filter((m) => m.chapter === c.id);
            // Lead with each milestone's first piece, then the rest.
            const media = [...list.map((m) => m.media[0]), ...list.flatMap((m) => m.media.slice(1))];
            return (
              <section
                key={c.id}
                id={`chapter-${c.id}`}
                data-chapter={c.id}
                ref={(el) => { sectionRefs.current[c.id] = el; }}
                className="scroll-mt-32 flex flex-col gap-8 md:gap-12"
                aria-labelledby={`chapter-${c.id}-title`}
              >
                <header className="flex flex-col gap-3 max-w-prose">
                  <p className="font-mono text-[12px] uppercase tracking-[.14em] text-muted">
                    Chapter {c.number} · {c.range}
                  </p>
                  <h2 id={`chapter-${c.id}-title`} className="font-display text-m-h2 md:text-h2 text-text">
                    {c.title}
                  </h2>
                  <p className="text-m-body-lg md:text-body-lg text-text-2">{c.intro}</p>
                </header>
                <Gallery items={media} onOpen={(i) => open(media, i)} />
                <ol className="flex flex-col border-b border-border">
                  {list.map((m) => (
                    <MilestoneRow key={m.id} m={m} onPhotos={() => open(m.media, 0)} />
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      </div>
      {lightbox}
    </div>
  );
};

export default ChaptersView;
