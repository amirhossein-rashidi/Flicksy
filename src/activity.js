// Activity tab: the feed of people you follow, and the leaderboard.
// Read-only. Other people are identified only by their Flicksy ID (public_id).
// Privacy rules used here:
//  - the feed shows only accepted follows whose "show my activity" switch is on
//  - the leaderboard shows everybody (private profiles too: you can tap them, a private one asks you to send a follow request)

import { json } from "./util.js";
import { TMDB_IMG, posterSql } from "./tmdb.js";
import { primaryBadgesFor } from "./badges.js";
import { appCacheGet, appCachePut } from "./usercache.js";

const FEED_PAGE = 30;
const BOARD_SIZE = 50;
const BOARD_CACHE_SECONDS = 60 * 60; // the board is worked out at most once an hour for everybody

function person(r) {
  return {
    public_id: r.public_id,
    display_name: r.display_name,
    username: r.username || null,
    photo_url: r.photo_url || null,
  };
}

// GET /api/feed?before=<id>
// -> { items: [{ id, type, value, at, person, title, list }], next }
export async function handleFeed(url, env, user) {
  const before = parseInt(url.searchParams.get("before") || "0", 10);
  const beforeId = Number.isInteger(before) && before > 0 ? before : 2147483647;

  const rows = await env.DB.prepare(
    "SELECT a.id, a.type, a.value, a.created_at, " +
      "u.public_id, u.display_name, CASE WHEN u.username_visible = 1 THEN u.username END AS username, u.photo_url, " +
      "t.tmdb_id, t.media_type, t.title, t.title_fa, t.year, " + posterSql(user) + " AS poster_path, " +
      "l.title AS list_title, l.share_code AS list_code " +
      "FROM activities a " +
      "JOIN follows f ON f.followed_id = a.actor_id AND f.follower_id = ?1 AND f.status = 'accepted' " +
      "JOIN users u ON u.id = a.actor_id " +
      "LEFT JOIN titles t ON t.id = a.title_id " +
      "LEFT JOIN lists l ON l.id = a.list_id " +
      "WHERE u.activity_visible = 1 " +
      "AND a.visibility IN ('public', 'followers') " +
      "AND (a.list_id IS NULL OR l.visibility = 'public') " +
      "AND a.id < ?2 " +
      "ORDER BY a.id DESC LIMIT " + (FEED_PAGE + 1)
  )
    .bind(user.id, beforeId)
    .all();

  const all = rows.results || [];
  const page = all.slice(0, FEED_PAGE);
  const items = page.map((r) => ({
    id: r.id,
    type: r.type,
    value: r.value || null,
    at: r.created_at,
    person: person(r),
    title: r.tmdb_id
      ? {
          tmdb_id: r.tmdb_id,
          media_type: r.media_type,
          title: r.title_fa || r.title,
          title_en: r.title,
          title_fa: r.title_fa || null,
          year: r.year,
          poster: r.poster_path ? TMDB_IMG + r.poster_path : null,
        }
      : null,
    list: r.list_code ? { title: r.list_title, share_code: r.list_code } : null,
  }));

  const followingCount = await env.DB.prepare(
    "SELECT COUNT(*) AS n FROM follows WHERE follower_id = ?1 AND status = 'accepted'"
  )
    .bind(user.id)
    .first();

  return json({
    items: items,
    next: all.length > FEED_PAGE && page.length ? page[page.length - 1].id : null,
    following: (followingCount && followingCount.n) || 0,
  });
}

// GET /api/leaderboard?kind=movies|episodes
// -> { kind, rows: [{ rank, person (with .badge = main badge id or null), value, followers, relation, is_me }] }
// Counting everybody's titles is the most expensive thing the app does, so the top of the board is worked out
// once an hour for all people together (table app_cache). Only "relation" (do you follow them) is looked up per viewer.
export async function handleLeaderboard(url, env, user) {
  const kind = url.searchParams.get("kind") === "episodes" ? "episodes" : "movies";
  const cacheKey = "board:" + kind;

  const saved = await appCacheGet(env, cacheKey, BOARD_CACHE_SECONDS);
  let board = saved && saved.v === 1 && Array.isArray(saved.rows) ? saved.rows : null;

  if (!board) {
    const source =
      kind === "movies"
        ? "SELECT ut.user_id AS uid, COUNT(*) AS n FROM user_titles ut " +
          "JOIN titles t ON t.id = ut.title_id " +
          "WHERE t.media_type = 'movie' AND ut.status = 'watched' GROUP BY ut.user_id"
        : "SELECT ep.user_id AS uid, COUNT(*) AS n FROM episode_progress ep " +
          "WHERE ep.season_number >= 1 GROUP BY ep.user_id";

    const rows = await env.DB.prepare(
      "SELECT u.id AS uid, u.public_id, u.display_name, CASE WHEN u.username_visible = 1 THEN u.username END AS username, u.photo_url, c.n AS n, " +
        "(SELECT COUNT(*) FROM follows x WHERE x.followed_id = u.id AND x.status = 'accepted') AS followers " +
        "FROM (" + source + ") c " +
        "JOIN users u ON u.id = c.uid " +
        "ORDER BY c.n DESC, u.id ASC LIMIT " + BOARD_SIZE
    ).all();

    const found = rows.results || [];
    const badgeOf = await primaryBadgesFor(env, found.map((r) => r.uid));
    board = found.map((r) => ({
      uid: r.uid,
      person: Object.assign(person(r), { badge: badgeOf.get(r.uid) || null }),
      value: r.n,
      followers: r.followers || 0,
    }));
    await appCachePut(env, cacheKey, { v: 1, rows: board });
  }

  // what this viewer follows among the people on the board (one small query)
  const status = new Map();
  if (board.length) {
    const ids = board.map((r) => r.uid);
    const rel = await env.DB.prepare(
      "SELECT followed_id, status FROM follows WHERE follower_id = ?1 AND followed_id IN (" + ids.map((_, i) => "?" + (i + 2)).join(",") + ")"
    )
      .bind(user.id, ...ids)
      .all();
    (rel.results || []).forEach((r) => status.set(r.followed_id, r.status));
  }

  const list = board.map((r, i) => {
    const st = status.get(r.uid);
    return {
      rank: i + 1,
      person: r.person,
      value: r.value,
      followers: r.followers,
      relation: r.uid === user.id ? "self" : st === "accepted" ? "following" : st ? "requested" : "none",
      is_me: r.uid === user.id,
    };
  });

  return json({ kind: kind, rows: list });
}
