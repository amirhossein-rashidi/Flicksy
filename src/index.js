// Flicksy backend (Cloudflare Worker) - the router.
// Each feature lives in its own file in this folder.

import { handleSupportInvoice, handleFamily } from "./support.js";
import { handleProfileTitles } from "./profiletitles.js";
import { handleAccountGet, handleAccountSet, handleAccountDelete, handleEmailCode, handleEmailVerify } from "./account.js";
import { json } from "./util.js";
import { allow } from "./ratelimit.js";
import { authenticate, getOrCreateUser } from "./auth.js";
import { handleHealth } from "./health.js";
import { handleSearch } from "./search.js";
import { handleLibraryList, handleLibrarySet, handleLibraryDelete } from "./library.js";
import { handleLibraryReset } from "./libreset.js";
import { handleDiscover } from "./discover.js";
import { handleHomeRows } from "./homerows.js";
import { handleUpcoming } from "./upcoming.js";
import { handleTitle } from "./title.js";
import { handleTvInfo, handleSeasonEpisodes, handleEpisodesSet, handleEpisodeNoteSet } from "./episodes.js";
import {
  handleListsGet,
  handleListCreate,
  handleListUpdate,
  handleListDelete,
  handleListView,
  handleListItemSet,
} from "./lists.js";
import {
  handleCommentsGet,
  handleCommentCreate,
  handleCommentEdit,
  handleCommentDelete,
  handleCommentLike,
  handleCommentReport,
  handleCommentShare,
} from "./comments.js";
import { handleNotifPrefsGet, handleNotifPrefsSet } from "./notify.js";
import { handleFollowList } from "./followlist.js";
import { handleBadgePin } from "./badges.js";
import { handleRecap } from "./recap.js";
import { handleCut } from "./cut.js";
import { runCutDm } from "./cutdm.js";
import { handleTicketStatus, handleTicketSave, handleTicketGet } from "./cutticket.js";
import {
  handleListFollow,
  handleListFollowers,
  handleListsLeaderboard,
  handleListsWeekly,
  handleListsFollowed,
} from "./listfollows.js";
import { handleListShare } from "./share.js";
import { handleFeed, handleLeaderboard } from "./activity.js";
import { handlePerson } from "./person.js";
import { handleBotSetup, handleBotWebhook, handleInlineSettings } from "./bot.js";
import { handleShareImageSet, handleShareImageGet, handleImageProxy } from "./shareimg.js";
import { handleCardUpload, handleCardGet, handleCardShare } from "./cardimg.js";
import { handleImportBatch, handleImportListItems, handleImportSync, handleBackupExport, handleBackupSend } from "./backup.js";
import {
  handlePeopleSearch,
  handleProfile,
  handleFollow,
  handleUnfollow,
  handleFollowRequest,
  handleNotifications,
  handleNotificationsRead,
  handlePrivacyGet,
  handlePrivacySet,
  handleHeaderSet,
  handleHeaderOptions,
} from "./social.js";
import { dropAfter } from "./usercache.js";
import { handleFont } from "./fonts.js";

function tooMany() {
  return json({ error: "rate_limited" }, 429, { "retry-after": "30" });
}

