import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { FOCUS, useAutoplayInView } from './utils';

const MAX_DRIFT = 0.12; // seconds

/**
 * One simulated run seen from two cameras. A single button and slider drive
 * both clips; the first is the clock and the others are pulled back to it.
 */
const SimulationPair = ({ simulation }) => {
  const { title, intro, views, legend, note } = simulation;
  const refs = useRef([]);
  const boxRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const all = () => refs.current.filter(Boolean);

  // Both clips start together when the player is on screen; the button still works.
  useAutoplayInView(boxRef, { getVideos: all, threshold: 0.25 });

  const toggle = async () => {
    if (playing) {
      all().forEach((v) => v.pause());
      return;
    }
    // A blocked or failed play leaves the button on Play.
    await Promise.all(all().map((v) => v.play())).catch(() => all().forEach((v) => v.pause()));
  };

  const onTime = () => {
    const [clock, ...others] = all();
    if (!clock?.duration) return;
    setProgress((clock.currentTime / clock.duration) * 100);
    others.forEach((v) => {
      if (!clock.ended && Math.abs(v.currentTime - clock.currentTime) > MAX_DRIFT) v.currentTime = clock.currentTime;
    });
  };

  const seek = (e) => {
    const value = Number(e.target.value);
    setProgress(value);
    all().forEach((v) => {
      if (v.duration) v.currentTime = (value / 100) * v.duration;
    });
  };

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <div className="flex flex-col gap-3 max-w-prose">
        <h3 className="font-sans text-m-h3 md:text-h3 text-text">{title}</h3>
        <p className="text-m-body md:text-body text-text-2">{intro}</p>
      </div>

      <div ref={boxRef} className="bg-surface border border-border rounded-md p-4 md:p-6 flex flex-col gap-4 md:gap-6">
        <div className="grid gap-4 md:gap-6 md:grid-cols-2">
          {views.map((view, i) => (
            <figure key={view.src} className="flex flex-col gap-2">
              <figcaption className="font-mono text-[11px] tracking-[.1em] uppercase text-muted">{view.title}</figcaption>
              <video
                ref={(el) => {
                  refs.current[i] = el;
                }}
                src={view.src}
                poster={view.poster}
                aria-label={view.alt}
                muted
                playsInline
                preload="metadata"
                onTimeUpdate={i === 0 ? onTime : undefined}
                onPlay={i === 0 ? () => setPlaying(true) : undefined}
                onPause={i === 0 ? () => setPlaying(false) : undefined}
                className="w-full aspect-square object-cover rounded-sm bg-surface-raised"
              />
            </figure>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            className={`border border-border-strong text-text font-bold rounded-sm min-h-12 w-28 shrink-0 inline-flex items-center justify-center gap-2.5 hover:bg-surface-raised transition-colors duration-hover ease-sea ${FOCUS}`}
          >
            {!playing && <Play size={20} strokeWidth={1.75} aria-hidden="true" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <input
            type="range"
            min="0"
            max="100"
            step="0.5"
            value={progress}
            onChange={seek}
            aria-label="Position in the simulation"
            aria-valuetext={`${Math.round(progress)}%`}
            className={`w-full min-w-0 h-11 cursor-pointer accent-[var(--color-data)] ${FOCUS}`}
          />
        </div>

        <div className="flex flex-col gap-1">
          <p className="text-caption text-text-2 max-w-prose">{legend}</p>
          <p className="font-mono text-[13px] text-muted">{note}</p>
        </div>
      </div>
    </div>
  );
};

export default SimulationPair;
