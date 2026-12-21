// The "premiere ticket": the picture that goes with the Director's Cut bot message.
// The phone draws it (public/cutticket.js) because the Worker cannot draw pictures, and it is kept here.
//   GET  /api/card-ticket       should this phone draw a new one?
//   POST /api/card-ticket       save it
//   GET  /ticket/<id>.jpg       the picture (public, random address - Telegram has to be able to download it)
// (The "card-" prefix keeps the app from treating the upload as a change to the person's library.)

import { json } from "./util.js";
import * as C from "./cutconfig.js";
import { BLANK_TICKET, SOON_PICTURE } from "./cutticketdefault.js";

const APP_URL = "https://flicksy.rashidi-a96.workers.dev";
const PREFIX = "data:image/jpeg;base64,";
const MAX_BASE64_CHARS = 700000; // about 500 KB of JPEG
const FRESH_HOURS = 20;

export async function handleTicketStatus(env, user) {
  // nothing to draw once the message has gone out (one extra day for stragglers)
  if (Date.now() > Date.parse(C.DM_SEND_AFTER) + 24 * 3600 * 1000) return json({ want: false });
  const row = await env.DB.prepare(
    "SELECT 1 AS x FROM cut_tickets WHERE user_id = ?1 AND year = ?2 AND made_at > datetime('now', '-" + FRESH_HOURS + " hours')"
  ).bind(user.id, C.DM_YEAR).first();
  return json({ want: !row, year: C.DM_YEAR });
}

export async function handleTicketSave(request, env, user) {
  let body = null;
  try { body = await request.json(); } catch (e) { body = null; }
  const image = body && body.image;
  if (typeof image !== "string" || !image.startsWith(PREFIX)) return json({ error: "bad_image" }, 400);
  const b64 = image.slice(PREFIX.length);
  // "/9j/" is how every JPEG starts in base64
  if (b64.length < 100 || b64.length > MAX_BASE64_CHARS || !b64.startsWith("/9j/")) return json({ error: "bad_image" }, 400);
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const id = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare(
    "INSERT OR REPLACE INTO cut_tickets (user_id, year, id, data, made_at) VALUES (?1, ?2, ?3, ?4, datetime('now'))"
  ).bind(user.id, C.DM_YEAR, id, b64).run();
  return json({ ok: true });
}

export async function handleTicketGet(url, env) {
  if (url.pathname === "/ticket/default.jpg") return jpeg(BLANK_TICKET);
  if (url.pathname === "/ticket/soon.jpg") return jpeg(SOON_PICTURE);
  const m = /^\/ticket\/([a-f0-9]{24})\.jpg$/.exec(url.pathname);
  const row = m && (await env.DB.prepare("SELECT data FROM cut_tickets WHERE id = ?1").bind(m[1]).first());
  if (!row) return json({ error: "not_found" }, 404);
  return jpeg(row.data);
}

function jpeg(b64) {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  return new Response(bytes, {
    status: 200,
    headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=3600", "x-content-type-options": "nosniff" },
  });
}

export const SOON_URL = APP_URL + "/ticket/soon.jpg"; // for years with too few titles

// The address of this person's ticket, or of the general one.
export async function ticketUrl(env, userId, year) {
  try {
    const row = await env.DB.prepare("SELECT id FROM cut_tickets WHERE user_id = ?1 AND year = ?2").bind(userId, year).first();
    if (row) return APP_URL + "/ticket/" + row.id + ".jpg";
  } catch (e) {
    // the table is not there yet
  }
  return APP_URL + "/ticket/default.jpg";
}
