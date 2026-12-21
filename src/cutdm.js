// The Director's Cut as a message from the bot: a picture of the person's own number-one title,
// a few lines written from their own year, and a button that opens their cut.
//   runCutDm(env)               called every minute by the cron trigger; sends a small batch (see cutconfig.js)
//   sendCutPreview(env, ...)    the /cutdm command: sends the same message to the person who asked (never counted as "sent")
// Rules: one message per person per year (table cut_dm), only people with enough titles and bot messages switched on,
// nothing at all unless DM_MODE is "live" and DM_SEND_AFTER has passed.
// The picture is the person's premiere ticket, drawn by their phone (src/cutticket.js). Without one it is the general ticket.

import { buildCut } from "./cut.js";
import { getPrefs } from "./notify.js";
import { ticketUrl, SOON_URL } from "./cutticket.js";
import * as C from "./cutconfig.js";

const BOT_LINK = "https://t.me/flicksyrobot";

function esc(text) {
  return String(text === undefined || text === null ? "" : text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function clip(text, n) {
  text = String(text || "");
  return text.length > n ? text.slice(0, n - 1) + "\u2026" : text;
}

// The message for one person, from their cut (see buildCut). Returns { text, photo, button }.
export function composeDm(cut, year, name) {
  const yy = "\u2019" + String(year).slice(2);
  const n = cut.numbers;
  const top = (cut.top_five || [])[0];
  const genre = ((cut.genres || {}).top || [])[0];

  const lines = [];
  lines.push("<b>" + esc(clip(name || "Hey", 30)) + ", your Director\u2019s Cut " + yy + " is ready.</b>");
  lines.push("");
  let l2 = n.total_titles + " titles, " + n.watch_hours + " hours" + (genre ? ", " + esc(genre.name) + " on top" : "") + ".";
  if (top) l2 += " Your number one: <b>" + esc(clip(top.title, 60)) + "</b>.";
  lines.push(l2);
  let l3 = "Your cinema type is waiting inside."; // not named here: it is the surprise of the story
  if (cut.percentile !== null && cut.percentile !== undefined && cut.percentile >= 50) l3 += " Top " + Math.max(1, 100 - cut.percentile) + "% of Flicksy watchers.";
  lines.push(l3);
  lines.push("");
  lines.push("It plays like a story and takes about a minute. Tap below to watch.");

  let photo = top && top.poster_url ? top.poster_url : cut.cover && cut.cover.backdrop_url;
  if (photo) photo = String(photo).replace("/t/p/w500/", "/t/p/w780/");
  return {
    text: lines.join("\n"),
    photo: photo || null,
    button: { text: "Watch my Director\u2019s Cut", url: BOT_LINK + "?startapp=cut-" + year },
  };
}

// For people whose year is still too empty for a cut: an invitation to add more, instead of the cut message.
export function composeNudge(cut, year, name) {
  return {
    text: "<b>" + esc(clip(name || "Hey", 30)) + ", your Director\u2019s Cut is still in the editing room.</b>\n\n" +
      "It needs " + cut.threshold + " titles watched in " + year + " with a date, and you have " + cut.dated_titles + ". " +
      "Add what you watched this year and your premiere ticket will be waiting.",
    photo: null,
    button: { text: "Add what I watched", url: BOT_LINK + "?startapp=cut-" + year },
  };
}

async function tgCall(env, method, payload) {
  try {
    const res = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/" + method, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    return { ok: !!(data && data.ok), code: data && data.error_code, desc: data && data.description, wait: data && data.parameters && data.parameters.retry_after };
  } catch (e) {
    return { ok: false, code: 0, desc: String(e && e.message ? e.message : e) };
  }
}

// Photo with the text under it; if Telegram cannot use the picture, the same text goes out without it.
async function deliver(env, chatId, msg) {
  const markup = { inline_keyboard: [[msg.button]] };
  if (msg.photo) {
    const r = await tgCall(env, "sendPhoto", { chat_id: chatId, photo: msg.photo, caption: msg.text, parse_mode: "HTML", reply_markup: markup });
    if (r.ok) return { ok: true };
    if (r.code === 403) return { ok: false, blocked: true, detail: r.desc };
    if (r.code === 429) return { ok: false, retry: true, detail: r.desc };
  }
  const r2 = await tgCall(env, "sendMessage", { chat_id: chatId, text: msg.text, parse_mode: "HTML", link_preview_options: { is_disabled: true }, reply_markup: markup });
  if (r2.ok) return { ok: true, textOnly: !!msg.photo };
  return { ok: false, blocked: r2.code === 403, retry: r2.code === 429, detail: r2.desc };
}

function tzFor(user) {
  return String(user.app_lang || user.language_code || "").slice(0, 2) === "fa" ? 210 : 0;
}

// ---------- /cutdm: the same message, only for the person who asked ----------
export async function sendCutPreview(env, message, user) {
  const chatId = message.chat.id;
  const fromId = message.from && message.from.id;
  if (C.DM_PREVIEW_IDS.length && C.DM_PREVIEW_IDS.indexOf(fromId) < 0) return;
  if (!user) {
    await tgCall(env, "sendMessage", { chat_id: chatId, text: "Open Flicksy once first, then try again." });
    return;
  }
  const cut = await buildCut(env, user, C.DM_YEAR, tzFor(user));
  if (cut.status !== "ok") {
    const nudge = composeNudge(cut, C.DM_YEAR, user.display_name);
    nudge.photo = SOON_URL;
    await deliver(env, chatId, nudge);
    return;
  }
  const msg = composeDm(cut, C.DM_YEAR, user.display_name);
  msg.photo = await ticketUrl(env, user.id, C.DM_YEAR); // their own ticket or the general one, never a plain poster
  await deliver(env, chatId, msg);
}

// ---------- the cron: a small batch every minute ----------
async function mark(env, year, userId, status, detail) {
  await env.DB.prepare("UPDATE cut_dm SET status = ?3, detail = ?4, sent_at = CASE WHEN ?3 = 'sent' THEN datetime('now') ELSE sent_at END WHERE year = ?1 AND user_id = ?2")
    .bind(year, userId, status, detail ? clip(detail, 200) : null).run();
}

export async function runCutDm(env) {
  if (C.DM_MODE !== "live" || !env.BOT_TOKEN) return;
  if (Date.now() < Date.parse(C.DM_SEND_AFTER)) return;
  const year = C.DM_YEAR;

  // first run of the year: everyone who has an account goes in the queue (the table makes sure nobody is added twice)
  const started = await env.DB.prepare("SELECT 1 AS x FROM cut_dm WHERE year = ?1 LIMIT 1").bind(year).first();
  if (!started) {
    await env.DB.prepare("INSERT OR IGNORE INTO cut_dm (year, user_id, status) SELECT ?1, id, 'queued' FROM users WHERE telegram_id IS NOT NULL").bind(year).run();
  }

  const rs = await env.DB.prepare(
    "SELECT u.id, u.telegram_id, u.display_name, u.language_code, u.app_lang FROM cut_dm d JOIN users u ON u.id = d.user_id " +
    "WHERE d.year = ?1 AND d.status = 'queued' ORDER BY d.user_id LIMIT ?2"
  ).bind(year, C.DM_BATCH).all();
  const people = (rs && rs.results) || [];

  for (const u of people) {
    // "sending" is written BEFORE the message goes out: if anything breaks half-way the person is never messaged twice
    await mark(env, year, u.id, "sending", null);
    try {
      const prefs = await getPrefs(env, u.id);
      if (prefs.bot_all !== 1) { await mark(env, year, u.id, "skipped_off", null); continue; }
      const cut = await buildCut(env, u, year, tzFor(u));
      const few = cut.status !== "ok";
      const msg = few ? composeNudge(cut, year, u.display_name) : composeDm(cut, year, u.display_name);
      msg.photo = few ? SOON_URL : await ticketUrl(env, u.id, year); // own ticket, general one, or "scene missing"
      const res = await deliver(env, u.telegram_id, msg);
      if (res.ok) await mark(env, year, u.id, "sent", few ? "nudge " + cut.dated_titles : res.textOnly ? "text only" : null);
      else if (res.retry) { await mark(env, year, u.id, "queued", res.detail); return; } // Telegram asked us to slow down: try again next minute
      else await mark(env, year, u.id, res.blocked ? "blocked" : "failed", res.detail);
    } catch (e) {
      await mark(env, year, u.id, "failed", String(e && e.message ? e.message : e));
    }
  }
}
