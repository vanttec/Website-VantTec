import { Download } from 'lucide-react';
import { MediaSlot } from './primitives';
import { HOVER, FOCUS } from './utils';

/** Document card (spec §4.6). The whole card is the download link. */
const DocCard = ({ doc }) => {
  const body = (
    <>
      <div className="h-[120px]">
        <MediaSlot
          label={doc.preview?.label ?? 'Preview'}
          src={doc.preview?.src}
          alt={doc.preview?.alt}
          ratio="h-[120px] w-full"
          rounded="rounded-sm"
        />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-m-h4 md:text-h4 font-extrabold text-text">{doc.title}</span>
        <Download size={20} strokeWidth={1.75} className="text-data shrink-0" aria-hidden="true" />
      </div>
      <span className="font-mono text-[11px] tracking-[.1em] uppercase text-muted">
        {doc.href ? `${doc.type} · ${doc.size || 'size pending'}` : `${doc.type} · [FILE PENDING]`}
      </span>
    </>
  );

  const shell = `bg-surface border border-border rounded-md p-5 flex flex-col gap-4 ${
    doc.href ? `${HOVER} ${FOCUS}` : 'opacity-70'
  }`;

  return doc.href ? (
    <a href={doc.href} download className={shell}>
      {body}
    </a>
  ) : (
    <div className={shell} aria-disabled="true">
      {body}
    </div>
  );
};

export default DocCard;
