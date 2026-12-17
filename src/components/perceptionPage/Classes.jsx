import Reveal from "./Reveal";
import { classes } from "./content";

const ClassIcon = ({ kind, color }) => (
  <svg viewBox="0 0 80 80" className="h-20 w-20" aria-hidden="true">
    <ellipse cx="40" cy="66" rx="22" ry="4" fill={color} opacity="0.3" />
    {kind === "buoy" && (
      <>
        <circle cx="40" cy="44" r="20" fill={color} stroke={color === "#2A2A33" ? "#5A5F78" : "none"} strokeWidth="1.5" />
        <circle cx="33" cy="37" r="6" fill="#FEFEFE" opacity="0.3" />
      </>
    )}
    {kind === "pole" && (
      <>
        <rect x="35" y="8" width="10" height="58" rx="2" fill={color} />
        <rect x="35" y="8" width="4" height="58" fill="#FEFEFE" opacity="0.25" />
      </>
    )}
    {kind === "marker" && (
      <>
        <rect x="38" y="14" width="4" height="52" fill="#E5E8EF" />
        <path d="M42 14 L64 22 L42 30 Z" fill={color} />
      </>
    )}
  </svg>
);

const Classes = () => (
  <section className="bg-[#1F233B] py-32 text-[#FEFEFE]">
    <div className="mx-auto max-w-6xl px-6 md:px-12">
      <Reveal className="grid gap-8 md:grid-cols-2">
        <h2 className="text-4xl font-bold md:text-5xl">{classes.title}</h2>
        <p className="leading-relaxed text-[#E5E8EF]">{classes.text}</p>
      </Reveal>
      <ul className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
        {classes.items.map((c, i) => (
          <li key={c.name}>
            <Reveal delay={0.04 * i} className="group flex h-full flex-col items-center rounded-xl border border-[#E5E8EF]/10 bg-[#23447F]/25 p-6 transition-colors hover:border-[#0165C5]">
              <span className="self-start font-mono text-xs text-[#E5E8EF]/50">label {i}</span>
              <ClassIcon kind={c.kind} color={c.color} />
              <span className="mt-4 font-mono text-sm text-[#CCEAFF]">{c.name}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Classes;
