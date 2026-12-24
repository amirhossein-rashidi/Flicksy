// Saved results of heavy per-person calculations (table user_cache, migration 24).
// Everything here fails quietly: if the table is missing or a query fails, the caller simply works the result out again.
//
//   cacheGet(env, userId, kind, maxAgeSeconds)  -> the saved value, or null when there is none or it is too old
//   cachePut(env, userId, kind, value)          -> saves it (replacing the old one)
//   cacheDrop(env, userId, keepBadges, keepProfileCounts)
//                                               -> forgets everything saved for that person; with keepBadges the badge counts stay
//                                                  (they are the heaviest to work out and simply expire after 10 minutes, see badges.js),
//                                                  with keepProfileCounts the movie / series / episode numbers of the profile stay
//   dropAfter(env, user, pending, everything, keepProfileCounts)
//                                               -> waits for a handler's response and, if it worked, forgets the person's saved results.
//                                                  The badge counts are kept while limits.js says so (badgesKeptOnWrite, on the free plan),
//                                                  unless everything is true (use that for reset and import).
//                                                  keepProfileCounts is only for writes that cannot change those numbers (comments,
//                                                  lists) or that keep them right themselves (episodes.js)
//   appCacheGet(env, key, maxAgeSeconds)        -> like cacheGet, for results that are the same for everybody (table app_cache, migration 25)
//   appCachePut(env, key, value)                -> like cachePut, for the same kind of results

import { limitsOf } from "./limits.js";

export async function cacheGet(env, userId, kind, maxAgeSeconds) {
  try {
    const row = await env.DB.prepare(
      "SELECT json FROM user_cache WHERE user_id = ?1 AND kind = ?2 AND computed_at > datetime('now', ?3)"
    )
      .bind(userId, kind, "-" + Math.max(1, Math.floor(maxAgeSeconds)) + " seconds")
      .first();
    return row ? JSON.parse(row.json) : null;
  } catch (e) {
    return null;
  }
}

export async function cachePut(env, userId, kind, value) {
  try {
    await env.DB.prepare(
      "INSERT OR REPLACE INTO user_cache (user_id, kind, json, computed_at) VALUES (?1, ?2, ?3, datetime('now'))"
    )
      .bind(userId, kind, JSON.stringify(value))
      .run();
  } catch (e) {
    // not saved: it will be worked out again next time
  }
}

export async function cacheDrop(env, userId, keepBadges, keepProfileCounts) {
  try {
    let sql = "DELETE FROM user_cache WHERE user_id = ?1";
    if (keepBadges) sql += " AND kind <> 'badges'";
    if (keepProfileCounts) sql += " AND kind <> 'profilecounts'";
    await env.DB.prepare(sql).bind(userId).run();
  } catch (e) {
    // nothing saved, or the table is missing
  }
}

export async function dropAfter(env, user, pending, everything, keepProfileCounts) {
  const res = await pending;
  if (res && res.status < 400) await cacheDrop(env, user.id, !everything && limitsOf(env).badgesKeptOnWrite, !everything && keepProfileCounts);
  return res;
}

export async function appCacheGet(env, key, maxAgeSeconds) {
  try {
    const row = await env.DB.prepare("SELECT json FROM app_cache WHERE key = ?1 AND computed_at > datetime('now', ?2)")
      .bind(key, "-" + Math.max(1, Math.floor(maxAgeSeconds)) + " seconds")
      .first();
    return row ? JSON.parse(row.json) : null;
  } catch (e) {
    return null;
  }
}

export async function appCachePut(env, key, value) {
  try {
    await env.DB.prepare("INSERT OR REPLACE INTO app_cache (key, json, computed_at) VALUES (?1, ?2, datetime('now'))")
      .bind(key, JSON.stringify(value))
      .run();
  } catch (e) {
    // not saved: it will be worked out again next time
  }
}
