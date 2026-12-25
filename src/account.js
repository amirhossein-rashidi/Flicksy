// Account details (Settings > Account and Edit profile).
//
//   GET  /api/account               your own details (private fields included, only you can read them)
//   PUT  /api/account               save any of: birth_year, country, gender, bio, socials, socials_visible, sections
//   POST /api/account/email-code    { email }  sends a 6-digit code through Resend
//   POST /api/account/email-verify  { code }   checks the code and saves the email on the account
//   DELETE /api/account             { confirm: "DELETE" }  removes the person and everything of theirs
//
// Private (never shown to anyone else): email, birth_year, country, gender.
// Public (shown on the profile): bio, socials (only if socials_visible), sections order.
//
// Secrets / variables set in the Cloudflare dashboard (never in the repo):
//   RESEND_API_KEY   (secret)
//   EMAIL_FROM       (plain text, for example: Flicksy <no-reply@flicksy.cv>)
//   EMAIL_DAILY_LIMIT (optional, default 90: emails per day for the whole app)

import { json } from "./util.js";

const CODE_MINUTES = 10;
const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5;
const MAX_SENDS_PER_USER_PER_DAY = 5;
const DEFAULT_DAILY_LIMIT = 90;

const GENDERS = ["woman", "man", "other"];
const NET_KEYS = ["instagram", "x", "tiktok", "youtube", "letterboxd", "website"];

async function readBody(request) {
  try {
    const b = await request.json();
    return b && typeof b === "object" ? b : {};
  } catch (e) {
    return {};
  }
}

