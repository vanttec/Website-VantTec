/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { useInView, usePrefersReducedMotion } from "./useTimelineHooks.js";

// strip columns from md up; 4-item strips go 2×2 on md, one row on lg
const MD_COLS = { 1: "md:grid-cols-1", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" };

// fixed 16:9 frame
const Frame = ({ children }) => (
  <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-white/5 ring-1 ring-white/10">
    {children}
  </div>
);

const Photo = ({ src, alt, focus }) => (
  <img
    src={src}
    alt={alt}
    loading="lazy"
    decoding="async"
    className="h-full w-full object-cover"
    style={focus ? { objectPosition: focus } : undefined}
  />
);

// muted loop: src attached near the viewport, plays only while visible and motion is allowed
const LoopVideo = ({ src, poster, alt }) => {
  const reduced = usePrefersReducedMotion();
  const [nearRef, near] = useInView({ once: true, rootMargin: "300px 0px" });
  const [videoRef, visible] = useInView({ threshold: 0.5 });

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !near) return;
    v.muted = true;
    if (visible && !reduced) v.play().catch(() => {});
    else v.pause();
  }, [near, visible, reduced, videoRef]);

  return (
    <div ref={nearRef} className="h-full w-full">
      <video
        ref={videoRef}
        src={near ? src : undefined}
        poster={poster}
        aria-label={alt}
        muted
        loop
        playsInline
        preload="none"
        controls={reduced}
        disablePictureInPicture
        className="h-full w-full object-cover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9cc9c4]"
      />
    </div>
  );
};

const Item = ({ item }) => (
  <Frame>
    {item.kind === "video" ? <LoopVideo {...item} /> : <Photo {...item} />}
  </Frame>
);

const Caption = ({ children, small }) => (
  <figcaption
    className={`mt-2 font-raleway leading-snug text-white/70 ${small ? "text-xs" : "text-xs sm:text-sm"}`}
  >
    {children}
  </figcaption>
);

const TimelineMedia = ({ media }) => {
  if (media.kind === "strip") {
    const items = media.srcs;
    const oddLast = items.length % 2 === 1;
    return (
      <ul aria-label={media.alt} className={`grid grid-cols-2 gap-3 ${MD_COLS[items.length] ?? "md:grid-cols-4"}`}>
        {items.map((item, i) => (
          <li key={item.caption ?? i} className={oddLast && i === items.length - 1 ? "col-span-2 md:col-span-1" : undefined}>
            <figure>
              <Item item={item} />
              {item.caption && <Caption small>{item.caption}</Caption>}
            </figure>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <figure>
      <Item item={media} />
      {media.caption && <Caption>{media.caption}</Caption>}
    </figure>
  );
};

export default TimelineMedia;
