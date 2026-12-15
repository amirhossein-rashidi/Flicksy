// The Director's Cut: one person's year in film and series, for the nine story cards.
//   GET /api/cut?year=2026&tz=210
// year = the calendar year (Jan 1 - Dec 31); tz = minutes the phone's clock is ahead of UTC (Iran: 210).
// The heavy counting is done in SQL (the Worker only has 10 ms of CPU), then a few small steps put the answer together.
// Answer: { status: "ok", ... } with a block per card, or { status: "not_enough_data", ... } for a quiet year.
// The "people" card needs actor and director data we do not store yet, so "people" is null for now (the cards skip it).
// Copy (headlines, sentences) is written by the app; this file only sends facts, so adding languages later is easy.
// Ratings stay on Flicksy's own 1-10 scale (rating and avg_rating are out of 10), the same as everywhere else in the app.

import { json } from "./util.js";
import * as C from "./cutconfig.js";
import { cacheGet, cachePut } from "./usercache.js";

const IMG = "https://image.tmdb.org/t/p/w500";
const IMG_BIG = "https://image.tmdb.org/t/p/w780";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Every watch of the year, one row each: movies by their watch date, episodes by the time they were marked (moved to the phone's clock).
// ?1 user, ?2 first day, ?3 last day, ?4 clock shift such as "+210 minutes".
const W =
  "WITH w AS (" +
  "SELECT wl.title_id AS tid, wl.watched_on AS day, NULL AS hour, NULL AS mk, 0 AS ep, NULL AS season, COALESCE(t.runtime, " + C.MOVIE_MIN + ") AS mins " +
  "FROM watch_log wl JOIN titles t ON t.id = wl.title_id " +
  "WHERE wl.user_id = ?1 AND t.media_type = 'movie' AND wl.watched_on >= ?2 AND wl.watched_on <= ?3 " +
  "UNION ALL " +
  "SELECT ep.title_id, date(ep.watched_at, ?4), CAST(strftime('%H', ep.watched_at, ?4) AS INTEGER), strftime('%H%M', ep.watched_at, ?4), 1, ep.season_number, COALESCE(t.runtime, " + C.EPISODE_MIN + ") " +
  "FROM episode_progress ep JOIN titles t ON t.id = ep.title_id " +
  "WHERE ep.user_id = ?1 AND ep.season_number >= 1 AND date(ep.watched_at, ?4) >= ?2 AND date(ep.watched_at, ?4) <= ?3" +
  ") ";

const TITLE_COLS = "t.id AS tid, t.title, t.media_type, t.year, t.poster_path";

// Each entry: [sql, number of ? parameters it uses]. Order matters: the answer is read back by position.
const QUERIES = [
  /* 0 totals */ [W + "SELECT COUNT(DISTINCT tid) AS titles, COUNT(DISTINCT CASE WHEN ep = 0 THEN tid END) AS films, COUNT(DISTINCT CASE WHEN ep = 1 THEN tid END) AS series, " +
    "COALESCE(SUM(ep), 0) AS episodes, COALESCE(SUM(mins), 0) AS minutes, COALESCE(SUM(CASE WHEN ep = 1 THEN mins END), 0) AS series_minutes, COUNT(DISTINCT day) AS active_days FROM w", 4],
  /* 1 months */ [W + "SELECT CAST(substr(day, 6, 2) AS INTEGER) AS m, COUNT(DISTINCT tid) AS n FROM w GROUP BY m", 4],
  /* 2 genres (films and series together, each title once per genre) */ [W + "SELECT g, n, SUM(n) OVER () AS total FROM (" +
    "SELECT j.value AS g, COUNT(*) AS n FROM (SELECT DISTINCT tid FROM w) d JOIN titles t ON t.id = d.tid " +
    "JOIN json_each(CASE WHEN json_valid(t.genres) THEN t.genres ELSE '[]' END) j WHERE j.type = 'text' GROUP BY j.value) ORDER BY n DESC, g LIMIT 6", 4],
  /* 3 favourite decade */ [W + "SELECT (t.year / 10) * 10 AS dec, COUNT(*) AS n FROM (SELECT DISTINCT tid FROM w) d JOIN titles t ON t.id = d.tid " +
    "WHERE t.year IS NOT NULL AND t.year > 1880 GROUP BY dec ORDER BY n DESC, dec DESC LIMIT 1", 4],
  /* 4 peak hour (one vote per show, day and hour, so ticking a whole season at once counts once) */ [W + "SELECT hour, n, SUM(n) OVER () AS total FROM (" +
    "SELECT hour, COUNT(*) AS n FROM (SELECT DISTINCT tid, day, hour FROM w WHERE ep = 1) GROUP BY hour) ORDER BY n DESC, hour LIMIT 1", 4],
  /* 5 busiest weekday */ [W + "SELECT CAST(strftime('%w', day) AS INTEGER) AS wd, COUNT(DISTINCT tid || '-' || day) AS n FROM w GROUP BY wd ORDER BY n DESC, wd LIMIT 1", 4],
  /* 6 longest streak of days in a row */ [W + "SELECT COUNT(*) AS len FROM (SELECT julianday(day) - ROW_NUMBER() OVER (ORDER BY day) AS grp FROM (SELECT DISTINCT day FROM w)) GROUP BY grp ORDER BY len DESC LIMIT 1", 4],
  /* 7 most-watched titles */ [W + "SELECT " + TITLE_COLS + ", t.runtime, SUM(w.mins) AS minutes, SUM(w.ep) AS episodes, COUNT(DISTINCT w.season) AS seasons, MAX(w.day) AS last_day, ut.rating AS rating " +
    "FROM w JOIN titles t ON t.id = w.tid LEFT JOIN user_titles ut ON ut.user_id = ?1 AND ut.title_id = w.tid GROUP BY w.tid ORDER BY minutes DESC, w.tid LIMIT 12", 4],
  /* 8 best-rated titles of the year (+ how many were rated, their average) */ [W + "SELECT " + TITLE_COLS + ", SUM(w.ep) AS episodes, COUNT(DISTINCT w.season) AS seasons, MAX(w.day) AS last_day, ut.rating AS rating, " +
    "COUNT(*) OVER () AS rated_n, AVG(ut.rating) OVER () AS rated_avg " +
    "FROM w JOIN titles t ON t.id = w.tid JOIN user_titles ut ON ut.user_id = ?1 AND ut.title_id = w.tid WHERE ut.rating IS NOT NULL " +
    "GROUP BY w.tid ORDER BY ut.rating DESC, last_day DESC, w.tid LIMIT 5", 4],
  /* 9 first title of the year */ [W + "SELECT " + TITLE_COLS + ", w.day FROM w JOIN titles t ON t.id = w.tid ORDER BY w.day, w.ep, w.tid LIMIT 1", 4],
  /* 10 biggest binge (distinct minutes, so a whole season ticked at once is not a binge) */ [W + "SELECT " + TITLE_COLS + ", w.day, COUNT(DISTINCT w.mk) AS n " +
    "FROM w JOIN titles t ON t.id = w.tid WHERE w.ep = 1 GROUP BY w.tid, w.day ORDER BY n DESC, w.day LIMIT 1", 4],
  /* 11 series finished this year */ ["SELECT " + TITLE_COLS + ", substr(ut.finished_at, 1, 10) AS day FROM user_titles ut JOIN titles t ON t.id = ut.title_id " +
    "WHERE ut.user_id = ?1 AND t.media_type = 'tv' AND ut.status = 'watched' AND ut.finished_at IS NOT NULL AND substr(ut.finished_at, 1, 10) >= ?2 AND substr(ut.finished_at, 1, 10) <= ?3 " +
    "ORDER BY ut.finished_at DESC LIMIT 1", 3],
  /* 12 most rewatched */ ["SELECT " + TITLE_COLS + ", COUNT(*) AS n FROM watch_log wl JOIN titles t ON t.id = wl.title_id " +
    "WHERE wl.user_id = ?1 AND wl.watched_on >= ?2 AND wl.watched_on <= ?3 GROUP BY wl.title_id ORDER BY n DESC, wl.title_id LIMIT 1", 3],
  /* 13 last perfect score */ ["SELECT " + TITLE_COLS + ", substr(ut.updated_at, 1, 10) AS day FROM user_titles ut JOIN titles t ON t.id = ut.title_id " +
    "WHERE ut.user_id = ?1 AND ut.rating = 10 AND substr(ut.updated_at, 1, 10) >= ?2 AND substr(ut.updated_at, 1, 10) <= ?3 ORDER BY ut.updated_at DESC LIMIT 1", 3],
  /* 14 longest film */ [W + "SELECT " + TITLE_COLS + ", t.runtime FROM w JOIN titles t ON t.id = w.tid WHERE w.ep = 0 AND t.runtime IS NOT NULL ORDER BY t.runtime DESC, t.id LIMIT 1", 4],
  /* 15 films marked watched without any date (all time) */ ["SELECT COUNT(*) AS n FROM user_titles ut JOIN titles t ON t.id = ut.title_id " +
    "WHERE ut.user_id = ?1 AND ut.status = 'watched' AND t.media_type = 'movie' AND NOT EXISTS (SELECT 1 FROM watch_log wl WHERE wl.user_id = ut.user_id AND wl.title_id = ut.title_id)", 1],
];

function hourLabel(h) {
  const n = h % 12 === 0 ? 12 : h % 12;
  return n + (h < 12 ? " AM" : " PM");
}

function seasonKey(month) {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 8) return "summer";
  return "autumn";
}

