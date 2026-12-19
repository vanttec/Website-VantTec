import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaSlot } from './primitives';
import { FOCUS, useIndex } from './utils';

/** Image carousel with an "n / total" counter (spec §4.3). */
const Carousel = ({ images = [], ratio = 'aspect-[16/10]', missing }) => {
  const { index, go } = useIndex(images.length);
  const current = images[index];

  const Button = ({ dir, label, Icon }) => (
    <button
      type="button"
      aria-label={label}
      onClick={() => go(dir)}
      disabled={images.length < 2}
      className={`w-11 h-11 rounded-full border border-border-strong text-text flex items-center justify-center hover:bg-surface-raised transition-colors duration-hover ease-sea disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS}`}
    >
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      <MediaSlot
        label={current?.label ?? 'Image / carousel'}
        src={current?.src}
        alt={current?.alt}
        ratio={ratio}
        pending={!current?.src && Boolean(missing)}
        missing={missing}
      />
      <div className="flex items-center gap-3">
        <span className="font-mono text-[13px] text-muted tabular-nums">
          {images.length ? index + 1 : 0} / {images.length}
        </span>
        <Button dir={-1} label="Previous image" Icon={ChevronLeft} />
        <Button dir={1} label="Next image" Icon={ChevronRight} />
      </div>
    </div>
  );
};

export default Carousel;
