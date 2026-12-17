// A soft daily budget for the rows that imports write, so a few big imports cannot use up the whole day's write limit
// of the database (on the free plan the database stops answering until midnight UTC when the limit is passed).
//
//   importBusy(env)            -> { busy: false } or { busy: true, retryAfter: seconds until midnight UTC }
//   importBudgetAdd(env, rows) -> adds the rows an import just wrote to today's count
//
// The count is one small row per day in app_cache (key "imp:YYYY-MM-DD"). It is a guard, not a bill: if anything
// goes wrong in here, imports are allowed (it never blocks because of its own failure).
//
// Setting: the variable IMPORT_DAILY_WRITES (Workers > Settings > Variables). Not set = 45000 rows a day.
//   "0" or "off" turns the guard off, for example after moving to a paid plan.

const DEFAULT_BUDGET = 45000;

function limitOf(env) {
  const v = env && env.IMPORT_DAILY_WRITES;
  if (v === undefined || v === null || String(v).trim() === "") return DEFAULT_BUDGET;
  const s = String(v).trim().toLowerCase();
  if (s === "off" || s === "0") return 0;
  const n = parseInt(s, 10);
  return n > 0 ? n : DEFAULT_BUDGET;
}

function dayKey(now) {
  return "imp:" + new Date(now).toISOString().slice(0, 10);
}

function secondsToMidnight(now) {
  const d = new Date(now);
  const next = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return Math.max(60, Math.ceil((next - now) / 1000) + 60);
}

export async function importBusy(env, now) {
  const at = now === undefined ? Date.now() : now;
  try {
    const limit = limitOf(env);
    if (!limit) return { busy: false };
    const row = await env.DB.prepare("SELECT json_extract(json, '$.w') AS w FROM app_cache WHERE key = ?1").bind(dayKey(at)).first();
    const used = row && Number(row.w) > 0 ? Number(row.w) : 0;
    if (used >= limit) return { busy: true, retryAfter: secondsToMidnight(at) };
  } catch (e) {
    // the guard failed: let the import go on
  }
  return { busy: false };
}

export async function importBudgetAdd(env, rows, now) {
  const at = now === undefined ? Date.now() : now;
  try {
    if (!limitOf(env)) return;
    const n = Math.floor(Number(rows));
    if (!(n > 0)) return;
    await env.DB.prepare(
      "INSERT INTO app_cache (key, json, computed_at) VALUES (?1, json_object('w', ?2), datetime('now')) " +
        "ON CONFLICT(key) DO UPDATE SET json = json_object('w', COALESCE(json_extract(app_cache.json, '$.w'), 0) + ?2), " +
        "computed_at = datetime('now')"
    )
      .bind(dayKey(at), n)
      .run();
  } catch (e) {
    // not counted: nothing breaks
  }
}
