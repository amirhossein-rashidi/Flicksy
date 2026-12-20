// Keeps "Export my data" gentle on the free plan: one person can export a few times per hour (EXPORTS_PER_HOUR in
// src/limits.js, 5 on the free plan, off on your own server). Over the limit the person gets a friendly "try again in
// N minutes" instead of an error, and a send that failed does not use up a try.
//
// The count lives in memory (no database work at all). Cloudflare may run several copies of the Worker, so it is
// approximate, like the request limits in src/ratelimit.js.

import { limitsOf } from "./limits.js";

const HOUR_MS = 60 * 60 * 1000;
const tries = new Map(); // user id -> times (ms) of the exports of the last hour

function prune(now) {
  for (const [id, list] of tries) {
    if (!list.length || now - list[list.length - 1] >= HOUR_MS) tries.delete(id);
  }
}

// { ok: true } and the try is counted, or { ok: false, retryAfter: seconds }
export function exportCheck(env, userId, now) {
  const t = now === undefined ? Date.now() : now;
  const max = limitsOf(env).exportsPerHour;
  if (!max) return { ok: true };

  const list = (tries.get(userId) || []).filter((x) => t - x < HOUR_MS);
  if (list.length >= max) {
    tries.set(userId, list);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((list[0] + HOUR_MS - t) / 1000)) };
  }
  list.push(t);
  tries.set(userId, list);
  if (tries.size > 5000) prune(t);
  return { ok: true };
}

// the send failed: give the try back
export function exportRefund(userId) {
  const list = tries.get(userId);
  if (list && list.length) list.pop();
}

// for tests
export function exportGuardReset() {
  tries.clear();
}
