import { Clock, ExternalLink } from 'lucide-react';
import { FOCUS } from './utils';

// Shared column template: the header row and every row use the same one.
export const COMPONENT_COLS = 'xl:grid-cols-[200px_1fr_1fr_150px_150px]';

/** Header of the component table. Desktop only: on phones each row labels itself. */
export const ComponentHead = () => (
  <li
    aria-hidden="true"
    className={`hidden xl:grid ${COMPONENT_COLS} gap-8 pb-3 border-b border-border-strong font-mono text-[11px] tracking-[.1em] uppercase text-muted`}
  >
    <span>Module</span>
    <span>What it does</span>
    <span>When we use it</span>
    <span>Status</span>
    <span className="text-right">Docs</span>
  </li>
);

/**
 * One module of a subsystem: what it does, when we use it, and its docs.
 * A row of a table, so six modules compare at a glance. The status is plain
 * text; only the one that is not on the boat yet gets the pending colour.
 */
const ComponentCard = ({ item }) => (
  <li className={`grid gap-2 ${COMPONENT_COLS} xl:gap-8 xl:items-baseline py-6 border-b border-border`}>
    <h4 className="font-sans text-[18px] font-bold text-text">{item.title}</h4>
    <p className="text-m-small md:text-small text-text-2">{item.body}</p>
    <p className="text-m-small md:text-small text-text-2">
      <span className="xl:hidden text-muted">When: </span>
      {item.when}
    </p>
    <p
      className={`text-m-small md:text-small font-bold inline-flex items-center gap-2 ${
        item.pending ? 'text-pending' : 'text-text'
      }`}
    >
      {item.pending && <Clock size={14} strokeWidth={1.75} aria-hidden="true" />}
      {item.tag}
    </p>
    {item.href && (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`min-h-11 inline-flex items-center gap-2 text-data font-bold hover:underline justify-self-start xl:justify-self-end ${FOCUS}`}
      >
        Documentation
        <span className="sr-only">: {item.title} (opens in a new tab)</span>
        <ExternalLink size={16} strokeWidth={1.75} aria-hidden="true" />
      </a>
    )}
  </li>
);

export default ComponentCard;