function poster(path) {
  return path ? IMG + path : null;
}

function kind(mediaType) {
  return mediaType === "tv" ? "series" : "film";
}

// The nine cinema types, first match wins (see the handoff: 03-cinema-types). Emojis other than the owl are our pick.
const TYPES = [
  { id: "night_owl_cowboy", name: "The Night-Owl Cowboy", emoji: "🦉", seal: "EST. 11 PM DAILY", sentence: "Heavy drama and crime, a streak of western, all after 11 PM. Cinema is your late-night ritual.", chips: ["Drama devotee", "Professional binger", "Tough on ratings"] },
  { id: "thriller_seeker", name: "The Thriller Seeker", emoji: "🕵️", seal: "EST. AFTER DARK", sentence: "You don't watch stories. You interrogate them.", chips: ["Plot-twist hunter", "One-more-episode", "Hard to impress"] },
  { id: "explorer", name: "The Explorer", emoji: "🚀", seal: "EST. BEYOND THE MAP", sentence: "New worlds, strange signals, no return ticket. You watch to go somewhere.", chips: ["World-builder fan", "Franchise loyalist", "Finale theorist"] },
  { id: "marathoner", name: "The Marathoner", emoji: "🏃", seal: "EST. ONE SITTING", sentence: "Seasons aren't long. They're just getting started.", chips: ["Binge professional", "Finale finisher", "Cliffhanger-proof"] },
  { id: "classics_lover", name: "The Classics Lover", emoji: "🎞️", seal: "EST. BEFORE IT WAS COOL", sentence: "Your year had more black-and-white than most people's lifetimes.", chips: ["Golden-age devotee", "Restoration fan", "Taste, verified"] },
  { id: "romantic", name: "The Romantic", emoji: "🌅", seal: "EST. GOLDEN HOUR", sentence: "You came for the feelings and stayed for the feelings.", chips: ["Feel-good curator", "Rewatch romantic", "Happy-ending believer"] },
  { id: "night_owl", name: "The Night Owl", emoji: "🌙", seal: "EST. 11 PM DAILY", sentence: "The credits roll, the city sleeps, you press play.", chips: ["Late-night ritual", "Quiet hours", "One more, then bed"] },
  { id: "early_matinee", name: "The Early Matinee", emoji: "☕", seal: "EST. FIRST SHOW", sentence: "Cinema with coffee. A civilised way to start a day.", chips: ["Morning screening", "Weekend ritual", "Ahead of everyone"] },
  { id: "devotee", name: "The Devotee", emoji: "🎬", seal: "EST. EVERY WEEK", sentence: "Steady, curious, always one title ahead of the conversation.", chips: ["List keeper", "Genre wanderer", "Always watching"] },
];

