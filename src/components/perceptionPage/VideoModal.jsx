import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// Waymo's video modal, read from its CSS: a black screen that grows in from
// 115% and fades in over 0.3s with the Material standard curve, and leaves the
// same way, growing back to 115% as it fades out.
const EASE = [0.4, 0, 0.2, 1];
const HIDDEN = { opacity: 0, scale: 1.15 };

// The YouTube player, almost full screen: 77.8% of the screen width, never
// taller than the screen minus 7.4% of its width, and always 16:9.
const PLAYER =
  "absolute left-1/2 top-1/2 h-[calc(100vh-7.39707vw)] max-h-[43.7674vw] w-[77.8088vw] max-w-[calc(177.778vh-13.1503vw)] -translate-x-1/2 -translate-y-1/2";

const VideoModal = ({ open, onClose, videoId, title }) => {
  const reduce = useReducedMotion();
  const closeRef = useRef(null);
  const playerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    // Focus goes to the close button, and back to the play button on close.
    const opener = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      // Tab moves between the close button and the player, and stays inside.
      if (e.key === "Tab") {
        e.preventDefault();
        (document.activeElement === closeRef.current ? playerRef.current : closeRef.current)?.focus();
      }
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[2000] bg-black"
          initial={reduce ? { opacity: 0 } : HIDDEN}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : HIDDEN}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <iframe
            ref={playerRef}
            className={PLAYER}
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3&fs=1&playsinline=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          {/* Waymo's close button: a 50px black circle with a gray ring, 3.7%
              of the screen width from the top right corner. */}
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the video"
            className="absolute right-[3.69853vw] top-[3.69853vw] z-10 flex h-[50px] w-[50px] items-center justify-center rounded-full border-2 border-[rgba(99,96,96,0.6)] bg-black text-white opacity-80 transition-colors duration-300 [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white [@media(hover:hover)]:hover:bg-white [@media(hover:hover)]:hover:text-black"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default VideoModal;