function parseJson(text, fallback) {
  if (!text) return fallback;
  try {
    const v = JSON.parse(text);
    return v == null ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

function cleanText(s, max) {
  return String(s)
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

// ---------- social links (we store only the username, the link is built when it is shown) ----------

function cleanHandle(key, raw) {
  const v = String(raw || "").trim().replace(/^@+/, "");
  if (!v) return "";
  if (key === "instagram") return /^[A-Za-z0-9._]{1,30}$/.test(v) ? v : null;
  if (key === "x") return /^[A-Za-z0-9_]{1,15}$/.test(v) ? v : null;
  if (key === "tiktok") return /^[A-Za-z0-9._]{1,24}$/.test(v) ? v : null;
  if (key === "youtube") return /^[A-Za-z0-9._-]{1,60}$/.test(v) ? v : null;
  if (key === "letterboxd") return /^[A-Za-z0-9_]{2,15}$/.test(v) ? v : null;
  return null;
}

function cleanWebsite(raw) {
  let v = String(raw || "").trim();
  if (!v) return "";
  if (v.length > 120) return null;
  if (!/^https?:\/\//i.test(v)) v = "https://" + v;
  let u;
  try {
    u = new URL(v);
  } catch (e) {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (u.username || u.password) return null;
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(u.hostname)) return null;
  const path = u.pathname === "/" ? "" : u.pathname;
  return (u.hostname + path + u.search).slice(0, 100);
}

// Returns a clean { instagram: "name", ... } object, or null if any value is invalid.
function cleanSocials(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const out = {};
  for (const key of Object.keys(input)) {
    if (NET_KEYS.indexOf(key) === -1) return null;
    const v = key === "website" ? cleanWebsite(input[key]) : cleanHandle(key, input[key]);
    if (v === null) return null;
    if (v) out[key] = v;
  }
  return out;
}

// ---------- GET / PUT /api/account ----------

function shape(row) {
  return {
    email: row.email || null,
    email_verified: !!row.email_verified_at,
    birth_year: row.birth_year || null,
    country: row.country || null,
    gender: row.gender || null,
    bio: row.bio || "",
    socials: parseJson(row.socials_json, {}),
    socials_visible: row.socials_visible === 0 ? 0 : 1,
    sections: parseJson(row.sections_json, null),
    characters: parseJson(row.characters_json, []),
  };
}

export async function handleAccountGet(env, user) {
  const row = await env.DB.prepare(
    "SELECT email, email_verified_at, birth_year, country, gender, bio, socials_json, socials_visible, sections_json, characters_json FROM users WHERE id = ?1"
  )
    .bind(user.id)
    .first();
  return json({ account: shape(row || {}) });
}

export async function handleAccountSet(request, env, user) {
  const b = await readBody(request);
  const sets = [];
  const vals = [];
  function add(col, v) {
    vals.push(v);
    sets.push(col + " = ?" + vals.length);
  }

  if ("birth_year" in b) {
    if (b.birth_year === null || b.birth_year === "") add("birth_year", null);
    else {
      const y = parseInt(b.birth_year, 10);
      const now = new Date().getUTCFullYear();
      if (!Number.isInteger(y) || y < 1900 || y > now - 13) return json({ error: "bad_birth_year" }, 400);
      add("birth_year", y);
    }
  }
  if ("country" in b) {
    if (b.country === null || b.country === "") add("country", null);
    else if (typeof b.country === "string" && /^[A-Za-z]{2}$/.test(b.country)) add("country", b.country.toUpperCase());
    else return json({ error: "bad_country" }, 400);
  }
  if ("gender" in b) {
    if (b.gender === null || b.gender === "") add("gender", null);
    else if (GENDERS.indexOf(b.gender) !== -1) add("gender", b.gender);
    else return json({ error: "bad_gender" }, 400);
  }
  if ("bio" in b) {
    if (b.bio !== null && typeof b.bio !== "string") return json({ error: "bad_bio" }, 400);
    const bio = cleanText(b.bio || "", 160);
    add("bio", bio || null);
  }
  if ("socials" in b) {
    const s = cleanSocials(b.socials);
    if (s === null) return json({ error: "bad_socials" }, 400);
    add("socials_json", Object.keys(s).length ? JSON.stringify(s) : null);
  }
  if ("socials_visible" in b) add("socials_visible", b.socials_visible ? 1 : 0);
  if ("sections" in b) {
    if (b.sections === null) add("sections_json", null);
    else if (
      Array.isArray(b.sections) &&
      b.sections.length <= 12 &&
      b.sections.every((k) => typeof k === "string" && /^[a-z_]{1,20}$/.test(k)) &&
      new Set(b.sections).size === b.sections.length
    )
      add("sections_json", JSON.stringify(b.sections));
    else return json({ error: "bad_sections" }, 400);
  }

  if (!sets.length) return json({ error: "nothing_to_save" }, 400);
  vals.push(user.id);
  await env.DB.prepare("UPDATE users SET " + sets.join(", ") + " WHERE id = ?" + vals.length)
    .bind(...vals)
    .run();
  return handleAccountGet(env, user);
}

// ---------- email: send a code, then check it ----------

function validEmail(e) {
  return typeof e === "string" && e.length <= 254 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[A-Za-z]{2,}$/.test(e);
}

function makeCode() {
  const n = new Uint32Array(1);
  crypto.getRandomValues(n);
  return String(n[0] % 1000000).padStart(6, "0");
}

async function hashCode(code, userId, email) {
  const data = new TextEncoder().encode(code + ":" + userId + ":" + email);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
}

function sqlNow(ms) {
  return new Date(ms).toISOString().slice(0, 19).replace("T", " ");
}

function emailHtml(code) {
  const p = "margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em";
  return (
    '<table border="0" width="100%" cellpadding="0" cellspacing="0" role="presentation" align="center"><tbody><tr>' +
    '<td dir="ltr" lang="en" style="font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',Roboto,Oxygen,Ubuntu,Cantarell,\'Fira Sans\',\'Droid Sans\',\'Helvetica Neue\',sans-serif;font-size:1em;line-height:155%">' +
    '<table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;width:100%"><tbody><tr><td style="padding:0">' +
    '<p style="' + p + '">Welcome to Flicksy!</p>' +
    '<p style="' + p + '">Your login code is:</p>' +
    '<p style="' + p + ';font-size:2em;font-weight:700;letter-spacing:0.18em">' + code + "</p>" +
    '<p style="' + p + '">This code expires in ' + CODE_MINUTES + " minutes.</p>" +
    '<p style="' + p + '">With Flicksy you can track the films and series you\'ve watched, follow new episodes, and build your own watchlist.</p>' +
    '<p style="' + p + '">If you didn\'t request this email, just ignore it.</p>' +
    '<p style="' + p + '">Flicksy</p>' +
    "</td></tr></tbody></table></td></tr></tbody></table>"
  );
}

async function sendMail(env, to, code) {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: "Bearer " + env.RESEND_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [to],
        subject: "Your Flicksy code",
        html: emailHtml(code),
        text:
          "Welcome to Flicksy!\n\nYour login code is: " + code + "\n\nThis code expires in " + CODE_MINUTES +
          " minutes.\n\nIf you didn't request this email, just ignore it.\n\nFlicksy",
      }),
    });
    return res.ok;
  } catch (e) {
    return false;
  }
}

