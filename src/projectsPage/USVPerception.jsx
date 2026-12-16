import Hero from "../components/perceptionPage/Hero";
import Pipeline from "../components/perceptionPage/Pipeline";
import Classes from "../components/perceptionPage/Classes";
import Calibration from "../components/perceptionPage/Calibration";
import SimProfiles from "../components/perceptionPage/SimProfiles";
import OpenSource from "../components/perceptionPage/OpenSource";
import { PAGE_FONTS } from "../components/perceptionPage/theme";

// USV perception page: follows one camera frame through the vision stack.
const USVPerception = () => (
  <div className={`bg-[#01072E] ${PAGE_FONTS}`}>
    <Hero />
    <Pipeline />
    <Classes />
    <Calibration />
    <SimProfiles />
    <OpenSource />
  </div>
);

export default USVPerception;