export default {
  // the cron trigger (wrangler.jsonc) calls this every minute; it does nothing unless the Director's Cut message is switched on
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runCutDm(env));
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
      if (path === "/api/health") {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        if (!(await allow(env, "health", ip))) return tooMany();
        return await handleHealth(env);
      }

      // Owner only: /bot/setup?key=<the ADMIN_KEY secret>. Without that secret the page does not exist.
      if (path === "/bot/setup" && method === "GET") {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        if (!(await allow(env, "health", ip))) return tooMany();
        if (!env.ADMIN_KEY || url.searchParams.get("key") !== env.ADMIN_KEY) return json({ error: "not_found" }, 404);
        return await handleBotSetup(request, env);
      }
      if (path === "/bot/webhook" && method === "POST") {
        return await handleBotWebhook(request, env);
      }

      if (path.startsWith("/tmdb-img/") && method === "GET") {
        return await handleImageProxy(url);
      }

      if (path.startsWith("/font/") && method === "GET") {
        return await handleFont(url);
      }

      if (path.startsWith("/share/") && method === "GET") {
        return await handleShareImageGet(url, env);
      }

      if (path.startsWith("/ticket/") && method === "GET") {
        return await handleTicketGet(url, env);
      }

      if (path.startsWith("/card/") && method === "GET") {
        return await handleCardGet(url, env);
      }

      if (path.startsWith("/api/")) {
        const auth = await authenticate(request, env);
        if (auth.error) return json({ error: auth.error }, auth.status);

        let kind = "read";
        if (path === "/api/search") kind = "search";
        else if (path.startsWith("/api/import-")) kind = "import";
        else if (method !== "GET") kind = "write";
        if (!(await allow(env, kind, auth.user.id))) return tooMany();

        const user = await getOrCreateUser(env, auth.user, path === "/api/me");

        if (path === "/api/me") {
          // the app tells us its language, so the bot can answer in the same one
          const appLang = url.searchParams.get("lang");
          if (appLang && /^(en|fa|ar|tr|ru|es|fr|de)$/.test(appLang) && appLang !== user.app_lang) {
            try {
              await env.DB.prepare("UPDATE users SET app_lang = ?1 WHERE id = ?2").bind(appLang, user.id).run();
              user.app_lang = appLang;
            } catch (e) {
              // the column is added by migration 7
            }
          }
          return json({ user: user });
        }
        if (path === "/api/search" && method === "GET") {
          return await handleSearch(url, env, user);
        }
        if (path === "/api/library") {
          if (method === "GET") return await handleLibraryList(url, env, user);
          if (method === "PUT") return await dropAfter(env, user, handleLibrarySet(request, env, user));
          if (method === "DELETE") return await dropAfter(env, user, handleLibraryDelete(url, env, user));
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/library-reset" && method === "POST") {
          return await dropAfter(env, user, handleLibraryReset(request, env, user), true);
        }
        if (path === "/api/discover" && method === "GET") {
          return await handleDiscover(url, env, user);
        }
        if (path === "/api/home-rows" && method === "GET") {
          return await handleHomeRows(url, env, user);
        }
        if (path === "/api/upcoming" && method === "GET") {
          return await handleUpcoming(url, env, user);
        }
        if (path === "/api/title" && method === "GET") {
          return await handleTitle(url, env, user);
        }
        if (path === "/api/tv" && method === "GET") {
          return await handleTvInfo(url, env, user);
        }
        if (path === "/api/episodes") {
          if (method === "GET") return await handleSeasonEpisodes(url, env, user);
          if (method === "PUT") return await dropAfter(env, user, handleEpisodesSet(request, env, user), false, true);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/episode-note") {
          if (method === "PUT") return await handleEpisodeNoteSet(request, env, user);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/comments") {
          if (method === "GET") return await handleCommentsGet(url, env, user);
          if (method === "POST") return await dropAfter(env, user, handleCommentCreate(request, env, user), false, true);
          if (method === "PUT") return await dropAfter(env, user, handleCommentEdit(request, env, user), false, true);
          if (method === "DELETE") return await dropAfter(env, user, handleCommentDelete(url, env, user), false, true);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/comment-like" && method === "PUT") return await handleCommentLike(request, env, user);
        if (path === "/api/comment-report" && method === "POST") return await handleCommentReport(request, env, user);
        if (path === "/api/notif-prefs") {
          if (method === "GET") return await handleNotifPrefsGet(url, env, user);
          if (method === "PUT") return await handleNotifPrefsSet(request, env, user);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/comment-share" && method === "POST") return await handleCommentShare(request, env, user);
        if (path === "/api/lists") {
          if (method === "GET") return await handleListsGet(url, env, user);
          if (method === "POST") return await dropAfter(env, user, handleListCreate(request, env, user), false, true);
          if (method === "PUT") return await dropAfter(env, user, handleListUpdate(request, env, user), false, true);
          if (method === "DELETE") return await dropAfter(env, user, handleListDelete(url, env, user), false, true);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/list" && method === "GET") {
          return await handleListView(url, env, user);
        }
        if (path === "/api/list-items" && method === "PUT") {
          return await handleListItemSet(request, env, user);
        }
        if (path === "/api/inline-settings" && method === "PUT") {
          return await handleInlineSettings(request, env, user);
        }
        if (path === "/api/card-upload" && method === "POST") {
          return await handleCardUpload(request, env, user);
        }
        if (path === "/api/card-share" && method === "POST") {
          return await handleCardShare(request, env, user);
        }
        if (path === "/api/list-share-image" && method === "POST") {
          return await handleShareImageSet(request, env, user);
        }
        if (path === "/api/list-share" && method === "POST") {
          return await handleListShare(request, env, user);
        }
        if (path === "/api/profile-titles" && method === "GET") {
          return await handleProfileTitles(url, env, user);
        }
        if (path === "/api/account") {
          if (method === "GET") return await handleAccountGet(env, user);
          if (method === "PUT") return await handleAccountSet(request, env, user);
          if (method === "DELETE") return await handleAccountDelete(request, env, user);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/account/email-code" && method === "POST") {
          return await handleEmailCode(request, env, user);
        }
        if (path === "/api/account/email-verify" && method === "POST") {
          return await handleEmailVerify(request, env, user);
        }
        if (path === "/api/people-search" && method === "GET") {
          return await handlePeopleSearch(url, env, user);
        }
        if (path === "/api/person" && method === "GET") {
          return await handlePerson(url, env, user);
        }
        if (path === "/api/feed" && method === "GET") {
          return await handleFeed(url, env, user);
        }
        if (path === "/api/leaderboard" && method === "GET") {
          if (url.searchParams.get("kind") === "lists") return await handleListsLeaderboard(url, env, user);
          return await handleLeaderboard(url, env, user);
        }
        if (path === "/api/follow-list" && method === "GET") {
          return await handleFollowList(url, env, user);
        }
        if (path === "/api/list-follow") {
          return await handleListFollow(request, url, env, user);
        }
        if (path === "/api/list-followers" && method === "GET") {
          return await handleListFollowers(url, env, user);
        }
        if (path === "/api/lists-weekly" && method === "GET") {
          return await handleListsWeekly(url, env, user);
        }
        if (path === "/api/lists-followed" && method === "GET") {
          return await handleListsFollowed(url, env, user);
        }
        if (path === "/api/recap" && method === "GET") {
          return await handleRecap(url, env, user);
        }
        if (path === "/api/card-ticket") {
          if (method === "GET") return await handleTicketStatus(env, user);
          if (method === "POST") return await handleTicketSave(request, env, user);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/cut" && method === "GET") {
          return await handleCut(url, env, user);
        }
        if (path === "/api/profile" && method === "GET") {
          return await handleProfile(url, env, user);
        }
        if (path === "/api/support-invoice" && method === "POST") {
          return await handleSupportInvoice(request, env, user);
        }
        if (path === "/api/family" && method === "GET") {
          return await handleFamily(env, user);
        }
        if (path === "/api/follow") {
          if (method === "POST") return await handleFollow(request, env, user);
          if (method === "DELETE") return await handleUnfollow(url, env, user);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/follow-requests" && method === "POST") {
          return await handleFollowRequest(request, env, user);
        }
        if (path === "/api/notifications" && method === "GET") {
          return await handleNotifications(url, env, user);
        }
        if (path === "/api/notifications-read" && method === "POST") {
          return await handleNotificationsRead(request, env, user);
        }
        if (path === "/api/privacy") {
          if (method === "GET") return await handlePrivacyGet(url, env, user);
          if (method === "PUT") return await handlePrivacySet(request, env, user);
          return json({ error: "method_not_allowed" }, 405);
        }
        if (path === "/api/profile-header" && method === "PUT") {
          return await handleHeaderSet(request, env, user);
        }
        if (path === "/api/badge-pin" && method === "PUT") {
          return await handleBadgePin(request, env, user);
        }
        if (path === "/api/header-options" && method === "GET") {
          return await handleHeaderOptions(url, env, user);
        }
        if (path === "/api/import-batch" && method === "POST") {
          return await handleImportBatch(request, env, user);
        }
        if (path === "/api/import-sync" && method === "POST") {
          return await dropAfter(env, user, handleImportSync(request, env, user));
        }
        if (path === "/api/import-list-items" && method === "POST") {
          return await dropAfter(env, user, handleImportListItems(request, env, user), false, true);
        }
        if (path === "/api/backup-export" && method === "GET") {
          return await handleBackupExport(url, env, user);
        }
        if (path === "/api/backup-send" && method === "POST") {
          return await handleBackupSend(request, env, user);
        }
        return json({ error: "not_found" }, 404);
      }

      return env.ASSETS.fetch(request);
    } catch (e) {
      return json({ error: "server_error" }, 500);
    }
  },
};
