import { Link } from 'react-router-dom';
import { MediaSlot, Pending } from './primitives';
import { HOVER, FOCUS } from './utils';

/** Fleet card on the overview page (spec §3.3). The whole card is a link. */
const FleetCard = ({ boat }) => (
  <Link
    to={`/roboboat-2027/${boat.slug}`}
    className={`bg-surface border border-border rounded-md p-5 flex flex-col gap-4 group ${HOVER} ${FOCUS}`}
  >
    <MediaSlot
      label={boat.photo.label}
      src={boat.photo.src}
      alt={boat.photo.alt}
      ratio="aspect-[4/3]"
      rounded="rounded-sm"
    />
    <div className="flex items-center justify-between gap-4">
      <h3 className="font-sans text-m-h3 md:text-h3 font-extrabold text-text">{boat.name}</h3>
      <span className="text-data font-extrabold whitespace-nowrap group-hover:underline">
        View →
      </span>
    </div>
    {boat.role ? (
      <p className="text-m-small md:text-small text-text-2">{boat.role}</p>
    ) : (
      <Pending kind="DATA" missing="One-line role for this boat" minH="min-h-[44px]" />
    )}
  </Link>
);

export default FleetCard;
