import { Play } from 'lucide-react';
import { FOCUS } from '../utils';

/**
 * A photo or clip that opens in the Lightbox (guide §10.4). Hover pattern:
 * the image scales 1.03 inside its frame. Clips show their poster and a 56px
 * glass Play button; they only play once opened.
 */
const MediaTile = ({ item, onOpen, ratio = 'aspect-[4/3]', caption = true, className = '', sizes }) => (
  <figure className={`flex flex-col gap-2 ${className}`}>
    <button
      type="button"
      onClick={onOpen}
      className={`group relative block w-full ${ratio} rounded-md overflow-hidden bg-surface-raised ${FOCUS}`}
    >
      <img
        src={item.type === 'video' ? item.poster : item.src}
        alt={item.alt}
        sizes={sizes}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover transition-transform duration-hover ease-sea group-hover:scale-[1.03]"
      />
      {item.type === 'video' && (
        <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
          {/* 56px on full tiles; smaller on thumbnails, which have no caption */}
          <span className={`${caption ? 'w-14 h-14' : 'w-8 h-8'} rounded-full bg-glass backdrop-blur-[16px] border border-white/20 text-text flex items-center justify-center`}>
            <Play size={caption ? 24 : 16} strokeWidth={1.75} />
          </span>
        </span>
      )}
      <span className="sr-only">{item.type === 'video' ? 'Play clip: ' : 'Open photo: '}{item.caption}</span>
    </button>
    {caption && <figcaption className="text-caption text-muted">{item.caption}</figcaption>}
  </figure>
);

export default MediaTile;
