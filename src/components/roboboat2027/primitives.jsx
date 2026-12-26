import { Clock } from 'lucide-react';

import { useEnter } from './utils';

// Shared building blocks for the RoboBoat 2027 pages.
// Design guide: docs/roboboat-2027/DESIGN-GUIDE.md

/** Page container. Grid margins per guide §4. */
export const Container = ({ className = '', children }) => (
  <div className={`max-w-content mx-auto px-5 md:px-10 xl:px-0 ${className}`}>
    {children}
  </div>
);

/** Wraps children in the enter animation. */
export const Enter = ({ as: Tag = 'div', className = '', children, ...rest }) => {
  const ref = useEnter();
  return (
    <Tag ref={ref} className={`enter ${className}`} {...rest}>
      {children}
    </Tag>
  );
};

/**
 * Pending state (guide §11) for missing text or data.
 * Keeps the real size, says what is missing, never lorem ipsum.
 */
export const Pending = ({ kind = 'DATA', missing, className = '', minH = 'min-h-[88px]' }) => (
  <div
    className={`pending-hatch rounded-md p-5 flex flex-col gap-2 justify-center ${minH} ${className}`}
  >
    <span className="font-mono text-[11px] tracking-[.1em] uppercase text-pending inline-flex items-center gap-2">
      <Clock size={12} strokeWidth={1.75} aria-hidden="true" />
      [{kind} PENDING]
    </span>
    {missing && <span className="font-sans text-m-small md:text-small text-text-2">{missing}</span>}
  </div>
);

/**
 * Media placeholder (build spec §6). Keeps the real ratio so nothing jumps
 * when the photo lands. Renders the image instead once `src` exists.
 */
export const MediaSlot = ({
  label,
  src,
  alt,
  ratio = 'aspect-video',
  rounded = 'rounded-md',
  className = '',
  pending = false,
  missing,
  children,
}) => {
  if (src) {
    return (
      <div className={`${ratio} ${rounded} overflow-hidden ${className}`}>
        <img src={src} alt={alt ?? label} className="w-full h-full object-cover" />
      </div>
    );
  }
  return (
    <div
      className={`${ratio} ${rounded} ${
        pending ? 'pending-hatch' : 'bg-surface-raised'
      } flex flex-col items-center justify-center gap-2 text-center px-4 ${className}`}
    >
      {pending ? (
        <>
          <span className="font-mono text-[11px] tracking-[.1em] uppercase text-pending inline-flex items-center gap-2">
            <Clock size={12} strokeWidth={1.75} aria-hidden="true" />
            [PHOTO PENDING]
          </span>
          {missing && <span className="text-m-small md:text-small text-text-2">{missing}</span>}
        </>
      ) : (
        <span className="text-m-small md:text-small text-text-2">{label}</span>
      )}
      {children}
    </div>
  );
};

/** Badge / tag (guide §10.7). Never clickable. */
export const Badge = ({ variant = 'neutral', icon: Icon, children, className = '' }) => {
  const variants = {
    neutral: 'border-border text-text-2',
    success: 'border-success text-success',
    pending: 'border-pending text-pending',
    error: 'border-error text-error',
  };
  return (
    <span
      className={`font-mono text-[11px] tracking-[.1em] uppercase px-2.5 py-1 rounded-full border inline-flex items-center gap-1.5 max-w-full whitespace-normal sm:whitespace-nowrap ${variants[variant]} ${className}`}
    >
      {Icon && <Icon size={12} strokeWidth={1.75} aria-hidden="true" />}
      {children}
    </span>
  );
};

/** Stat block (guide §10.3). Numbers are copied exactly, never rounded. */
export const StatBlock = ({ value, unit, prefix, label, unofficial }) => {
  if (!value && !label) {
    return <Pending kind="DATA" missing="Stat — value, unit and label from the boat team" />;
  }
  return (
    <div className="flex flex-col gap-2">
      {/* flex-wrap: on narrow phones the unit drops under a long number instead of overflowing */}
      <div className="flex flex-wrap items-baseline gap-x-1.5">
        {prefix && <span className="font-mono text-data text-m-body md:text-body">{prefix}</span>}
        <span className="font-sans text-m-stat md:text-stat tabular-nums text-text">{value}</span>
        {unit && <span className="font-mono text-data text-m-body md:text-body">{unit}</span>}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-m-small md:text-small text-text-2">{label}</span>
        {unofficial && (
          <Badge variant="pending" icon={Clock}>
            Unofficial
          </Badge>
        )}
      </div>
    </div>
  );
};

/** Label / value rows (spec §5). */
export const SpecList = ({ items, emptyMissing = 'Specifications — from the boat team' }) => {
  if (!items?.length) return <Pending kind="DATA" missing={emptyMissing} />;
  return (
    <dl className="flex flex-col">
      {items.map((item) => (
        <div
          key={item.label}
          className="grid grid-cols-[1fr_auto] gap-4 py-3 border-b border-border last:border-b-0"
        >
          <dt className="font-mono text-[11px] tracking-[.1em] uppercase text-muted self-center">
            {item.label}
          </dt>
          <dd className="text-m-body md:text-body font-semibold text-text text-right">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};
