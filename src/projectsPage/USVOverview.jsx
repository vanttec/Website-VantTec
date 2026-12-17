import { useEffect } from "react";
import Hero from "../components/perceptionPage/Hero";
import PerceptionSection from "../components/perceptionPage/PerceptionSection";
import { DEFAULT_FONTS, PAGE_FONTS, fontVars } from "../components/perceptionPage/theme";

// The overview page of the boat project: the hero, the video, and one
// section for each system. Perception is the first one. The page keeps the
// /Boat/perception route until the team approves it as the overview (see
// PERCEPTION_PAGE in content.js).
const USVOverview = () => {
  // The router keeps the scroll position, so the page starts at its top,
  // where the hero intro plays.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className={`bg-[#01072E] ${PAGE_FONTS}`} style={fontVars(DEFAULT_FONTS)}>
      <Hero />
      <PerceptionSection />
    </div>
  );
};

export default USVOverview;