export async function handleEmailCode(request, env, user) {
  const b = await readBody(request);
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  if (!validEmail(email)) return json({ error: "bad_email" }, 400);

  const me = await env.DB.prepare("SELECT email FROM users WHERE id = ?1").bind(user.id).first();
  if (me && me.email && me.email.toLowerCase() === email) return json({ error: "same_email" }, 400);

  const taken = await env.DB.prepare("SELECT id FROM users WHERE lower(email) = ?1 AND id != ?2").bind(email, user.id).first();
  if (taken) return json({ error: "email_taken" }, 409);

  const now = Date.now();
  const today = new Date(now).toISOString().slice(0, 10);
  const prev = await env.DB.prepare("SELECT last_sent_at, sends_day, sends_today FROM email_codes WHERE user_id = ?1")
    .bind(user.id)
    .first();
  let sendsToday = 1;
  if (prev) {
    const since = (now - Date.parse(prev.last_sent_at.replace(" ", "T") + "Z")) / 1000;
    if (since < RESEND_SECONDS) {
      return json({ error: "wait", retry_after: Math.ceil(RESEND_SECONDS - since) }, 429);
    }
    if (prev.sends_day === today) {
      if (prev.sends_today >= MAX_SENDS_PER_USER_PER_DAY) return json({ error: "daily_limit" }, 429);
      sendsToday = prev.sends_today + 1;
    }
  }

  // one shared counter for the whole app, so the free plan of the email service is never exceeded
  const limit = parseInt(env.EMAIL_DAILY_LIMIT, 10) || DEFAULT_DAILY_LIMIT;
  await env.DB.prepare("INSERT OR IGNORE INTO email_quota (day, sent) VALUES (?1, 0)").bind(today).run();
  const q = await env.DB.prepare("UPDATE email_quota SET sent = sent + 1 WHERE day = ?1 AND sent < ?2").bind(today, limit).run();
  if (!q || !q.meta || !q.meta.changes) return json({ error: "email_busy" }, 503);

  const code = makeCode();
  const hash = await hashCode(code, user.id, email);
  await env.DB.prepare(
    "INSERT OR REPLACE INTO email_codes (user_id, email, code_hash, expires_at, attempts, last_sent_at, sends_day, sends_today) " +
      "VALUES (?1, ?2, ?3, ?4, 0, ?5, ?6, ?7)"
  )
    .bind(user.id, email, hash, sqlNow(now + CODE_MINUTES * 60 * 1000), sqlNow(now), today, sendsToday)
    .run();

  const sent = await sendMail(env, email, code);
  if (!sent) {
    // nothing reached the person: give the quota back and forget the code
    await env.DB.prepare("UPDATE email_quota SET sent = sent - 1 WHERE day = ?1 AND sent > 0").bind(today).run();
    await env.DB.prepare("DELETE FROM email_codes WHERE user_id = ?1").bind(user.id).run();
    return json({ error: "email_failed" }, 502);
  }
  return json({ ok: true, expires_in: CODE_MINUTES * 60, resend_in: RESEND_SECONDS });
}

export async function handleEmailVerify(request, env, user) {
  const b = await readBody(request);
  const code = typeof b.code === "string" ? b.code.trim() : "";
  if (!/^\d{6}$/.test(code)) return json({ error: "bad_code" }, 400);

  const row = await env.DB.prepare("SELECT email, code_hash, expires_at, attempts FROM email_codes WHERE user_id = ?1")
    .bind(user.id)
    .first();
  if (!row) return json({ error: "no_code" }, 400);
  if (row.expires_at < sqlNow(Date.now())) {
    await env.DB.prepare("DELETE FROM email_codes WHERE user_id = ?1").bind(user.id).run();
    return json({ error: "expired" }, 400);
  }
  if (row.attempts >= MAX_ATTEMPTS) {
    await env.DB.prepare("DELETE FROM email_codes WHERE user_id = ?1").bind(user.id).run();
    return json({ error: "too_many_attempts" }, 429);
  }

  const hash = await hashCode(code, user.id, row.email);
  if (hash !== row.code_hash) {
    await env.DB.prepare("UPDATE email_codes SET attempts = attempts + 1 WHERE user_id = ?1").bind(user.id).run();
    return json({ error: "wrong_code", attempts_left: Math.max(0, MAX_ATTEMPTS - row.attempts - 1) }, 400);
  }

  try {
    await env.DB.prepare("UPDATE users SET email = ?1, email_verified_at = datetime('now') WHERE id = ?2")
      .bind(row.email, user.id)
      .run();
  } catch (e) {
    // somebody verified the same address a moment ago (the unique index refused it)
    await env.DB.prepare("DELETE FROM email_codes WHERE user_id = ?1").bind(user.id).run();
    return json({ error: "email_taken" }, 409);
  }
  await env.DB.prepare("DELETE FROM email_codes WHERE user_id = ?1").bind(user.id).run();
  return json({ ok: true, email: row.email });
}

