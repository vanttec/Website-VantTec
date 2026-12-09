// Single source of truth for the Winter Open House section and for the
// homepage ordering while the event is near.
// Everything the section needs lives here so nobody has to dig through components.
export const OPEN_HOUSE = {
  start: "2026-12-09T16:30:00-06:00", // Wed Dec 9, 4:30 PM Monterrey (UTC-6)
  end: "2026-12-09T18:00:00-06:00", // 6:00 PM

  // The scheduled stream. Shows YouTube's waiting screen before it starts and
  // stays up as the replay afterwards.
  youtubeUrl: "https://www.youtube.com/live/K2yrHP7LyK4",

  // Used ONLY while live. The channel's /live URL always resolves to whatever
  // is actually streaming right now, so it still works if OBS ends up
  // publishing under a different video id than the scheduled one (which
  // happens when OBS streams with the channel's default key instead of being
  // bound to the scheduled broadcast). Set to null to just use youtubeUrl.
  liveUrl: "https://www.youtube.com/@vanttecmty/live",

  // "countdown" | "live" | "ended" forces a state for testing or if the stream
  // runs late. null = decide automatically from the clock.
  // MUST be null before merging.
  forceState: null,

  // What happens after 6:00 PM.
  // "hide"   → the section disappears
  // "replay" → the box stays, badge becomes "WATCH THE REPLAY" (same link)
  afterEvent: "hide",
};

const START = new Date(OPEN_HOUSE.start).getTime();
const END = new Date(OPEN_HOUSE.end).getTime();

// "countdown" | "live" | "ended" — shared by the section and by the homepage
// ordering so they can never disagree.
export function getOpenHouseState(now) {
  if (OPEN_HOUSE.forceState) return OPEN_HOUSE.forceState;
  if (now < START) return "countdown";
  if (now < END) return "live";
  return "ended";
}
