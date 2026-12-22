import { Link } from 'react-router-dom';
import { HOVER, FOCUS } from './utils';

/** Bottom pager, on every tab (spec §4.7). */
const Pager = ({ nextBoat }) => (
  <nav aria-label="Page navigation" className="flex flex-col md:flex-row gap-4 md:gap-6 md:justify-between pt-18 md:pt-24">
    <Link
      to="/roboboat-2027"
      className={`rounded-md border border-border px-6 py-5 md:min-w-[260px] flex flex-col gap-1 ${HOVER} ${FOCUS}`}
    >
      <span className="font-mono text-[11px] tracking-[.1em] uppercase text-muted">Back</span>
      <span className="font-sans text-m-h4 md:text-h4 font-extrabold text-text">
        ← RoboBoat 2027
      </span>
    </Link>

    {nextBoat && (
      <Link
        to={`/roboboat-2027/${nextBoat.slug}`}
        className={`rounded-md border border-border px-6 py-5 md:min-w-[260px] flex flex-col gap-1 text-right ${HOVER} ${FOCUS}`}
      >
        <span className="font-mono text-[11px] tracking-[.1em] uppercase text-muted">
          Next vehicle
        </span>
        <span className="font-sans text-m-h4 md:text-h4 font-extrabold text-text">
          {nextBoat.name} →
        </span>
      </Link>
    )}
  </nav>
);

export default Pager;
