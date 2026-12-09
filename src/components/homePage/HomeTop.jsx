import { useEffect, useState } from "react";
import Hero from "./Hero";
import OpenHouseLive from "./OpenHouseLive";
import { getOpenHouseState } from "../../config/openHouse";

/**
 * Top of the homepage.
 *
 * While the Open House is coming up or running, the countdown / LIVE box goes
 * first: that week most visitors arrive from a QR or a story, already know who
 * we are, and only want the stream. Once the event is over, the section hides
 * itself and the Hero goes back to being the first thing on the page — no
 * manual revert needed.
 */
const HomeTop = () => {
  const [now, setNow] = useState(() => Date.now());

  // Only drives the ordering, so a slow tick is plenty. The countdown itself
  // keeps its own 1s timer.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const openHouseOnTop = getOpenHouseState(now) !== "ended";

  return openHouseOnTop ? (
    <>
      <OpenHouseLive />
      <Hero />
    </>
  ) : (
    <>
      <Hero />
      <OpenHouseLive />
    </>
  );
};

export default HomeTop;