function pickType(f) {
  const top3 = f.top3;
  const has = (words) => top3.some((g) => words.some((w) => g.indexOf(w) !== -1));
  const night = f.peakHour !== null && (f.peakHour >= 22 || f.peakHour < 3);
  const id =
    night && has(["Western"]) ? "night_owl_cowboy"
    : f.topGenre === "Thriller" || f.topGenre === "Crime" ? "thriller_seeker"
    : f.topGenre && (f.topGenre.indexOf("Sci-Fi") !== -1 || f.topGenre.indexOf("Science Fiction") !== -1 || f.topGenre.indexOf("Adventure") !== -1) ? "explorer"
    : f.bingeMax >= C.BINGE_TYPE || f.seriesShare >= 0.7 ? "marathoner"
    : f.decade !== null && f.decade <= 1990 ? "classics_lover"
    : f.topGenre === "Romance" || f.topGenre === "Comedy" ? "romantic"
    : night ? "night_owl"
    : f.peakHour !== null && f.peakHour >= 5 && f.peakHour <= 11 ? "early_matinee"
    : "devotee";
  return TYPES.find((t) => t.id === id);
}

// The share of people with less watch time than you (needs enough people to mean something).
async function percentileOf(env, year, from, to, minutes) {
  try {
    const old = await env.DB.prepare("SELECT minutes_json, built_at FROM cut_global WHERE year = ?1").bind(year).first();
    let all = null;
    if (old && Date.now() - Date.parse(String(old.built_at).replace(" ", "T") + "Z") < C.GLOBAL_TTL_HOURS * 3600 * 1000) {
      all = JSON.parse(old.minutes_json);
    } else {
      const rs = await env.DB.prepare(
        "SELECT user_id, SUM(mins) AS m FROM (" +
          "SELECT wl.user_id, COALESCE(t.runtime, " + C.MOVIE_MIN + ") AS mins FROM watch_log wl JOIN titles t ON t.id = wl.title_id WHERE t.media_type = 'movie' AND wl.watched_on >= ?1 AND wl.watched_on <= ?2 " +
          "UNION ALL " +
          "SELECT ep.user_id, COALESCE(t.runtime, " + C.EPISODE_MIN + ") FROM episode_progress ep JOIN titles t ON t.id = ep.title_id WHERE ep.season_number >= 1 AND substr(ep.watched_at, 1, 10) >= ?1 AND substr(ep.watched_at, 1, 10) <= ?2" +
        ") GROUP BY user_id"
      ).bind(from, to).all();
      all = (rs.results || []).map((r) => r.m).sort((a, b) => a - b);
      await env.DB.prepare("INSERT OR REPLACE INTO cut_global (year, minutes_json, users, built_at) VALUES (?1, ?2, ?3, datetime('now'))").bind(year, JSON.stringify(all), all.length).run();
    }
    if (!all || all.length < C.MIN_PERCENTILE_USERS) return null;
    let less = 0;
    while (less < all.length && all[less] < minutes) less++;
    return Math.max(0, Math.min(99, Math.floor((100 * less) / all.length)));
  } catch (e) {
    return null; // the table is not there yet, or D1 hiccuped: the cards just leave the percentile out
  }
}

