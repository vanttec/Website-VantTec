import boatFlat from "../../assets/perception/boat-side-flat.webp";

// The top of the boat after the video: the side render, cut 62% down, just
// under the tops of the two pontoons (the back one starts 52% down the
// render, the front one 59%), so a thin strip of each shows. The navy
// section that follows starts at the cut, like water.
// The cut box has the render's width over 0.62 of its height (1275 / 283).
// On desktop the render is as wide as the page column, so the bow lines up
// with the overview text and the stern with the video's right side. On a
// phone it is 1.6 columns wide with the LiDAR (38.8% across) in the middle,
// and the rest of the boat runs off the right edge.
const BoatCloseup = () => (
  <div className="relative aspect-[1275/453] md:aspect-[1275/283]">
    <img
      src={boatFlat}
      alt="The top of the V-TEC S-IV: the LiDAR, the camera and the electronics box"
      loading="lazy"
      decoding="async"
      className="absolute left-[-12%] top-0 w-[160%] max-w-none md:left-0 md:w-full"
    />
  </div>
);

export default BoatCloseup;
