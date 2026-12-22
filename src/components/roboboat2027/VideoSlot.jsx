import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { FOCUS } from './utils';

/** Video with a poster and a glass Play button (guide §10.4). Loads only on click. */
const VideoSlot = ({ video, ratio = 'aspect-video' }) => {
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);

  // The Play button disappears on click, so focus moves to the video.
  useEffect(() => {
    if (playing) ref.current?.focus();
  }, [playing]);

  return (
    <figure className="flex flex-col gap-3">
      <div className={`relative ${ratio} rounded-md overflow-hidden bg-surface-raised`}>
        {playing ? (
          <video
            ref={ref}
            src={video.src}
            poster={video.poster}
            aria-label={video.alt}
            controls
            autoPlay
            muted
            playsInline
            className={`w-full h-full object-cover ${FOCUS}`}
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${video.alt}`}
            className={`group block w-full h-full rounded-md overflow-hidden ${FOCUS}`}
          >
            <img
              src={video.poster}
              alt=""
              className="w-full h-full object-cover transition-transform duration-hover ease-sea group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
              <span className="w-14 h-14 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 text-text flex items-center justify-center">
                <Play size={24} strokeWidth={1.75} />
              </span>
            </span>
          </button>
        )}
      </div>
      {video.caption && <figcaption className="text-caption text-muted">{video.caption}</figcaption>}
    </figure>
  );
};

export default VideoSlot;
