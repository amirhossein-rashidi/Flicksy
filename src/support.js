// Support Flicksy with Telegram Stars, and the Flicksy Family page.
//   POST /api/support-invoice { stars }  -> a Telegram invoice link, opened by the app with openInvoice
//   GET  /api/family                     -> the maker and the supporters, each with your follow state
//   handleSupportUpdate(env, update)     -> the bot side: checkout question, finished payment, /paysupport
// SUPPORT_CHAT_ID (a Cloudflare secret): the private channel that receives /paysupport messages. The bot
// must be an admin there. A reply to such a message in the channel is sent on to the person. "/id" posted
// in the channel shows its number. Without SUPPORT_CHAT_ID the messages go to the maker's chat.
// Telegram requires Stars (currency XTR) for digital goods, so there is no other way to pay.

import { json } from "./util.js";
import { primaryBadgesFor } from "./badges.js";
import { findUser, langFor } from "./botlinks.js";

export const MAX_STARS = 10000;

const TEXT = {
  en: { title: "Support Flicksy", desc: "A one-time gift. Nothing renews.", thanks: "Thank you for your support! Welcome to Flicksy Family. ♥",
    help: "Problem with a payment? Send it in one message, like this:\n/paysupport your message", sent: "Your message was sent. You will get an answer here or from the maker of Flicksy." },
  fa: { title: "حمایت از Flicksy", desc: "یک هدیه‌ی یک‌باره. تمدید نمی‌شود.", thanks: "ممنون از حمایتت! به Flicksy Family خوش آمدی. ♥",
    help: "مشکلی در پرداخت داری؟ در یک پیام این‌طور بنویس:\n/paysupport متن پیام", sent: "پیامت فرستاده شد. جواب را همین‌جا یا از سازنده‌ی Flicksy می‌گیری." },
  ar: { title: "ادعم Flicksy", desc: "هدية لمرة واحدة. لا تتجدد.", thanks: "شكرًا على دعمك! أهلًا بك في Flicksy Family. ♥",
    help: "مشكلة في الدفع؟ أرسلها في رسالة واحدة هكذا:\n/paysupport رسالتك", sent: "أُرسلت رسالتك. سيصلك الرد هنا أو من صانع Flicksy." },
  tr: { title: "Flicksy'yi destekle", desc: "Tek seferlik bir hediye. Yenilenmez.", thanks: "Desteğin için teşekkürler! Flicksy Family'ye hoş geldin. ♥",
    help: "Ödemede sorun mu var? Tek mesajda şöyle gönder:\n/paysupport mesajın", sent: "Mesajın gönderildi. Cevabı buradan ya da Flicksy'nin yapımcısından alacaksın." },
  ru: { title: "Поддержать Flicksy", desc: "Разовый подарок. Без продления.", thanks: "Спасибо за поддержку! Добро пожаловать в Flicksy Family. ♥",
    help: "Проблема с оплатой? Отправьте одним сообщением так:\n/paysupport ваше сообщение", sent: "Сообщение отправлено. Ответ придёт сюда или от создателя Flicksy." },
  es: { title: "Apoya a Flicksy", desc: "Un regalo único. No se renueva.", thanks: "¡Gracias por tu apoyo! Te damos la bienvenida a Flicksy Family. ♥",
    help: "¿Problema con un pago? Envíalo en un solo mensaje, así:\n/paysupport tu mensaje", sent: "Mensaje enviado. Recibirás respuesta aquí o del creador de Flicksy." },
  fr: { title: "Soutenir Flicksy", desc: "Un cadeau unique. Aucun renouvellement.", thanks: "Merci pour votre soutien ! Bienvenue dans la Flicksy Family. ♥",
    help: "Un problème de paiement ? Envoyez-le en un seul message, ainsi :\n/paysupport votre message", sent: "Message envoyé. La réponse arrivera ici ou du créateur de Flicksy." },
  de: { title: "Flicksy unterstützen", desc: "Ein einmaliges Geschenk. Keine Verlängerung.", thanks: "Danke für deine Unterstützung! Willkommen in der Flicksy Family. ♥",
    help: "Problem mit einer Zahlung? Schick es in einer Nachricht, so:\n/paysupport deine Nachricht", sent: "Nachricht gesendet. Die Antwort kommt hier oder vom Macher von Flicksy." },
};

