import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaSlot, Pending } from './primitives';
import { HOVER, FOCUS, useScroller } from './utils';

const MemberCard = ({ member }) => (
  <a
    href={member.linkedin}
    target="_blank"
    rel="noopener noreferrer"
    className={`shrink-0 w-[196px] snap-start bg-surface border border-border rounded-md p-4 flex flex-col gap-3 ${HOVER} ${FOCUS}`}
  >
    <MediaSlot
      label={member.photo.label}
      src={member.photo.src}
      alt={member.photo.alt}
      ratio="aspect-square"
      rounded="rounded-sm"
    />
    <span className="font-sans text-m-h4 md:text-h4 font-extrabold text-text">{member.name}</span>
    <span className="font-mono text-[11px] tracking-[.1em] uppercase text-muted">{member.area}</span>
  </a>
);

/**
 * Horizontal team strip (spec §3.5). Scrolls with the buttons, touch,
 * trackpad and the keyboard; the scrollbar is hidden but never disabled.
 */
const MemberStrip = ({ members, teamPhoto }) => {
  const { ref, scrollBy } = useScroller();

  return (
    <div data-route="team" className="flex flex-col gap-10">
      <div className="flex items-center justify-between gap-6">
        <h2 className="font-display text-m-h2 md:text-h2 text-text">
          {members.length ? `${members.length} members` : 'Team'}
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            aria-label="Scroll team left"
            onClick={() => scrollBy(-1)}
            className={`w-12 h-12 rounded-full border border-border-strong text-text flex items-center justify-center hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS}`}
          >
            <ChevronLeft size={24} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Scroll team right"
            onClick={() => scrollBy(1)}
            className={`w-12 h-12 rounded-full border border-border-strong text-text flex items-center justify-center hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS}`}
          >
            <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* The slip at the top centre is where the route ends */}
      <div data-route="dock" className="route-slip">
        <MediaSlot
          label={teamPhoto.label}
          src={teamPhoto.src}
          alt={teamPhoto.alt}
          ratio="aspect-[4/3] md:aspect-[16/6]"
        />
      </div>

      {members.length ? (
        <div
          ref={ref}
          tabIndex={0}
          aria-label="Team members"
          className={`flex gap-4 overflow-x-auto snap-x no-scrollbar pb-1 ${FOCUS}`}
        >
          {members.map((m) => (
            <MemberCard key={m.name} member={m} />
          ))}
        </div>
      ) : (
        <Pending
          kind="DATA"
          missing="Team roster — name, area, 1:1 photo and LinkedIn URL per member"
        />
      )}
    </div>
  );
};

export default MemberStrip;
