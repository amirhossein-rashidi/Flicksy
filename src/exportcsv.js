// Export as one flat CSV file (movies, shows and every watched episode, one row each).
//
// Made to be taken to other apps:
//  - The columns "Title, Year, tmdbID, imdbID, Rating10, WatchedDate, Rewatch" are exactly the names Letterboxd's
//    importer reads (it ignores every other column). They are filled ONLY on rows for movies you have watched,
//    because Letterboxd marks every row it can match as a watched film, and TMDB ids of shows and movies overlap.
//  - The columns "itemTitle, itemYear, itemTmdbID, itemImdbID" are filled on EVERY row, so any other tool that
//    matches by TMDB or IMDb id can read the whole file with the "type" column (movie, show or episode).
//  - Ratings stay on Flicksy's own 1-10 scale (Rating10).
// Pure functions: no database, no network. src/backup.js gives it the rows and sends the result.

export const CSV_COLUMNS = [
  "type", "itemTitle", "itemYear", "itemTmdbID", "itemImdbID",
  "Season", "Episode", "Status", "Rating10", "WatchedDate", "Rewatch", "Lists",
  "Title", "Year", "tmdbID", "imdbID",
];

// One CSV cell: quoted when it holds a comma, a quote or a line break (quotes doubled, RFC 4180).
export function csvCell(v) {
  if (v === null || v === undefined) return "";
  const s = String(v);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function day(text) {
  const m = /^(\d{4}-\d{2}-\d{2})/.exec(String(text || ""));
  return m ? m[1] : "";
}

function listNames(map, type, tmdbId) {
  const names = map.get(type + ":" + tmdbId);
  return names ? names.join(" | ") : "";
}

// rows = { lib, eps, watches, lists, items } as read by loadExportRows() in src/backup.js
export function buildExportCsv(rows) {
  const lib = rows.lib || [];
  const eps = rows.eps || [];

  // which of your lists each title is in (private lists too)
  const listTitle = new Map();
  for (const l of rows.lists || []) listTitle.set(l.id, String(l.title || "").replace(/\|/g, "/"));
  const inLists = new Map();
  for (const it of rows.items || []) {
    const name = listTitle.get(it.list_id);
    if (name === undefined) continue;
    const key = (it.media_type === "tv" ? "tv" : "movie") + ":" + it.tmdb_id;
    if (!inLists.has(key)) inLists.set(key, []);
    inLists.get(key).push(name);
  }

  // every time a movie was watched
  const watchesOf = new Map();
  for (const w of rows.watches || []) {
    if (!watchesOf.has(w.tmdb_id)) watchesOf.set(w.tmdb_id, []);
    watchesOf.get(w.tmdb_id).push(w);
  }

  const out = [CSV_COLUMNS.join(",")];
  const push = (o) => out.push(CSV_COLUMNS.map((c) => csvCell(o[c])).join(","));

  // movies first (Letterboxd only wants these), then shows, then episodes
  for (const r of lib) {
    if (r.media_type !== "movie") continue;
    const base = {
      type: "movie", itemTitle: r.title, itemYear: r.year || "", itemTmdbID: r.tmdb_id, itemImdbID: r.imdb_id || "",
      Status: r.status, Rating10: r.rating || "", Lists: listNames(inLists, "movie", r.tmdb_id),
    };
    const ws = watchesOf.get(r.tmdb_id) || [];
    if (ws.length === 0 && r.status !== "watched") { push(base); continue; }
    const asWatched = (date, rewatch) => push(Object.assign({}, base, {
      WatchedDate: date, Rewatch: rewatch, Title: r.title, Year: r.year || "", tmdbID: r.tmdb_id, imdbID: r.imdb_id || "",
    }));
    if (ws.length === 0) { asWatched(day(r.finished_at), ""); continue; }
    for (const w of ws) asWatched(day(w.d), w.rw ? "true" : "false");
  }

  for (const r of lib) {
    if (r.media_type !== "tv") continue;
    push({
      type: "show", itemTitle: r.title, itemYear: r.year || "", itemTmdbID: r.tmdb_id, itemImdbID: r.imdb_id || "",
      Status: r.status, Rating10: r.rating || "", Lists: listNames(inLists, "tv", r.tmdb_id),
    });
  }

  for (const e of eps) {
    push({
      type: "episode", itemTitle: e.name, itemYear: e.year || "", itemTmdbID: e.tmdb_id, itemImdbID: e.imdb || "",
      Season: e.s, Episode: e.n, Status: "watched", WatchedDate: day(e.at),
    });
  }

  // a BOM first, so Excel shows Persian and other titles correctly; CRLF line ends like the CSV standard
  return "\uFEFF" + out.join("\r\n") + "\r\n";
}
