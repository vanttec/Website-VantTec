import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import CameraView from "./CameraView";
import { RememberArt, PlanArt } from "./illustrations";
import { pipeline } from "./content";

const Visual = ({ id }) => {
  if (id === "remember") return <RememberArt />;
  if (id === "decide") return <PlanArt />;
  return <CameraView stage={id} />;
};

// Frame around each visual, with the node and topic of the stage.
const Panel = ({ stage }) => (
  <figure className="overflow-hidden rounded-xl border border-white/10 bg-[#0A1640] shadow-2xl shadow-black/40">
    <Visual id={stage.id} />
    <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 px-4 py-3 font-mono text-xs">
      <span className="text-white/50">node</span>
      <span className="text-[#9FD8FF]">{stage.node}</span>
      <span className="text-white/50">→</span>
      <span className="text-[#2FD6A3]">{stage.topic}</span>
    </figcaption>
  </figure>
);

const Pipeline = () => {
  const [active, setActive] = useState(0);
  const refs = useRef([]);

  // The step closest to the middle of the screen sets the visual.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.dataset.index));
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const stages = pipeline.stages;
  return (
    <section className="bg-[#020B2D] py-32 text-white">
      <div className="mx-auto max-w-6xl px-6 md:px-12">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-sm uppercase tracking-[0.25em] text-[#5BC8FF]">{pipeline.eyebrow}</p>
          <h2 className="mt-4 text-4xl font-bold md:text-5xl">{pipeline.title}</h2>
          <p className="mt-6 text-lg leading-relaxed text-white/70">{pipeline.text}</p>
        </Reveal>

        <div className="mt-20 md:grid md:grid-cols-12 md:gap-12">
          {/* Sticky visual, desktop only */}
          <div className="hidden md:col-span-7 md:block">
            <div className="sticky top-32">
              {/* All panels share one grid cell, so the active one fades in with a CSS transition. */}
              <div className="grid">
                {stages.map((s, i) => (
                  <div
                    key={s.id}
                    className={`[grid-area:1/1] transition-opacity duration-500 motion-reduce:transition-none ${i === active ? "opacity-100" : "pointer-events-none opacity-0"}`}
                    aria-hidden={i !== active}
                  >
                    <Panel stage={s} />
                  </div>
                ))}
              </div>
              <ol className="mt-6 flex gap-2" aria-hidden="true">
                {stages.map((s, i) => (
                  <li key={s.id} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= active ? "bg-[#5BC8FF]" : "bg-white/15"}`} />
                ))}
              </ol>
            </div>
          </div>

          {/* Steps */}
          <ol className="md:col-span-5">
            {stages.map((s, i) => (
              <li
                key={s.id}
                ref={(el) => (refs.current[i] = el)}
                data-index={i}
                className={`flex flex-col justify-center py-12 transition-opacity duration-300 md:min-h-[75vh] md:py-0 ${i === active ? "md:opacity-100" : "md:opacity-35"}`}
              >
                <p className="font-mono text-sm text-[#5BC8FF]">{s.step}</p>
                <h3 className="mt-3 text-3xl font-bold leading-tight">{s.title}</h3>
                <p className="mt-5 leading-relaxed text-white/75">{s.text}</p>
                <div className="mt-8 md:hidden">
                  <Panel stage={s} />
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Pipeline;
