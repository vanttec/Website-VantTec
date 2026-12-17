/* eslint-disable react/prop-types */
import TimelineMedia from "./TimelineMedia.jsx";
import { AREA_LABELS } from "./timeline2026Data.js";
import { scrollToAnchor, useInView, usePrefersReducedMotion } from "./useTimelineHooks.js";

const LINK_CLASS =
  "rounded-sm font-semibold text-[#9cc9c4] underline decoration-2 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9cc9c4]";

// body text, with the optional in-page link spliced in
const Body = ({ entry, reduced }) => {
  if (!entry.link) return entry.body;
  const { text, target } = entry.link;
  const [before, after] = entry.body.split(text);
  return (
    <>
      {before}
      <a
        href={`#${target}`}
        className={LINK_CLASS}
        onClick={(e) => {
          e.preventDefault();
          scrollToAnchor(target, reduced);
        }}
      >
        {text}
      </a>
      {after}
    </>
  );
};

const TimelineEntry = ({ entry, index }) => {
  const reduced = usePrefersReducedMotion();
  const [ref, shown] = useInView({ once: true, threshold: 0.15 });
  const mediaLeft = index % 2 === 1;

  return (
    <li
      id={entry.id}
      tabIndex={-1}
      aria-labelledby={`${entry.id}-title`}
      className={`relative scroll-mt-28 pl-10 focus:outline-none md:pl-0 ${entry.next ? "pb-28 md:pb-32" : "pb-14 md:pb-20"}`}
    >
      {/* last stop: dashed rail past the dot */}
      {entry.next && (
        <span aria-hidden="true" className="absolute bottom-0 left-4 top-4 w-2 -translate-x-1/2 bg-black md:left-1/2">
          <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-[#64827d] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
        </span>
      )}
      {/* dot */}
      <span
        aria-hidden="true"
        className={`absolute left-4 top-1 h-4 w-4 -translate-x-1/2 rounded-full ring-4 ring-black md:left-1/2 ${entry.next ? "border-2 border-[#9cc9c4] bg-black" : "bg-[#9cc9c4]"}`}
      />

      <div
        ref={ref}
        className={`flex flex-col gap-5 transition duration-700 ease-out motion-reduce:transition-none md:grid md:grid-cols-2 md:items-start md:gap-x-16 lg:gap-x-24 ${
          shown ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100"
        }`}
      >
        <div className="text-center md:text-left">
          <p className="font-raleway text-xs font-semibold uppercase tracking-[0.2em] text-[#9cc9c4] sm:text-sm">
            {entry.dateLabel}
          </p>
          <h4 id={`${entry.id}-title`} className="mt-2 font-quicksand text-xl font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
            {entry.title}
          </h4>
          <p className="mt-3 font-raleway text-sm leading-relaxed text-white/85 sm:text-base">
            <Body entry={entry} reduced={reduced} />
          </p>
          <ul aria-label="Areas" className="mt-4 flex flex-wrap justify-center gap-2 md:justify-start">
            {entry.areas.map((a) => (
              <li key={a} className="rounded-full border border-white/20 px-2.5 py-0.5 font-raleway text-xs text-white/75">
                {AREA_LABELS[a]}
              </li>
            ))}
          </ul>
        </div>

        <div className={mediaLeft ? "order-first" : "order-first md:order-none"}>
          <TimelineMedia media={entry.media} />
        </div>
      </div>
    </li>
  );
};

export default TimelineEntry;
