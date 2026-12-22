import MediaTile from './season/MediaTile';
import { useLightbox } from './season/useLightbox';
import './season/season.css';

/**
 * Gallery (guide §10.4). Phones: swipe row, one item at 85% so the next one
 * peeks. Desktop: the first item takes 8 of 12 columns, two rows tall.
 */
const MediaGallery = ({ items }) => {
  const { open, lightbox } = useLightbox();

  return (
    <>
      {/* Mobile */}
      <div className="md:hidden -mx-5 px-5 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-5 no-scrollbar">
        {items.map((item, i) => (
          <MediaTile
            key={item.src}
            item={item}
            onOpen={() => open(items, i)}
            className="w-[85%] shrink-0 snap-start"
          />
        ))}
      </div>

      {/* Tablet and desktop */}
      <div className="hidden md:grid grid-cols-3 gap-6">
        {items.map((item, i) => (
          <MediaTile
            key={item.src}
            item={item}
            onOpen={() => open(items, i)}
            className={i === 0 ? 'col-span-2 row-span-2' : ''}
          />
        ))}
      </div>
      {lightbox}
    </>
  );
};

export default MediaGallery;
