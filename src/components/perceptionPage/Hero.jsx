import Reveal from "./Reveal";
import BoatModel from "./BoatModel";
import { hero } from "./content";

// Wave lines at the bottom of the hero.
const Waves = () => (
  <svg viewBox="0 0 1440 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-56 w-full" aria-hidden="true">
    {Array.from({ length: 7 }).map((_, i) => (
      <path
        key={i}
        d={`M0 ${40 + i * 28} q 60 -${8 + i * 2} 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0`}
        fill="none"
        stroke="#5BC8FF"
        strokeOpacity={0.05 + i * 0.03}
        strokeWidth="1.5"
      />
    ))}
  </svg>
);

const Hero = () => (
  <section className="relative overflow-hidden pb-24 pt-36 text-white" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #0A2A6B 0%, #020B2D 70%)" }}>
    <Waves />
    <div className="relative mx-auto max-w-6xl px-6 md:px-12">
      <Reveal className="text-center">
        <p className="font-mono text-sm uppercase tracking-[0.25em] text-[#5BC8FF]">{hero.eyebrow}</p>
        <h1 className="mx-auto mt-6 max-w-4xl text-5xl font-bold leading-tight md:text-7xl">{hero.title}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/75">{hero.text}</p>
      </Reveal>
      <div className="relative mx-auto mt-6 h-[300px] max-w-3xl md:h-[420px]">
        <BoatModel />
      </div>
      <Reveal delay={0.2}>
        <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-3" aria-label="ROS 2 topics of the perception stack">
          {hero.topics.map((t) => (
            <li key={t} className="rounded-full border border-[#5BC8FF]/30 bg-[#0A1640]/80 px-4 py-1.5 font-mono text-xs text-[#9FD8FF]">
              {t}
            </li>
          ))}
        </ul>
      </Reveal>
    </div>
  </section>
);

export default Hero;
