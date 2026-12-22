import { CircleCheck, Clock, ExternalLink } from 'lucide-react';
import { Badge } from './primitives';
import { FOCUS } from './utils';

/** One module of a subsystem: what it does, when we use it, and its docs (guide §10.2). */
const ComponentCard = ({ item }) => (
  <li
    className={`bg-surface border rounded-md p-5 md:p-6 flex flex-col gap-3 ${
      item.pending ? 'border-dashed border-pending' : 'border-border'
    }`}
  >
    <Badge
      variant={item.pending ? 'pending' : 'success'}
      icon={item.pending ? Clock : CircleCheck}
      className="self-start"
    >
      {item.tag}
    </Badge>
    <h4 className="font-sans text-m-h4 md:text-h4 text-text">{item.title}</h4>
    <p className="text-m-small md:text-small text-text-2">{item.body}</p>
    <p className="text-m-small md:text-small text-text-2">
      <span className="font-bold text-text">When: </span>
      {item.when}
    </p>
    {item.href && (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`mt-auto self-start min-h-11 inline-flex items-center gap-2 text-data font-bold hover:underline ${FOCUS}`}
      >
        Documentation
        <span className="sr-only">: {item.title} (opens in a new tab)</span>
        <ExternalLink size={20} strokeWidth={1.75} aria-hidden="true" />
      </a>
    )}
  </li>
);

export default ComponentCard;
