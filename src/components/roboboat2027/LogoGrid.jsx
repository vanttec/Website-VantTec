import { MediaSlot, Pending } from './primitives';

/** Sponsor logos (guide §10.10). Monochrome at rest, full colour on hover. */
const LogoGrid = ({ sponsors }) => {
  if (!sponsors.length) {
    return <Pending kind="DATA" missing="Sponsor logos — SVG or transparent PNG, plus each link" />;
  }
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
      {sponsors.map((s) => {
        const cell = (
          <div className="aspect-[3/2] bg-surface rounded-[12px] p-6 flex items-center justify-center">
            {s.logo.src ? (
              <img
                src={s.logo.src}
                alt={s.name}
                className="w-full h-full object-contain opacity-80 grayscale hover:grayscale-0 hover:opacity-100 transition duration-hover ease-sea"
              />
            ) : (
              <MediaSlot label={s.name} ratio="aspect-[3/2]" rounded="rounded-[12px]" />
            )}
          </div>
        );
        return s.href ? (
          <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer">
            {cell}
          </a>
        ) : (
          <div key={s.name}>{cell}</div>
        );
      })}
    </div>
  );
};

export default LogoGrid;
