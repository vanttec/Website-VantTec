import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import VideoModal from "./VideoModal";
import { overview } from "./content";
import poster from "../../assets/perception/intro-video-poster.webp";
import teaserWebm from "../../assets/perception/intro-video-teaser.webm";
import teaserMp4 from "../../assets/perception/intro-video-teaser.mp4";

// The team's video, like the Waymo teaser: a 13s muted clip of the boat that
// plays in a loop while it is on screen, with no player controls over it. The
// clip is cut from the team's 2026 RoboBoat video. The play button opens the
// full video in the YouTube player, in a modal, almost full screen.
const VideoTeaser = () => {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const videoRef = useRef(null);

  // Plays only while on screen and while the modal is closed, like Waymo's
  // lazy autoplay. With reduced motion the clip stays on its first frame.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduce) return undefined;
    if (open) {
      video.pause();
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduce, open]);

  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-md bg-[#01072E] outline outline-1 -outline-offset-1 outline-black/10">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
        >
          <source src={teaserWebm} type="video/webm" />
          <source src={teaserMp4} type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Play the video: ${overview.videoTitle}`}
          aria-haspopup="dialog"
          className="group absolute inset-0 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0165C5]"
        >
          {/* A 70px play button, as on Waymo, in VantTEC Principal blue.
              The triangle sits 2px right of center so it looks centered. */}
          <span className="absolute left-1/2 top-1/2 flex h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0165C5] shadow-[0_4px_16px_rgba(1,7,46,0.35)] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-active:scale-95 [@media(hover:hover)]:group-hover:scale-105">
            <svg viewBox="0 0 24 24" className="ml-[2px] h-6 w-6 fill-white" aria-hidden="true">
              <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
            </svg>
          </span>
        </button>
      </div>
      <figcaption className="mt-2.5 text-center text-lg text-[#01072E] md:text-xl">{overview.caption}</figcaption>
      <VideoModal open={open} onClose={close} videoId={overview.videoId} title={overview.videoTitle} />
    </figure>
  );
};

// The overview under the hero, laid out like the Waymo page: the text in the
// left half of the column, the video in the right half, 200px under the boat
// (Waymo's 128px under the car's box, which ends about 70px under the car)
// and 200px above the next section. It has no entrance: it is always shown.
const Overview = () => (
  <div className="mt-20 grid gap-10 pb-24 md:mt-[200px] md:grid-cols-2 md:gap-0 md:pb-[200px]">
    {/* Waymo sets this text at 30px with 36px lines, and its top 7.5% of
        the half column down, so it sits level with the middle of the video. */}
    <p className="text-2xl leading-[1.2] tracking-[-0.01em] text-[#01072E] md:max-w-[545px] md:pr-10 md:pt-[7.5%] md:text-[30px]">
      {overview.text}
    </p>
    <VideoTeaser />
  </div>
);

export default Overview;
