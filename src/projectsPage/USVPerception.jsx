import { useEffect } from "react";
import PerceptionHeader from "../components/perceptionPage/PerceptionHeader";
import Pipeline from "../components/perceptionPage/Pipeline";
import Classes from "../components/perceptionPage/Classes";
import Calibration from "../components/perceptionPage/Calibration";
import SimProfiles from "../components/perceptionPage/SimProfiles";
import OpenSource from "../components/perceptionPage/OpenSource";
import { DEFAULT_FONTS, PAGE_FONTS, fontVars } from "../components/perceptionPage/theme";

// The perception page of the boat: follows one camera frame through the
// vision stack. The overview links here from its Perception card.
const USVPerception = () => {
  // The router keeps the scroll position, so the page starts at its top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className={`bg-[#01072E] ${PAGE_FONTS}`} style={fontVars(DEFAULT_FONTS)}>
      <PerceptionHeader />
      <Pipeline />
      <Classes />
      <Calibration />
      <SimProfiles />
      <OpenSource />
    </div>
  );
};

export default USVPerception;
