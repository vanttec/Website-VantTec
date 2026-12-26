import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { FOCUS } from '../utils';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Muted looping clip that plays while it is on screen and pauses when it
 * scrolls away. The poster shows until the first frame is ready.
 */
const AutoVideo = ({ item, className }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    el.muted = true; // React does not always reflect `muted` to the attribute; autoplay needs it
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={item.src}
      poster={item.poster}
      aria-label={item.alt}
      muted
      loop
      playsInline
      preload="none"
      className={className}
    />
  );
};

/**
 * A photo or clip that opens in the Lightbox (guide §10.4). Hover pattern:
 * the image scales 1.03 inside its frame. Clips play on their own, muted and
 * looping, while they are in view; with reduced motion they keep the poster
 * and a Play button instead. Click opens the Lightbox either way.
 */
const MediaTile = ({ item, onOpen, ratio = 'aspect-[4/3]', caption = true, className = '', sizes }) => {
  const isVideo = item.type === 'video';
  const [still] = useState(reducedMotion);
  const media = 'w-full h-full object-cover transition-transform duration-hover ease-sea group-hover:scale-[1.03]';

  return (
    <figure className={`flex flex-col gap-2 ${className}`}>
      <button
        type="button"
        onClick={onOpen}
        className={`group relative block w-full ${ratio} rounded-md overflow-hidden bg-surface-raised ${FOCUS}`}
      >
        {isVideo && !still ? (
          <AutoVideo item={item} className={media} />
        ) : (
          <img
            src={isVideo ? item.poster : item.src}
            alt={item.alt}
            sizes={sizes}
            loading="lazy"
            decoding="async"
            className={media}
          />
        )}
        {isVideo && still && (
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            {/* 56px on full tiles; smaller on thumbnails, which have no caption */}
            <span className={`${caption ? 'w-14 h-14' : 'w-8 h-8'} rounded-full bg-glass backdrop-blur-[16px] border border-white/20 text-text flex items-center justify-center`}>
              <Play size={caption ? 24 : 16} strokeWidth={1.75} />
            </span>
          </span>
        )}
        <span className="sr-only">{isVideo ? 'Expand clip: ' : 'Open photo: '}{item.caption}</span>
      </button>
      {caption && <figcaption className="text-caption text-muted">{item.caption}</figcaption>}
    </figure>
  );
};

export default MediaTile;