async function tg(env, method, payload) {
  const res = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/" + method, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload || {}),
  });
  return await res.json();
}

async function textFor(env, from) {
  let user = null;
  try {
    user = await findUser(env, from.id);
  } catch (e) {
    // no account yet: use the Telegram language
  }
  return TEXT[langFor(user, from)] || TEXT.en;
}

export async function handleSupportInvoice(request, env, user) {
  let body = null;
  try {
    body = await request.json();
  } catch (e) {
    return json({ error: "bad_request" }, 400);
  }
  const stars = body ? body.stars : null;
  if (!Number.isInteger(stars) || stars < 1 || stars > MAX_STARS) return json({ error: "bad_amount", max: MAX_STARS }, 400);

  const me = await env.DB.prepare("SELECT telegram_id FROM users WHERE id = ?1").bind(user.id).first();
  const t = await textFor(env, { id: me && me.telegram_id });
  let res = null;
  try {
    res = await tg(env, "createInvoiceLink", {
      title: t.title,
      description: t.desc,
      payload: "sup:" + user.id + ":" + stars,
      currency: "XTR",
      prices: [{ label: t.title, amount: stars }],
    });
  } catch (e) {
    // handled below
  }
  if (!res || !res.ok) return json({ error: "telegram_unreachable" }, 502);
  return json({ ok: true, link: res.result });
}

export async function handleFamily(env, user) {
  // The maker is the first account. Supporters come in the order of their first gift.
  const base =
    "SELECT u.id AS uid, u.public_id, u.display_name, CASE WHEN u.username_visible = 1 THEN u.username END AS username, " +
    "u.photo_url, u.is_private, f.status AS fstatus";
  const follow = " LEFT JOIN follows f ON f.follower_id = ?1 AND f.followed_id = u.id ";
  const [maker, supporters] = await env.DB.batch([
    env.DB.prepare(base + " FROM users u" + follow + "WHERE u.public_id IS NOT NULL ORDER BY u.id LIMIT 1").bind(user.id),
    env.DB.prepare(
      base + " FROM (SELECT user_id, MIN(id) AS first FROM support_payments GROUP BY user_id) s " +
        "JOIN users u ON u.id = s.user_id" + follow + "WHERE u.public_id IS NOT NULL ORDER BY s.first LIMIT 500"
    ).bind(user.id),
  ]);
  const m = (maker.results || [])[0] || null;
  const rows = (supporters.results || []).filter((r) => !m || r.uid !== m.uid);
  const badges = await primaryBadgesFor(env, (m ? [m.uid] : []).concat(rows.map((r) => r.uid)));
  const out = (r, supporter) => ({
    public_id: r.public_id,
    display_name: r.display_name,
    username: r.username || null,
    photo_url: r.photo_url || null,
    // on this page a supporter always carries the supporter badge, whatever their main badge is
    badge: supporter ? "supporter" : badges.get(r.uid) || null,
    is_private: !!r.is_private,
    relation: r.uid === user.id ? "self" : !r.fstatus ? "none" : r.fstatus === "accepted" ? "following" : "requested",
  });
  return json({ maker: m ? out(m, false) : null, supporters: rows.map((r) => out(r, true)), max_stars: MAX_STARS });
}

function readPayload(payload) {
  const m = /^sup:(\d+):(\d+)$/.exec(payload || "");
  return m ? { userId: Number(m[1]), stars: Number(m[2]) } : null;
}

async function handleChannelPost(env, post) {
  const chatId = post.chat && post.chat.id;
  if ((post.text || "").trim() === "/id") {
    await tg(env, "sendMessage", { chat_id: chatId, text: "SUPPORT_CHAT_ID\n" + chatId });
    return;
  }
  if (!env.SUPPORT_CHAT_ID || String(chatId) !== String(env.SUPPORT_CHAT_ID)) return;
  const asked = post.reply_to_message && post.reply_to_message.text;
  // the first "Telegram ID" line is the one written by the bot, above anything the person typed
  const m = /^Payment support\n[\s\S]*?\nTelegram ID: (\d+)/.exec(asked || "");
  if (!m || !post.text) return;
  const res = await tg(env, "sendMessage", { chat_id: Number(m[1]), text: "Flicksy support:\n" + post.text });
  if (!res || !res.ok) await tg(env, "sendMessage", { chat_id: chatId, text: "Not delivered (the person may have blocked the bot)." });
}

