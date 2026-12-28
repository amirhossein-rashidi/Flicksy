// GET /api/profile-titles?id=<public_id>&kind=movies|series&limit=10&offset=0
// -> { items: [...], more: bool, locked: bool }
// The movies / series shelves on a profile (and the "see all" page behind them).
//   movies = status watched; series = status watched or watching. Newest activity first.
// Same privacy as the profile lists: a private profile is shown only to the owner and accepted followers.

import { json } from "./util.js";
import { TMDB_IMG, posterSql, tmdbGet } from "./tmdb.js";
import { cleanPublicId } from "./social.js";

const KINDS = {
  movies: { type: "movie", statuses: ["watched"] },
  series: { type: "tv", statuses: ["watched", "watching"] },
};

// Sets items[i].progress = { watched, total, ended } for series: the profile owner's watched episodes,
// the episodes aired so far (specials excluded), and whether TMDB says no more seasons will come.
async function addProgress(env, ownerId, rows, items) {
  if (!env.TMDB_TOKEN) return;
  try {
    const ids = rows.map((r) => r.title_id);
    const found = await env.DB.prepare(
      "SELECT title_id, COUNT(*) AS n FROM episode_progress WHERE user_id = ?1 AND season_number >= 1 " +
        "AND title_id IN (" + ids.map((x, i) => "?" + (i + 2)).join(",") + ") GROUP BY title_id"
    )
      .bind(ownerId, ...ids)
      .all();
    const seen = new Map((found.results || []).map((r) => [r.title_id, r.n]));
    await Promise.all(
      rows.map(async (r, i) => {
        try {
          const res = await tmdbGet(env, "/tv/" + r.tmdb_id + "?language=en-US", 6 * 60 * 60);
          if (!res.data) return;
          const total = airedCount(res.data);
          if (!total) return;
          let watched = seen.get(r.title_id) || 0;
          // marked as watched as a whole, without single episodes
          if (!watched && r.status === "watched") watched = total;
          const ended = res.data.status === "Ended" || res.data.status === "Canceled";
          items[i].progress = { watched: Math.min(watched, total), total: total, ended: ended };
        } catch (e) {
          // no bar for this one
        }
      })
    );
  } catch (e) {
    // the shelf still works without bars
  }
}

function airedCount(show) {
  const seasons = (show.seasons || []).filter((s) => s.season_number >= 1 && s.episode_count > 0);
  const last = show.last_episode_to_air;
  if (!last || !(last.season_number >= 1)) return seasons.reduce((sum, s) => sum + s.episode_count, 0);
  return seasons.reduce((sum, s) => {
    if (s.season_number < last.season_number) return sum + s.episode_count;
    // some shows number episodes across all seasons, so never count more than the season holds
    if (s.season_number === last.season_number) return sum + Math.min(last.episode_number, s.episode_count);
    return sum;
  }, 0);
}

export async function handleProfileTitles(url, env, user) {
  const pid = cleanPublicId(url.searchParams.get("id"));
  const kind = KINDS[url.searchParams.get("kind") || ""];
  if (!pid || !kind) return json({ error: "bad_request" }, 400);
  const limit = Math.min(Math.max(parseInt(url.searchParams.get("limit") || "10", 10) || 10, 1), 60);
  const offset = Math.min(Math.max(parseInt(url.searchParams.get("offset") || "0", 10) || 0, 0), 2000);

  const target = await env.DB.prepare("SELECT id, is_private FROM users WHERE public_id = ?1").bind(pid).first();
  if (!target) return json({ error: "not_found" }, 404);

  let canSee = target.id === user.id || target.is_private !== 1;
  if (!canSee) {
    const f = await env.DB.prepare("SELECT status FROM follows WHERE follower_id = ?1 AND followed_id = ?2")
      .bind(user.id, target.id)
      .first();
    canSee = !!f && f.status === "accepted";
  }
  if (!canSee) return json({ items: [], more: false, locked: true });

  // one ordered read per status (each follows the user_titles index), merged here
  const need = offset + limit + 1;
  const sql =
    "SELECT ut.id AS ut_id, ut.title_id, ut.status, ut.last_activity_at AS at, t.tmdb_id, t.media_type, t.title, t.title_fa, t.year, " +
    posterSql(user) + " AS poster_path, t.tmdb_rating " +
    "FROM user_titles ut JOIN titles t ON t.id = ut.title_id " +
    "WHERE ut.user_id = ?1 AND ut.status = ?2 AND t.media_type = ?3 " +
    "ORDER BY ut.last_activity_at DESC, ut.id DESC LIMIT " + need;
  const parts = await env.DB.batch(kind.statuses.map((s) => env.DB.prepare(sql).bind(target.id, s, kind.type)));
  const rows = [];
  for (const p of parts) for (const r of p.results || []) rows.push(r);
  rows.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : b.ut_id - a.ut_id));

  const page = rows.slice(offset, offset + limit);
  const items = page.map((r) => ({
    tmdb_id: r.tmdb_id,
    media_type: r.media_type,
    title: r.title_fa || r.title,
    original_title: r.title,
    title_en: r.title,
    title_fa: r.title_fa || null,
    year: r.year,
    poster: r.poster_path ? TMDB_IMG + r.poster_path : null,
    rating: typeof r.tmdb_rating === "number" && r.tmdb_rating > 0 ? Math.round(r.tmdb_rating * 10) / 10 : null,
  }));
  // progress bars are only for the short shelf row: the "see all" page would need too many TMDB requests
  if (kind.type === "tv" && limit <= 12 && page.length) await addProgress(env, target.id, page, items);

  return json({ items: items, more: rows.length > offset + limit, locked: false });
}
