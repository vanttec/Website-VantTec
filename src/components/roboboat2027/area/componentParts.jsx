import { Clock, ExternalLink } from 'lucide-react';
import { StatBlock } from '../primitives';
import { FOCUS } from '../utils';

// Pieces shared by the two component layouts.

export const DocLink = ({ item, className = '' }) =>
  item.href ? (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`min-h-11 inline-flex items-center gap-2 text-m-small md:text-small text-data font-bold hover:underline ${FOCUS} ${className}`}
    >
      Documentation
      <span className="sr-only">: {item.title} (opens in a new tab)</span>
      <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
    </a>
  ) : null;

export const Tag = ({ item }) => (
  <p
    className={`text-m-small md:text-small inline-flex items-center gap-2 ${
      item.pending ? 'font-bold text-pending' : 'text-muted'
    }`}
  >
    {item.pending && <Clock size={16} strokeWidth={1.75} aria-hidden="true" />}
    {item.tag}
  </p>
);

/** Two numbers side by side, next to the part they describe. */
export const StatPair = ({ stats, className = '' }) =>
  stats.length > 0 ? (
    <div className={`grid grid-cols-2 gap-4 md:gap-6 ${className}`}>
      {stats.map((s) => (
        <StatBlock key={s.label} {...s} />
      ))}
    </div>
  ) : null;
