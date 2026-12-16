import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Reveal from "./Reveal";
import CameraView from "./CameraView";
import { calibration, CALIBRATION_DOCS_URL } from "./content";

// Before and after slider: the left part shows misaligned LiDAR points.
const Calibration = () => {
  const [split, setSplit] = useState(50);
  return (
    <section className="bg-[#23447F]/20 py-32 text-[#FEFEFE]">
      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 md:grid-cols-12 md:px-12">
        <Reveal className="md:col-span-5">
          <h2 className="text-4xl font-bold leading-tight md:text-5xl">{calibration.title}</h2>
          <p className="mt-6 leading-relaxed text-[#E5E8EF]">{calibration.text}</p>
          <a href={CALIBRATION_DOCS_URL} target="_blank" rel="noreferrer" className="group mt-10 inline-flex items-center gap-3 text-sm text-[#CCEAFF] hover:text-[#FEFEFE]">
            {calibration.link}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
        </Reveal>
        <Reveal delay={0.1} className="md:col-span-7">
          <div className="relative overflow-hidden rounded-xl border border-[#E5E8EF]/10">
            <CameraView stage="range" title="Camera view after calibration: LiDAR points sit on each buoy" />
            <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
              <CameraView stage="range" lidarOffset={{ dx: 24, dy: -16 }} title="Camera view before calibration: LiDAR points miss the buoys" />
            </div>
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FEFEFE]" style={{ left: `${split}%` }} />
            <span className="absolute left-3 top-3 rounded bg-[#01072E]/70 px-2 py-1 text-xs">{calibration.before}</span>
            <span className="absolute right-3 top-3 rounded bg-[#01072E]/70 px-2 py-1 text-xs">{calibration.after}</span>
          </div>
          <label className="mt-5 block">
            <span className="sr-only">Compare before and after calibration</span>
            <input type="range" min="0" max="100" value={split} onChange={(e) => setSplit(Number(e.target.value))} className="w-full accent-[#0165C5]" />
          </label>
        </Reveal>
      </div>
    </section>
  );
};

export default Calibration;
