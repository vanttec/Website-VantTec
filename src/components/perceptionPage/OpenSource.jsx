import { ArrowUpRight } from "lucide-react";
import Reveal from "./Reveal";
import { openSource } from "./content";

const OpenSource = () => (
  <section className="border-t border-white/10 bg-[#061032] py-32 text-white">
    <div className="mx-auto max-w-6xl px-6 md:px-12">
      <Reveal className="max-w-2xl">
        <h2 className="text-4xl font-bold md:text-5xl">{openSource.title}</h2>
        <p className="mt-6 leading-relaxed text-white/70">{openSource.text}</p>
      </Reveal>
      <ul className="mt-16 grid gap-4 md:grid-cols-2">
        {openSource.repos.map((r, i) => (
          <li key={r.name}>
            <Reveal delay={0.05 * i} className="h-full">
              <a href={r.url} target="_blank" rel="noreferrer" className="group flex h-full items-start justify-between gap-6 rounded-xl border border-white/10 bg-[#0A1640] p-6 transition-colors hover:border-[#5BC8FF]/60">
                <span>
                  <span className="font-mono text-lg text-[#9FD8FF]">{r.name}</span>
                  <span className="mt-2 block leading-relaxed text-white/70">{r.text}</span>
                </span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </a>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default OpenSource;
