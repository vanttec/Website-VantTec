/* eslint-disable react/prop-types */
import { Flag } from "lucide-react";

// Mini Sprint marker sitting on the rail; centered on md+ unless stacked
const CheckpointChip = ({ checkpoint, stacked = false }) => (
  <li className={`relative py-6 pl-10 ${stacked ? "" : "md:flex md:justify-center md:pl-0"}`}>
    <span
      aria-hidden="true"
      className={`absolute left-4 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#7ad6cb] ${stacked ? "" : "md:hidden"}`}
    />
    <p
      className={`relative inline-flex max-w-md items-start gap-2 rounded-2xl bg-[#427175] px-4 py-2 font-raleway text-sm text-white shadow-lg shadow-black/40 ${
        stacked ? "" : "md:items-center md:rounded-full md:text-center"
      }`}
    >
      <Flag aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${stacked ? "" : "md:mt-0"}`} />
      <span>
        <span className="font-bold">{checkpoint.dateLabel}</span>
        <span aria-hidden="true"> · </span>
        <span className="sr-only">: </span>
        {checkpoint.label}
      </span>
    </p>
  </li>
);

export default CheckpointChip;
