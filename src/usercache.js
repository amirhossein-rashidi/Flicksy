// Saved results of heavy per-person calculations (table user_cache, migration 24).
// Everything here fails quietly: if the table is missing or a query fails, the caller simply works the result out again.
//
//   cacheGet(env, userId, kind, maxAgeSeconds)  -> the saved value, or null when there is none or it is too old
//   cachePut(env, userId, kind, value)          -> saves it (replacing the old one)
//   cacheDrop(env, userId)                      -> forgets everything saved for that person
//   dropAfter(env, user, pending)               -> waits for a handler's response and, if it worked, forgets the person's saved results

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

export async function cacheDrop(env, userId) {
  try {
    await env.DB.prepare("DELETE FROM user_cache WHERE user_id = ?1").bind(userId).run();
  } catch (e) {
    // nothing saved, or the table is missing
  }
}

export async function dropAfter(env, user, pending) {
  const res = await pending;
  if (res && res.status < 400) await cacheDrop(env, user.id);
  return res;
}
