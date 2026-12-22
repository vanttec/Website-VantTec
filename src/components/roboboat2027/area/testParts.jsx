import { ArrowRight } from 'lucide-react';
import { STATUS } from '../testStatus';
import { FOCUS } from '../utils';

// Pieces shared by the two test layouts.

export const Status = ({ test, large = false }) => {
  const { icon: Icon, label, text } = STATUS[test.status] ?? STATUS['in-progress'];
  return (
    <p className={`inline-flex items-center gap-2 font-bold ${text} ${large ? 'text-m-body-lg md:text-body-lg' : 'text-m-small md:text-small'}`}>
      <Icon size={large ? 24 : 20} strokeWidth={1.75} aria-hidden="true" />
      {label}
    </p>
  );
};

export const TestDate = ({ test }) => <p className="font-mono text-[13px] md:text-[14px] text-muted">{test.date}</p>;

export const EvidenceLink = ({ test }) =>
  test.evidence ? (
    <a
      href={test.evidence}
      target="_blank"
      rel="noopener noreferrer"
      className={`self-start min-h-11 inline-flex items-center gap-2 text-data font-bold hover:underline ${FOCUS}`}
    >
      Evidence<span className="sr-only">: {test.name} (opens in a new tab)</span>
      <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
    </a>
  ) : null;

/** The still opens the same evidence as the link, so keyboards skip it. */
export const TestImage = ({ test, className = '' }) => (
  <a
    href={test.evidence}
    target="_blank"
    rel="noopener noreferrer"
    tabIndex={-1}
    className={`group block aspect-[4/3] rounded-md overflow-hidden ${className}`}
  >
    <img
      src={test.image.src}
      alt={test.image.alt}
      loading="lazy"
      className="w-full h-full object-cover transition-transform duration-hover ease-sea group-hover:scale-[1.03]"
    />
  </a>
);
