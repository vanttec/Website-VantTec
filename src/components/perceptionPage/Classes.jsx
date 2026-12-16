import Reveal from "./Reveal";
import { classes } from "./content";

const ClassIcon = ({ kind, color }) => (
  <svg viewBox="0 0 80 80" className="h-20 w-20" aria-hidden="true">
    <ellipse cx="40" cy="66" rx="22" ry="4" fill={color} opacity="0.3" />
    {kind === "buoy" && (
      <>
        <circle cx="40" cy="44" r="20" fill={color} stroke={color === "#2A2A33" ? "#5A5F78" : "none"} strokeWidth="1.5" />
        <circle cx="33" cy="37" r="6" fill="#FFFFFF" opacity="0.3" />
      </>
    )}
    {kind === "pole" && (
      <>
        <rect x="35" y="8" width="10" height="58" rx="2" fill={color} />
        <rect x="35" y="8" width="4" height="58" fill="#FFFFFF" opacity="0.25" />
      </>
    )}
    {kind === "marker" && (
      <>
        <rect x="38" y="14" width="4" height="52" fill="#C9D3FF" />
        <path d="M42 14 L64 22 L42 30 Z" fill={color} />
      </>
    )}
  </svg>
);

const Classes = () => (
  <section className="bg-[#020B2D] py-32 text-white">
    <div className="mx-auto max-w-6xl px-6 md:px-12">
      <Reveal className="grid gap-8 md:grid-cols-2">
        <h2 className="text-4xl font-bold md:text-5xl">{classes.title}</h2>
        <p className="leading-relaxed text-white/70">{classes.text}</p>
      </Reveal>
      <ul className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
        {classes.items.map((c, i) => (
          <li key={c.name}>
            <Reveal delay={0.04 * i} className="group flex h-full flex-col items-center rounded-xl border border-white/10 bg-[#0A1640] p-6 transition-colors hover:border-[#5BC8FF]/50">
              <span className="self-start font-mono text-xs text-white/40">label {i}</span>
              <ClassIcon kind={c.kind} color={c.color} />
              <span className="mt-4 font-mono text-sm text-[#9FD8FF]">{c.name}</span>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default Classes;
