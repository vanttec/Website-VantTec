import { Suspense, lazy, useState } from 'react';
import { Badge } from '../primitives';
import { FOCUS, HOVER } from '../utils';
import MediaTile from './MediaTile';
import { useLightbox } from './useLightbox';

// Option B · On the boat. The 2026 season told through V-TEC-S-IV itself:
// a 3D model you can turn and zoom, with numbered markers on the real parts.
// Picking a part flies the camera to it, and the card says what changed on
// that part in 2026, when, and shows it.
//
// three.js is heavy, so Boat3D is loaded only when this option is on screen
// (React.lazy). Browsers without WebGL get the photo with markers instead.

const Boat3D = lazy(() => import('./Boat3D'));

/** True when the browser can draw WebGL (checked once). */
const hasWebGL = (() => {
  let cached;
  return () => {
    if (cached !== undefined) return cached;
    try {
      const c = document.createElement('canvas');
      cached = Boolean(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch {
      cached = false;
    }
    return cached;
  };
})();

/**
 * True when the visitor asked to save data, or is on a slow (2G/3G) connection.
 * Then the 3D model (about 6 MB) waits for a tap instead of loading by itself.
 * navigator.connection only exists in Chromium browsers; elsewhere this is false.
 */
const lightNetwork = () => {
  const c = typeof navigator !== 'undefined' ? navigator.connection : undefined;
  return Boolean(c && (c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '')));
};

/** Fallback marker on the photo. */
const PhotoMarker = ({ n, part, active, onSelect }) => (
  <button
    type="button"
    aria-pressed={active}
    aria-label={`${n}. ${part.name}`}
    onClick={onSelect}
    style={{ left: `${part.x}%`, top: `${part.y}%` }}
    className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full border font-mono text-[13px] font-medium flex items-center justify-center transition-colors duration-hover ease-sea ${FOCUS} ${
      active
        ? 'bg-accent text-accent-ink border-accent shadow-float'
        : 'bg-glass backdrop-blur-[16px] border-white/70 text-text shadow-float hover:bg-surface-raised'
    }`}
  >
    {n}
  </button>
);

const PhotoBoat = ({ photo, parts, selected, onSelect, onLoad3D }) => (
  <div className="relative aspect-[4/3] rounded-md overflow-hidden bg-surface-raised">
    <img src={photo.src} alt={photo.alt} className="w-full h-full object-cover" />
    {parts.map((p, i) => (
      <PhotoMarker key={p.id} n={i + 1} part={p} active={i === selected} onSelect={() => onSelect(i)} />
    ))}
    {onLoad3D && (
      <button
        type="button"
        onClick={onLoad3D}
        className={`absolute top-3 left-3 min-h-11 px-4 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 text-text text-m-small md:text-small font-bold hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS}`}
      >
        View in 3D <span className="font-mono text-[12px] text-muted font-normal">· about 6 MB</span>
      </button>
    )}
  </div>
);

/** Same size as the viewer, so the page doesn't jump when the model arrives. */
const Placeholder = () => (
  <div className="aspect-[4/3] rounded-md bg-surface border border-border flex items-center justify-center">
    <p className="font-mono text-[13px] text-muted" role="status">Loading the 3D model</p>
  </div>
);

const BoatView = ({ milestones, photo, parts }) => {
  const [selected, setSelected] = useState(0);
  // 3D when the browser can draw it; on data saver or a slow connection, only after a tap.
  const [three, setThree] = useState(() => hasWebGL() && !lightNetwork());
  const { open, lightbox } = useLightbox();
  const part = parts[selected];
  const when = part.milestones.map((id) => milestones.find((m) => m.id === id)).filter(Boolean);

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <p className="text-m-body-lg md:text-body-lg text-text-2 max-w-prose">
        Everything we changed on V-TEC-S-IV in 2026, shown where it sits on the boat. Turn it, zoom in, and pick a number.
      </p>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:gap-12 items-start">
        <figure className="flex flex-col gap-2 xl:sticky xl:top-32">
          {three ? (
            <Suspense fallback={<Placeholder />}>
              <Boat3D parts={parts} selected={selected} onSelect={setSelected} />
            </Suspense>
          ) : (
            <PhotoBoat
              photo={photo}
              parts={parts}
              selected={selected}
              onSelect={setSelected}
              onLoad3D={hasWebGL() ? () => setThree(true) : undefined}
            />
          )}
          <figcaption className="text-caption text-muted">
            {three
              ? 'Illustration · Our 3D design model of V-TEC-S-IV. Drag sideways to turn it; pinch, or click it and scroll, to zoom.'
              : photo.caption}
          </figcaption>
        </figure>

        <div className="flex flex-col gap-6 min-w-0">
          {/* The same parts as a list: the main control on mobile, a key on desktop */}
          <ol className="grid grid-cols-2 gap-2" aria-label="Parts of the boat">
            {parts.map((p, i) => (
              <li key={p.id} className="flex">
                <button
                  type="button"
                  aria-pressed={i === selected}
                  onClick={() => setSelected(i)}
                  className={`w-full min-h-11 rounded-sm border-2 px-3 py-2 flex items-center gap-3 text-left text-m-small md:text-small ${FOCUS} ${HOVER} ${
                    i === selected ? 'border-accent bg-surface text-text' : 'border-border bg-surface text-text-2'
                  }`}
                >
                  <span className="font-mono text-[13px] text-muted">{i + 1}</span>
                  {p.name}
                </button>
              </li>
            ))}
          </ol>

          <article key={part.id} className="swap-in bg-surface border border-border rounded-md p-5 md:p-6 flex flex-col gap-4">
            <p className="font-mono text-[12px] uppercase tracking-[.14em] text-muted">
              Part {selected + 1} of {parts.length}
            </p>
            <h2 className="font-sans text-m-h3 md:text-h3 text-text">{part.name}</h2>
            <p className="text-m-body md:text-body text-text-2">{part.text}</p>
            <ul className="flex flex-wrap gap-2" aria-label="When it changed">
              {when.map((m) => (
                <li key={m.id}>
                  <Badge>{m.date} · {m.title}</Badge>
                </li>
              ))}
            </ul>
            <div className="grid grid-cols-2 gap-4 pt-2">
              {part.media.map((item, i) => (
                <MediaTile key={item.src} item={item} onOpen={() => open(part.media, i)} sizes="(min-width: 1280px) 220px, 45vw" />
              ))}
            </div>
          </article>
        </div>
      </div>
      {lightbox}
    </div>
  );
};

export default BoatView;
