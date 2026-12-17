import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { perceptionHeader } from "./content";
import { EYEBROW } from "./theme";

// The top of the perception page: a link back to the overview, the system
// name, and one sentence on what the page follows.
const PerceptionHeader = () => (
  <header className="bg-[#01072E] pt-36 text-[#FEFEFE] md:pt-44">
    <div className="mx-auto max-w-6xl px-6 md:px-12">
      <Link
        to={perceptionHeader.back.to}
        className="inline-flex items-center gap-2 text-[#CCEAFF] [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0165C5] [@media(hover:hover)]:hover:text-[#FEFEFE]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        {perceptionHeader.back.label}
      </Link>
      <p className={`mt-10 ${EYEBROW}`}>{perceptionHeader.eyebrow}</p>
      <h1 className="mt-4 text-5xl font-bold md:text-7xl">{perceptionHeader.title}</h1>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#E5E8EF] md:text-xl">{perceptionHeader.text}</p>
    </div>
  </header>
);

export default PerceptionHeader;
