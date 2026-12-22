import { FOCUS } from './utils';

/**
 * Design options picker, for comparing directions before the lead picks one.
 * Only rendered in development (the callers check import.meta.env.DEV).
 * Glass is allowed: it floats over the page content.
 */
const DesignPicker = ({ options, current, onPick, label = 'Preview a design option' }) => (
  <div className="sticky bottom-4 z-20 flex justify-center pt-10 pointer-events-none">
    <div
      role="group"
      aria-label={label}
      className="pointer-events-auto flex flex-wrap justify-center gap-1 p-1 rounded-full bg-glass backdrop-blur-[16px] border border-white/20 shadow-float"
    >
      {Object.entries(options).map(([key, { label: name }]) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === current}
          onClick={() => onPick(key)}
          className={`min-h-10 px-4 rounded-full font-bold text-[14px] transition-colors duration-hover ease-sea ${FOCUS} ${
            key === current ? 'bg-accent text-accent-ink' : 'text-text-2 hover:text-text'
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  </div>
);

export default DesignPicker;
