import { useRef } from 'react';
import { FOCUS, useAutoplayInView } from './utils';

/**
 * Video with a poster (guide §10.4). Plays by itself, muted and looping, while
 * it is on screen and pauses when it scrolls away. Controls stay available; a
 * clip the visitor pauses stays paused. With reduced motion it waits on the
 * poster until they press play.
 */
const VideoSlot = ({ video, ratio = 'aspect-video' }) => {
  const ref = useRef(null);
  useAutoplayInView(ref);

  return (
    <figure className="flex flex-col gap-3">
      <div className={`relative ${ratio} rounded-md overflow-hidden bg-surface-raised`}>
        <video
          ref={ref}
          src={video.src}
          poster={video.poster}
          aria-label={video.alt}
          controls
          muted
          loop
          playsInline
          preload="none"
          className={`w-full h-full object-cover ${FOCUS}`}
        />
      </div>
      {video.caption && <figcaption className="text-caption text-muted">{video.caption}</figcaption>}
    </figure>
  );
};

export default VideoSlot;
