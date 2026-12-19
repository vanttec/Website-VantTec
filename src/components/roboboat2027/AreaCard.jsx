import { Link } from 'react-router-dom';
import { MediaSlot } from './primitives';
import { HOVER, FOCUS } from './utils';

/**
 * Subsystem area card. Two jobs (spec §5):
 *  - variant="link"   → on the overview page, jumps to that area on the boat page
 *  - variant="select" → inside the Subsystems tab, picks the area shown below
 * Contents are identical in both: 4:3 image + area name. No arrow, no summary.
 */
const AreaCard = ({ area, variant = 'link', href, selected = false, onSelect }) => {
  const inner = (
    <>
      <MediaSlot
        label={area.cardImage.label}
        src={area.cardImage.src}
        alt={area.cardImage.alt}
        ratio="aspect-[4/3]"
        rounded="rounded-sm"
      />
      <h3 className="font-sans text-m-h4 md:text-h4 font-extrabold text-text">{area.name}</h3>
    </>
  );

  if (variant === 'select') {
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelect?.(area.id)}
        className={`bg-surface border-2 rounded-md p-4 text-left flex flex-col gap-3 min-h-11 ${FOCUS} ${HOVER} ${
          selected
            ? 'border-accent shadow-[0_0_0_4px_rgb(255_210_63/.18)]'
            : 'border-border'
        }`}
      >
        {inner}
      </button>
    );
  }

  return (
    <Link
      to={href}
      className={`bg-surface border-2 border-border rounded-md p-4 flex flex-col gap-3 ${HOVER} ${FOCUS}`}
    >
      {inner}
    </Link>
  );
};

export default AreaCard;
