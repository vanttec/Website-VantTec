import { useState } from "react";
import Reveal from "./Reveal";
import CameraView from "./CameraView";
import { simulation } from "./content";

const SimProfiles = () => {
  const [id, setId] = useState("real");
  const profile = simulation.profiles.find((p) => p.id === id);
  return (
    <section className="bg-[#020B2D] py-32 text-white">
      <div className="mx-auto max-w-6xl px-6 md:px-12">
        <Reveal className="grid gap-8 md:grid-cols-2">
          <h2 className="text-4xl font-bold md:text-5xl">{simulation.title}</h2>
          <p className="leading-relaxed text-white/70">{simulation.text}</p>
        </Reveal>

        <div className="mt-16 grid gap-10 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <div className="overflow-hidden rounded-xl border border-white/10">
              <CameraView profile={id} title={`Simulated camera view with the ${profile.label} profile`} />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="md:col-span-5">
            <div role="tablist" aria-label="Simulator profile" className="inline-flex rounded-full border border-white/15 p-1">
              {simulation.profiles.map((p) => (
                <button
                  key={p.id}
                  role="tab"
                  type="button"
                  aria-selected={p.id === id}
                  onClick={() => setId(p.id)}
                  className={`rounded-full px-5 py-2 text-sm transition-colors ${p.id === id ? "bg-[#5BC8FF] text-[#020B2D]" : "text-white/70 hover:text-white"}`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <p className="mt-6 min-h-[4.5rem] leading-relaxed text-white/75" aria-live="polite">
              {profile.text}
            </p>
            <dl className="mt-6 divide-y divide-white/10 border-y border-white/10">
              {profile.stats.map(([k, v]) => (
                <div key={k} className="flex justify-between py-3">
                  <dt className="text-white/60">{k}</dt>
                  <dd className="font-mono text-[#9FD8FF]">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 font-mono text-xs text-white/40">{simulation.note}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default SimProfiles;
