import { Download, ExternalLink } from 'lucide-react';
import { Badge } from '../primitives';
import { FOCUS, HOVER } from '../utils';
import { resources } from '../../../content/roboboat2027/history';

// Pieces shared by the three history designs. Built from the design guide:
// Badge (§10.7), Link (§10.8), Card (§10.2), image + caption (§7).

const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

/** The boat that sails the wake line in A and B. */
export const BoatMark = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 22 30" aria-hidden="true" focusable="false">
    <path d="M3 2h4l1 18-3 8-3-8zM15 2h4l1 18-3 8-3-8z" fill="currentColor" />
    <rect x="6" y="8" width="10" height="8" rx="1.5" fill="currentColor" />
  </svg>
);

/** Guide §10.8 link with the file type after the label. */
export const TdrLink = ({ year, href }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={`self-start min-h-11 inline-flex items-center gap-2 text-data font-bold hover:underline ${FOCUS}`}
  >
    <Download size={20} strokeWidth={1.75} aria-hidden="true" />
    Download TDR
    <span className="font-mono text-[13px] font-normal text-muted">{year} · PDF</span>
    <NewTab />
  </a>
);

/** 4:3 photo with its caption underneath (guide §7). */
export const Photo = ({ photo, className = '', sizes, eager = false }) => (
  <figure className={`flex flex-col gap-2 ${className}`}>
    <div className="aspect-[4/3] rounded-md overflow-hidden bg-surface-raised">
      <img
        src={photo.src}
        alt={photo.alt}
        sizes={sizes}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="w-full h-full object-cover"
      />
    </div>
    <figcaption className="text-caption text-muted">{photo.caption}</figcaption>
  </figure>
);

export const EventBlock = ({ title, when, place, detail, awards = [], Heading = 'h4' }) => {
  const meta = [when, place].filter(Boolean).join(' · ');
  return (
    <article className="flex flex-col gap-2">
      <Heading className="font-sans text-m-h4 md:text-h4 text-text">{title}</Heading>
      {meta && <p className="font-mono text-[13px] text-muted">{meta}</p>}
      <p className="text-m-small md:text-small text-text-2 max-w-prose">{detail}</p>
      {awards.length > 0 && (
        <ul className="flex flex-wrap gap-2 pt-1" aria-label="Awards">
          {awards.map((award) => (
            <li key={award}>
              <Badge>{award}</Badge>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

/** Documentation and code, as link cards (guide §10.2, no image). */
export const ResourceLinks = () => (
  <div className="flex flex-col gap-6 md:gap-8 pt-18 md:pt-24">
    <h3 className="font-sans text-m-h3 md:text-h3 text-text">Documentation and code</h3>
    <ul className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
      {resources.map(({ title, description, url }) => (
        <li key={url} className="flex">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full bg-surface border border-border rounded-md p-5 md:p-6 flex flex-col gap-3 ${HOVER} ${FOCUS}`}
          >
            <span className="font-sans text-m-h4 md:text-h4 text-text">{title}</span>
            <span className="text-m-small md:text-small text-text-2">{description}</span>
            <span className="mt-auto inline-flex items-center gap-2 text-data font-bold">
              Open
              <ExternalLink size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <NewTab />
          </a>
        </li>
      ))}
    </ul>
  </div>
);