export async function handleCut(url, env, user) {
  const thisYear = new Date().getUTCFullYear();
  const year = parseInt(url.searchParams.get("year") || String(thisYear), 10);
  if (!(year >= C.FIRST_YEAR && year <= thisYear)) return json({ error: "bad_year" }, 400);
  let tz = parseInt(url.searchParams.get("tz") || "0", 10);
  if (!isFinite(tz)) tz = 0;
  tz = Math.max(-840, Math.min(840, tz));

  // The answer is saved per person, year and clock shift. A finished year is kept for a week, the running year for 6 hours.
  // Anything the person does (marking, rating, importing...) clears it at once, see dropAfter in index.js.
  const key = "cut:" + year + ":" + tz;
  const keepSeconds = year < thisYear ? 7 * 24 * 3600 : 6 * 3600;
  const saved = await cacheGet(env, user.id, key, keepSeconds);
  if (saved && saved.v === 1 && saved.cut) return json(saved.cut);
  const out = await buildCut(env, user, year, tz);
  await cachePut(env, user.id, key, { v: 1, cut: out });
  return json(out);
}

// The whole answer as a plain object (the bot message in src/cutdm.js uses it too).
export async function buildCut(env, user, year, tz) {
  tz = Math.max(-840, Math.min(840, isFinite(tz) ? tz : 0));
  const shift = (tz >= 0 ? "+" : "-") + Math.abs(tz) + " minutes";
  const from = year + "-01-01";
  const to = year + "-12-31";

  const binds = [user.id, from, to, shift];
  const rs = await env.DB.batch(QUERIES.map((q) => env.DB.prepare(q[0]).bind(...binds.slice(0, q[1]))));
  const rows = (i) => (rs[i] && rs[i].results) || [];
  const one = (i) => rows(i)[0] || null;

  const total = one(0) || { titles: 0 };
  const undated = (one(15) || { n: 0 }).n;
  const name = user.display_name || "";
  if (!total.titles || total.titles < C.MIN_TITLES) {
    return ({ status: "not_enough_data", year: year, dated_titles: total.titles || 0, threshold: C.MIN_TITLES, undated_excluded_count: undated, user: { name: name } });
  }

  // numbers
  const minutes = total.minutes;
  const numbers = {
    total_titles: total.titles,
    film_count: total.films,
    series_count: total.series,
    episode_count: total.episodes,
    watch_hours: Math.round(minutes / 60),
    watch_days: Math.round((minutes / 60 / 24) * 10) / 10,
  };

  // rhythm
  const months = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  rows(1).forEach((r) => { if (r.m >= 1 && r.m <= 12) months[r.m - 1] = r.n; });
  let best = 0;
  months.forEach((n, i) => { if (n > months[best]) best = i; });
  const hourRow = one(4);
  const peakHour = hourRow && hourRow.total >= C.MIN_PEAK_VOTES ? hourRow.hour : null;
  const wdRow = one(5);
  const rhythm = {
    months: months,
    busiest_month: MONTHS[best],
    busiest_month_titles: months[best],
    season_line_key: seasonKey(best + 1),
    active_days: total.active_days,
    longest_streak_days: (one(6) || { len: 1 }).len,
    peak_hour: peakHour,
    peak_hour_label: peakHour === null ? null : hourLabel(peakHour),
    busiest_weekday: wdRow ? WEEKDAYS[wdRow.wd] : null,
  };

  // genres
  const g = rows(2);
  const top = g.slice(0, 3).map((r) => ({ name: r.g, pct: Math.round((100 * r.n) / r.total) }));
  const decRow = one(3);
  const genres = { top: top, favourite_decade: decRow ? decRow.dec + "s" : null, observation: null };

  // most-watched titles, then the top five (best-rated first, topped up with the most-watched)
  const watched = rows(7);
  const ratedRows = rows(8);
  const ratedN = ratedRows.length ? ratedRows[0].rated_n : 0;
  const mode = ratedN >= C.MIN_RATED ? "rated" : "most_watched";
  const seen = new Set();
  const five = [];
  function take(r) {
    if (five.length >= 5 || seen.has(r.tid)) return;
    seen.add(r.tid);
    five.push({
      rank: five.length + 1,
      title: r.title,
      type: kind(r.media_type),
      year: r.year,
      seasons: r.media_type === "tv" ? r.seasons : undefined,
      episodes_this_year: r.media_type === "tv" ? r.episodes : undefined,
      rating: r.rating ? r.rating : null,
      poster_url: poster(r.poster_path),
    });
  }
  if (mode === "rated") ratedRows.forEach(take);
  watched.forEach(take);

  const fan = watched.map((r) => poster(r.poster_path)).filter(Boolean).slice(0, 5);
  const lead = watched[0];
  const cover = { backdrop_url: lead && lead.poster_path ? IMG_BIG + lead.poster_path : null, fan_posters: fan };

  // moments: the four from the design, with film alternates where the data has no series
  const moments = [];
  const first = one(9);
  if (first) moments.push({ kind: "first_title", title: first.title, type: kind(first.media_type), poster_url: poster(first.poster_path), date: first.day });
  const fin = one(11);
  if (fin) moments.push({ kind: "series_finished", title: fin.title, type: "series", poster_url: poster(fin.poster_path), date: fin.day });
  const mostEp = watched.filter((r) => r.media_type === "tv").sort((a, b) => b.episodes - a.episodes)[0];
  if (mostEp && mostEp.episodes >= C.BINGE_MIN) moments.push({ kind: "most_episodes_one_show", title: mostEp.title, type: "series", poster_url: poster(mostEp.poster_path), episodes: mostEp.episodes });
  const binge = one(10);
  if (binge && binge.n >= C.BINGE_MIN) moments.push({ kind: "biggest_binge", title: binge.title, type: "series", poster_url: poster(binge.poster_path), episodes: binge.n, date: binge.day });
  const alternates = [];
  const rew = one(12);
  if (rew && rew.n >= 2) alternates.push({ kind: "most_rewatched", title: rew.title, type: kind(rew.media_type), poster_url: poster(rew.poster_path), times: rew.n });
  const perfect = one(13);
  if (perfect) alternates.push({ kind: "last_perfect_score", title: perfect.title, type: kind(perfect.media_type), poster_url: poster(perfect.poster_path), date: perfect.day });
  const longest = one(14);
  if (longest) alternates.push({ kind: "longest_title", title: longest.title, type: "film", poster_url: poster(longest.poster_path), minutes: longest.runtime });
  for (let i = 0; i < alternates.length && moments.length < 4; i++) moments.push(alternates[i]);

  // cinema type
  const bingeMax = binge ? binge.n : 0;
  const type = pickType({
    topGenre: top[0] ? top[0].name : null,
    top3: top.map((x) => x.name),
    peakHour: peakHour,
    decade: decRow ? decRow.dec : null,
    seriesShare: minutes ? total.series_minutes / minutes : 0,
    bingeMax: bingeMax,
  });
  const percentile = await percentileOf(env, year, from, to, minutes);

  return ({
    status: "ok",
    year: year,
    user: { name: name },
    cover: cover,
    numbers: numbers,
    rhythm: rhythm,
    genres: genres,
    top_five: five,
    top_five_mode: mode,
    avg_rating: mode === "rated" && ratedRows.length ? Math.round(ratedRows[0].rated_avg * 10) / 10 : null,
    people: null,
    moments: moments,
    cinema_type: { id: type.id, name: type.name, emoji: type.emoji, seal_top_line: type.seal, sentence: type.sentence, chips: type.chips },
    percentile: percentile,
    final: { posters: five.map((x) => x.poster_url).filter(Boolean) },
    meta: { dated_titles: total.titles, undated_excluded_count: undated, tz: tz, version: 1 },
  });
}
