// Reset library (Settings > Reset library). Clears only the parts the person ticks.
//
//   POST /api/library-reset   { parts: ["tracked", "history", "ratings", "moods", "lists", "saved_lists"] }
//
// What each part clears:
//   tracked      the titles in the library and their status (this also takes their rating, mood and favorite actor)
//   history      watched episodes, watch dates, and the "watched" mark on titles (they go back to the watchlist)
//   ratings      ratings of titles and episodes
//   moods        moods and favorite actors, on titles and episodes
//   lists        the lists the person made (items and followers go with them)
//   saved_lists  other people's lists the person follows
//
// Never touched: profile, followers, comments, settings, and the badges given by hand (the user_badges table:
// team, verified, supporter...). The counting badges are worked out from the data, so they follow on their own.
// This file has no table of its own, so there is no migration.
//
// To add a part later (for example "favorites"): add a key to PARTS with its SQL, and a row in the app.

import { json } from "./util.js";

const PARTS = {
  tracked: [
    "DELETE FROM user_titles WHERE user_id = ?1",
    "DELETE FROM activities WHERE actor_id = ?1 AND type IN ('status', 'rating')",
  ],
  history: [
    "DELETE FROM episode_progress WHERE user_id = ?1",
    "DELETE FROM watch_log WHERE user_id = ?1",
    "UPDATE user_titles SET status = CASE WHEN status = 'watched' THEN 'want' ELSE status END, " +
      "started_at = NULL, finished_at = NULL, updated_at = datetime('now') " +
      "WHERE user_id = ?1 AND (status = 'watched' OR started_at IS NOT NULL OR finished_at IS NOT NULL)",
    "DELETE FROM activities WHERE actor_id = ?1 AND type = 'status'",
  ],
  ratings: [
    "UPDATE user_titles SET rating = NULL WHERE user_id = ?1 AND rating IS NOT NULL",
    "UPDATE episode_notes SET rating = NULL WHERE user_id = ?1 AND rating IS NOT NULL",
    "DELETE FROM activities WHERE actor_id = ?1 AND type = 'rating'",
  ],
  moods: [
    "UPDATE user_titles SET mood = NULL, fav_actor_id = NULL, fav_actor_name = NULL, fav_actor_photo = NULL " +
      "WHERE user_id = ?1 AND (mood IS NOT NULL OR fav_actor_id IS NOT NULL OR fav_actor_name IS NOT NULL OR fav_actor_photo IS NOT NULL)",
    "UPDATE episode_notes SET mood = NULL, fav_actor_id = NULL, fav_actor_name = NULL, fav_actor_photo = NULL " +
      "WHERE user_id = ?1 AND (mood IS NOT NULL OR fav_actor_id IS NOT NULL OR fav_actor_name IS NOT NULL OR fav_actor_photo IS NOT NULL)",
  ],
  lists: ["DELETE FROM lists WHERE owner_id = ?1"],
  saved_lists: ["DELETE FROM list_follows WHERE user_id = ?1"],
};

// After ratings or moods are cleared, episode rows with nothing left in them are removed.
const EMPTY_EPISODE_NOTES =
  "DELETE FROM episode_notes WHERE user_id = ?1 AND rating IS NULL AND mood IS NULL AND fav_actor_id IS NULL " +
  "AND fav_actor_name IS NULL AND fav_actor_photo IS NULL";

// The leaderboard counts titles and episodes, so it is worked out again after these two.
const BOARD_PARTS = ["tracked", "history"];

async function readBody(request) {
  try {
    const b = await request.json();
    return b && typeof b === "object" ? b : {};
  } catch (e) {
    return {};
  }
}

export async function handleLibraryReset(request, env, user) {
  const b = await readBody(request);
  if (!Array.isArray(b.parts) || b.parts.length === 0 || b.parts.length > 20) return json({ error: "bad_parts" }, 400);

  const want = [];
  for (const p of b.parts) {
    if (typeof p !== "string" || !Object.prototype.hasOwnProperty.call(PARTS, p)) return json({ error: "bad_parts" }, 400);
    if (want.indexOf(p) === -1) want.push(p);
  }

  // run in a fixed order, whatever order the app sent
  const order = Object.keys(PARTS).filter((k) => want.indexOf(k) !== -1);
  const batch = [];
  order.forEach((k) => PARTS[k].forEach((sql) => batch.push(env.DB.prepare(sql).bind(user.id))));
  if (order.indexOf("ratings") !== -1 || order.indexOf("moods") !== -1) {
    batch.push(env.DB.prepare(EMPTY_EPISODE_NOTES).bind(user.id));
  }
  if (order.some((k) => BOARD_PARTS.indexOf(k) !== -1)) {
    batch.push(env.DB.prepare("DELETE FROM app_cache WHERE key LIKE 'board:%'"));
  }

  await env.DB.batch(batch);
  // the person's own saved results (recap, cut, badges...) are dropped by dropAfter() in src/index.js
  return json({ ok: true, done: order });
}
