// ONE place for every limit that exists only to protect the free plan of the database.
//
// Moving to a paid plan: set the variable FLICKSY_PLAN to "paid" (Workers > Settings > Variables). That relaxes all of
// the limits below at once. To change a single number, set the variable written next to it; a variable always wins over
// the plan. Nothing else in the code needs to change.
//
// Adding a new limit anywhere in the app:
//   1. add it here, with a free value and a paid value and a one-line meaning (and its variable name),
//   2. read it in the code with limitsOf(env).name instead of writing the number there,
//   3. add a row to LIMITS.md (the list of everything we limited, with where it is used).

const PLANS = {
  free: {
    importDailyWrites: 45000, // IMPORT_DAILY_WRITES: rows all imports together may write per UTC day. 0 = no limit
    importFreeWrites: 3000,   // IMPORT_FREE_WRITES: rows one person may import per UTC day without ever being held back
    badgeCacheSeconds: 600,   // BADGE_CACHE_SECONDS: how long a person's badge counts are reused
    badgesKeptOnWrite: true,  // BADGES_KEPT_ON_WRITE: true = a change does not clear the badge counts (they just age out)
  },
  paid: {
    importDailyWrites: 0,
    importFreeWrites: 3000,
    badgeCacheSeconds: 6 * 60 * 60, // as it was before the limits
    badgesKeptOnWrite: false,       // a new badge shows at once, as it did before the limits
  },
};

// "off" is accepted for a number that means "no limit"; a bad value falls back to the plan's value
function num(raw, fallback, allowOff) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return fallback;
  const s = String(raw).trim().toLowerCase();
  if (allowOff && s === "off") return 0;
  const n = parseInt(s, 10);
  return n >= 0 && /^\d+$/.test(s) ? n : fallback;
}
function flag(raw, fallback) {
  if (raw === undefined || raw === null || String(raw).trim() === "") return fallback;
  const s = String(raw).trim().toLowerCase();
  if (s === "true" || s === "1" || s === "yes") return true;
  if (s === "false" || s === "0" || s === "no") return false;
  return fallback;
}

export function planOf(env) {
  return env && String(env.FLICKSY_PLAN || "").trim().toLowerCase() === "paid" ? "paid" : "free";
}

export function limitsOf(env) {
  const base = PLANS[planOf(env)];
  const e = env || {};
  return {
    plan: planOf(env),
    importDailyWrites: num(e.IMPORT_DAILY_WRITES, base.importDailyWrites, true),
    importFreeWrites: num(e.IMPORT_FREE_WRITES, base.importFreeWrites, false),
    badgeCacheSeconds: Math.max(1, num(e.BADGE_CACHE_SECONDS, base.badgeCacheSeconds, false)),
    badgesKeptOnWrite: flag(e.BADGES_KEPT_ON_WRITE, base.badgesKeptOnWrite),
  };
}
