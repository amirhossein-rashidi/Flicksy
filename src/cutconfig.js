// The Director's Cut: all the knobs in one place. Nothing here is tied to one year, so next year needs no code change.
// The year itself comes with each request (/api/cut?year=2026), and the days when the banner shows live in public/cut.js.

export const FIRST_YEAR = 2000; // the oldest year that can be asked for
export const MIN_TITLES = 10; // fewer dated titles in the year -> the "still in production" card instead of the cut
export const MIN_RATED = 3; // fewer rated titles -> Top Five falls back to the most-watched titles
export const MIN_PEAK_VOTES = 15; // fewer hour "votes" than this -> no peak hour (the busiest weekday is used instead)
export const MIN_PERCENTILE_USERS = 20; // fewer people than this in the year -> no percentile
export const GLOBAL_TTL_HOURS = 12; // how long the all-users comparison is reused before it is rebuilt
export const MOVIE_MIN = 100; // minutes counted for a movie without a runtime
export const EPISODE_MIN = 40; // minutes counted for an episode without a runtime
export const BINGE_MIN = 3; // fewest episodes of one show in one day that still counts as a binge
export const BINGE_TYPE = 10; // episodes of one show in a day that make someone "The Marathoner"

// ---- the message that goes to people (src/cutdm.js) ----
export const DM_YEAR = 2026; // which year's cut the message is about
export const DM_MODE = "live"; // "off" = nobody gets anything (the /cutdm test command still works); "live" = send to everyone who qualifies
export const DM_SEND_AFTER = "2026-12-22T00:00:00Z"; // nothing goes out before this moment (already past: sending starts as soon as this is deployed)
export const DM_BATCH = 4; // people handled per minute (the free plan allows about 50 requests per run, each person needs about 7)
export const DM_PREVIEW_IDS = []; // Telegram ids allowed to use /cutdm. Empty list = everyone (they only ever get their own message)