// Returns true when the update was about payments (the caller then does nothing else with it).
// A failure while saving a finished payment is thrown on purpose: Telegram then sends it again.
export async function handleSupportUpdate(env, update) {
  const query = update && update.pre_checkout_query;
  if (query) {
    const p = readPayload(query.invoice_payload);
    const ok = !!p && query.currency === "XTR" && p.stars === query.total_amount;
    await tg(env, "answerPreCheckoutQuery", ok
      ? { pre_checkout_query_id: query.id, ok: true }
      : { pre_checkout_query_id: query.id, ok: false, error_message: "This payment link is not valid any more." });
    return true;
  }

  const post = update && update.channel_post;
  if (post) {
    await handleChannelPost(env, post);
    return true;
  }

  const message = update && update.message;
  if (!message || !message.from || !message.chat) return false;

  const paid = message.successful_payment;
  if (paid) {
    const p = readPayload(paid.invoice_payload);
    if (!p || paid.currency !== "XTR") return true;
    // the account in the invoice; if it is gone, the account of the person who paid
    const who = await env.DB.prepare(
      "SELECT id FROM users WHERE id = ?1 AND public_id IS NOT NULL UNION ALL SELECT id FROM users WHERE telegram_id = ?2 LIMIT 1"
    ).bind(p.userId, message.from.id).first();
    let fresh = false; // false when Telegram sends the same payment a second time
    if (who) {
      fresh = !(await env.DB.prepare("SELECT 1 AS x FROM support_payments WHERE charge_id = ?1")
        .bind(paid.telegram_payment_charge_id).first());
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO support_payments (user_id, stars, charge_id) VALUES (?1, ?2, ?3)")
          .bind(who.id, paid.total_amount, paid.telegram_payment_charge_id),
        env.DB.prepare("INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?1, 'supporter')").bind(who.id),
      ]);
    }
    const t = await textFor(env, message.from);
    await tg(env, "sendMessage", { chat_id: message.chat.id, text: t.thanks });
    if (fresh && env.SUPPORT_CHAT_ID) {
      // just news for the channel: a failure here must not make Telegram send the payment again
      try {
        const name = (message.from.first_name || "").replace(/\s+/g, " ");
        await tg(env, "sendMessage", {
          chat_id: env.SUPPORT_CHAT_ID,
          text: "💜 New supporter\n" + name + (message.from.username ? " @" + message.from.username : "") + "\n⭐ " + paid.total_amount,
        });
      } catch (e) {
        // nothing to do
      }
    }
    return true;
  }

  const cmd = /^\/paysupport(?:@\w+)?(?:\s+([\s\S]+))?$/.exec(message.text || "");
  if (cmd && message.chat.type === "private") {
    const t = await textFor(env, message.from);
    let text = t.help;
    if (cmd[1]) {
      const maker = await env.DB.prepare("SELECT telegram_id FROM users WHERE public_id IS NOT NULL ORDER BY id LIMIT 1").first();
      const last = await env.DB.prepare(
        "SELECT p.charge_id, p.stars, p.created_at FROM support_payments p JOIN users u ON u.id = p.user_id " +
          "WHERE u.telegram_id = ?1 ORDER BY p.id DESC LIMIT 1"
      ).bind(message.from.id).first();
      const to = env.SUPPORT_CHAT_ID || (maker && maker.telegram_id);
      const res = to && await tg(env, "sendMessage", {
        chat_id: to,
        text: "Payment support\nFrom: " + (message.from.first_name || "").replace(/\s+/g, " ") + (message.from.username ? " @" + message.from.username : "") +
          "\nTelegram ID: " + message.from.id +
          (last ? "\nLast payment: " + last.stars + " Stars, " + last.created_at + "\nCharge: " + last.charge_id : "\nNo payment saved") +
          "\n\n" + cmd[1].slice(0, 1500),
      });
      if (res && res.ok) text = t.sent;
    }
    await tg(env, "sendMessage", { chat_id: message.chat.id, text: text });
    return true;
  }
  return false;
}
