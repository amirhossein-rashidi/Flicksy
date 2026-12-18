// A soft daily budget for the rows that imports write, so a few big imports cannot use up the whole day's write limit
// of the database (on the free plan the database stops answering until midnight UTC when the limit is passed).
//
//   importBusy(env, userId)            -> { busy: false } or { busy: true, retryAfter: seconds until midnight UTC }
//   importBudgetAdd(env, userId, rows) -> adds the rows an import just wrote to today's counts
//
// Imports are only held back when BOTH are true: all imports together have used the day's budget, and this person
// has already imported more than a small import today. So a normal person can always finish their import, and only
// big imports wait on a day when the budget is gone.
//
// Counts live in app_cache, two small rows per active day: "imp:YYYY-MM-DD" (everyone) and "imp:YYYY-MM-DD:u<id>"
// (one person). Old days are removed the first time an import runs on a new day. It is a guard, not a bill: if
// anything goes wrong in here, imports are allowed (it never blocks because of its own failure).
//
// Settings (Workers > Settings > Variables). To drop this limit, see LIMITS.md.
//   IMPORT_DAILY_WRITES   rows all imports may write per UTC day. Not set = 45000. "0" or "off" turns the guard off.
//   IMPORT_FREE_WRITES    rows one person may import per UTC day without ever being held back. Not set = 3000.

const DEFAULT_BUDGET = 45000;
const DEFAULT_FREE = 3000;

function budgetOf(env) {
  const v = env && env.IMPORT_DAILY_WRITES;
  if (v === undefined || v === null || String(v).trim() === "") return DEFAULT_BUDGET;
  const s = String(v).trim().toLowerCase();
  if (s === "off" || s === "0") return 0;
  const n = parseInt(s, 10);
  return n > 0 ? n : DEFAULT_BUDGET;
}

function freeOf(env) {
  const v = env && env.IMPORT_FREE_WRITES;
  if (v === undefined || v === null || String(v).trim() === "") return DEFAULT_FREE;
  const n = parseInt(String(v).trim(), 10);
  return n >= 0 ? n : DEFAULT_FREE;
}

function dayOf(now) {
  return new Date(now).toISOString().slice(0, 10);
}
function allKey(now) {
  return "imp:" + dayOf(now);
}
function userKey(now, userId) {
  return "imp:" + dayOf(now) + ":u" + userId;
}

function secondsToMidnight(now) {
  const d = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return Math.max(60, Math.ceil((next - now) / 1000) + 60);
}

export async function importBusy(env, userId, now) {
  const at = now === undefined ? Date.now() : now;
  try {
    const limit = budgetOf(env);
    if (!limit) return { busy: false };
    const rs = await env.DB.prepare("SELECT key, json_extract(json, '$.w') AS w FROM app_cache WHERE key IN (?1, ?2)")
      .bind(allKey(at), userKey(at, userId))
      .all();
    let usedAll = 0;
    let usedMine = 0;
    let seenToday = false;
    ((rs && rs.results) || []).forEach((r) => {
      if (r.key === allKey(at)) {
        seenToday = true;
        usedAll = Number(r.w) > 0 ? Number(r.w) : 0;
      } else if (r.key === userKey(at, userId)) {
        usedMine = Number(r.w) > 0 ? Number(r.w) : 0;
      }
    });
    if (!seenToday) {
      // first import of a new day: forget the counts of the days before
      await env.DB.prepare("DELETE FROM app_cache WHERE key LIKE 'imp:%' AND substr(key, 5, 10) < ?1").bind(dayOf(at)).run();
    }
    if (usedAll >= limit && usedMine >= freeOf(env)) return { busy: true, retryAfter: secondsToMidnight(at) };
  } catch (e) {
    // the guard failed: let the import go on
  }
  return { busy: false };
}

export async function importBudgetAdd(env, userId, rows, now) {
  const at = now === undefined ? Date.now() : now;
  try {
    if (!budgetOf(env)) return;
    const n = Math.floor(Number(rows));
    if (!(n > 0)) return;
    const upsert =
      "INSERT INTO app_cache (key, json, computed_at) VALUES (?1, json_object('w', ?2), datetime('now')) " +
      "ON CONFLICT(key) DO UPDATE SET json = json_object('w', COALESCE(json_extract(app_cache.json, '$.w'), 0) + ?2), " +
      "computed_at = datetime('now')";
    await env.DB.batch([
      env.DB.prepare(upsert).bind(allKey(at), n),
      env.DB.prepare(upsert).bind(userKey(at, userId), n),
    ]);
  } catch (e) {
    // not counted: nothing breaks
  }
}