// ---------- delete the account ----------
// Everything of the person is removed. One thing is kept on purpose: a comment of theirs that other people replied
// to (anywhere below it) stays as an empty "deleted" comment, the same tombstone the app already uses when someone
// deletes a comment that has replies, so those threads stay readable. Comments nobody replied to are removed.
//
// A comment must belong to a user row, so when tombstones are kept the user row stays too, emptied: no name,
// no username, no photo, no public id, no Telegram id (it is replaced by a negative number so the same person can
// open the app again as a brand-new account). When nothing has to be kept the user row is deleted completely.
//
// Most tables point at users with ON DELETE CASCADE. The "emptied user row" path has to clear them by hand, so
// when a table with a user column is added to the app, add it to USER_ROWS below (the delete test fails if it is missing).
const USER_ROWS = [
  "DELETE FROM user_titles WHERE user_id = ?1",
  "DELETE FROM lists WHERE owner_id = ?1",
  "DELETE FROM follows WHERE follower_id = ?1 OR followed_id = ?1",
  "DELETE FROM activities WHERE actor_id = ?1",
  "DELETE FROM episode_progress WHERE user_id = ?1",
  "DELETE FROM notifications WHERE user_id = ?1 OR actor_id = ?1",
  "DELETE FROM watch_log WHERE user_id = ?1",
  "DELETE FROM episode_notes WHERE user_id = ?1",
  "DELETE FROM comment_likes WHERE user_id = ?1",
  "DELETE FROM comment_reports WHERE user_id = ?1",
  "DELETE FROM comment_notifs WHERE user_id = ?1 OR actor_id = ?1",
  "DELETE FROM notif_prefs WHERE user_id = ?1",
  "DELETE FROM list_follows WHERE user_id = ?1",
  "DELETE FROM list_follow_notifs WHERE user_id = ?1 OR actor_id = ?1",
  "DELETE FROM user_badges WHERE user_id = ?1",
  "DELETE FROM support_payments WHERE user_id = ?1",
  "DELETE FROM card_images WHERE user_id = ?1",
  "DELETE FROM cut_tickets WHERE user_id = ?1",
  "DELETE FROM email_codes WHERE user_id = ?1",
  "DELETE FROM user_cache WHERE user_id = ?1",
  "DELETE FROM cut_dm WHERE user_id = ?1",
];

// the person's comments that have somebody else's comment somewhere underneath
const WITH_SUBTREES =
  "WITH RECURSIVE sub(root, id, uid) AS (SELECT id, id, user_id FROM comments WHERE user_id = ?1 " +
  "UNION ALL SELECT s.root, c.id, c.user_id FROM comments c JOIN sub s ON c.parent_id = s.id) ";
const KEPT = "SELECT root FROM sub WHERE uid != ?1";

export async function handleAccountDelete(request, env, user) {
  const b = await readBody(request);
  if (b.confirm !== "DELETE") return json({ error: "confirm_required" }, 400);
  const id = user.id;

  const hasKept = await env.DB.prepare(WITH_SUBTREES + "SELECT 1 AS x FROM sub WHERE uid != ?1 LIMIT 1").bind(id).first();

  const batch = [];
  if (!hasKept) {
    batch.push(env.DB.prepare("DELETE FROM comments WHERE user_id = ?1").bind(id));
    batch.push(env.DB.prepare("DELETE FROM cut_dm WHERE user_id = ?1").bind(id));
    batch.push(env.DB.prepare("DELETE FROM users WHERE id = ?1").bind(id));
  } else {
    batch.push(env.DB.prepare(WITH_SUBTREES + "DELETE FROM comments WHERE user_id = ?1 AND id NOT IN (" + KEPT + ")").bind(id));
    batch.push(env.DB.prepare(WITH_SUBTREES + "UPDATE comments SET deleted = 1, body = '', spoiler = 0 WHERE id IN (" + KEPT + ")").bind(id));
    USER_ROWS.forEach((sql) => batch.push(env.DB.prepare(sql).bind(id)));
    batch.push(
      env.DB.prepare(
        "UPDATE users SET telegram_id = -id, username = NULL, display_name = '', photo_url = NULL, language_code = NULL, " +
          "app_lang = NULL, public_id = NULL, is_private = 1, inline_hidden = 1, primary_badge = NULL, header = NULL, " +
          "email = NULL, email_verified_at = NULL, birth_year = NULL, country = NULL, gender = NULL, bio = NULL, " +
          "socials_json = NULL, characters_json = NULL, sections_json = NULL WHERE id = ?1"
      ).bind(id)
    );
  }
  batch.push(env.DB.prepare("DELETE FROM app_cache WHERE key LIKE 'board:%'"));
  await env.DB.batch(batch);
  return json({ ok: true });
}
