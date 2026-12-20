# Limits

Every limit we put into Flicksy on purpose, in one place: what it is, why it is there, where it lives in the code, and
how to take it away. Keep this file up to date (see "Adding a new limit" at the end).

## The decision (December 2026)

Flicksy stays on the Cloudflare **free plan until about 1000 users**. After that it moves to **its own server**. These
limits exist only to get to that point without the app stopping for a day. On the day of the move they are all removed
with one setting (below). Everything else in the app stays as it is.

## The switch

Set the variable `FLICKSY_PLAN` to `unlimited` (`server` and `paid` mean the same). On Cloudflare: Workers > Settings >
Variables. On a server: an environment variable of the same name. Nothing else in the code needs to change.

To change just one number, set the variable written next to it in the table. A variable always wins over the plan.
The numbers live in `src/limits.js`.

## Limits we added (all in `src/limits.js`)

| Limit | Variable | Free plan | `unlimited` | What it does | Where it is used |
|---|---|---|---|---|---|
| Import budget per day | `IMPORT_DAILY_WRITES` | 45000 rows | off | All imports together may write this many database rows per UTC day. After that, big imports wait until midnight UTC. `0` or `off` = no limit. | `src/importbudget.js`, `src/backup.js` (`handleImportBatch`, `importEntries`), `public/backup.js` (shows the "Imports are busy" message) |
| Free allowance per person | `IMPORT_FREE_WRITES` | 3000 rows | 3000 rows | A person who has imported less than this today is never held back, even when the budget is gone (about one normal import: 150 titles, 600 episodes). | `src/importbudget.js` |
| Badge cache time | `BADGE_CACHE_SECONDS` | 600 (10 minutes) | 21600 (6 hours) | How long a person's badge counts are reused. | `src/badges.js` |
| Badges kept after a change | `BADGES_KEPT_ON_WRITE` | true | false | Free: an ordinary change (marking an episode, a rating...) does not clear the badge counts, so a new badge can show up to 10 minutes late. Unlimited: every change clears them and a new badge shows at once. Importing and resetting the library always clear them. | `src/usercache.js` (`dropAfter`), `src/index.js` (reset route passes `true`) |
| Exports per hour | `EXPORTS_PER_HOUR` | 5 | off | How many times one person may press "Export my data" (or the bot's "Export backup") per hour. Each export reads the person's whole library once. Over the limit, the person sees a friendly message with the minutes to wait, nothing else breaks. A failed send does not use up a try. The count is kept in memory (no database), so it is approximate. `0` or `off` = no limit. | `src/exportguard.js`, `src/backup.js` (`handleBackupSend`), `public/settings-data.js` (shows the wait message) |

What the person sees on the free plan: a new badge can be a few minutes late, and on a day when the import budget is
gone, a big import stops with a clear message and can be continued later by choosing the same file again (nothing is
lost or doubled).

## Changes that save database work but are NOT limits (keep them, also on a server)

- Badge queries read each table once instead of four or five times (`src/badges.js`). Same results (tested old vs new).
- The sign-up rank for the "founder" and "early" badges stops counting at 1001 (`src/badges.js`).
- The Profile tab is kept for 10 minutes when you come back to it, like Home and Discover (`tabIsFresh` in
  `public/app.js`). It is rebuilt at once after any change of yours, a language change, or a tap on the tab again.

## Limits that were already in the code (not plan related)

| What | Value | Where |
|---|---|---|
| Requests per person per minute | read 120, search 30, write 40, import 150; health page 10 per IP | `src/ratelimit.js` (`LIMITS`) |
| Titles per import request | 10 | `src/backup.js` (`MAX_ENTRIES`) |
| Episodes per import request | 4000 | `src/backup.js` (`MAX_EPISODES`) |
| Titles per imported list | 200 | `src/backup.js` (`MAX_LIST_ITEMS`) |
| Cut DM campaign: people per minute | 6 (the free plan allows about 50 requests per run and each person needs about 7) | `src/cutconfig.js` (`DM_BATCH`) |

On your own server `DM_BATCH` can be raised (check Telegram's own sending limits first).

## Ceilings of the Cloudflare free plan (not ours; checked on 18 Dec 2026, verify in the Cloudflare docs)

- Database (D1): 5 million rows read and 100 thousand rows written per day. When one is passed, database queries fail
  until midnight UTC. Each index on a table adds one written row to every insert.
- Workers: 100 thousand requests per day (files of the app itself are free), 10 ms of processor time per request, 50
  requests to other services (including database queries) per request.
- Where to look: Cloudflare dashboard > D1 > flicksy-db > Insights / Metrics (rows read and written, slowest queries);
  Workers & Pages > flicksy > Metrics (requests, errors, "Exceeded CPU Time Limits").

## Day of the move (checklist)

1. Set `FLICKSY_PLAN=unlimited`. Import budget off, badges instant again.
2. Raise `DM_BATCH` in `src/cutconfig.js` if a Cut DM campaign is still to run.
3. Optional: remove `IMPORT_DAILY_WRITES`, `IMPORT_FREE_WRITES`, `BADGE_CACHE_SECONDS`, `BADGES_KEPT_ON_WRITE` if you set any.
4. Look at the "kept" list above and decide if you still want each (they are harmless).
5. Moving off Cloudflare itself is a separate project: the code is a Cloudflare Worker that uses D1 (`env.DB.prepare`,
   `.batch`, `meta.rows_written`), a cron every minute, and static assets. Options: run it with the same engine
   (`workerd`) on the server with SQLite instead of D1, or replace those pieces. The SQL is plain SQLite. When
   `rows_written` is not reported, imports count an estimate, so nothing breaks.

## Not measured yet

- Processor time per request on heavy routes (import, Cut). Check "Exceeded CPU Time Limits" in the Workers metrics.
- The Cut DM campaign (`DM_MODE = "live"`, not before 30 Dec 2026 18:00 Tehran): building one person's cut reads a lot
  of rows, so a campaign to hundreds of people in a few hours can use a large part of the day's reads. Estimate it
  before switching to `live`.
- Re-read the database Insights (top queries by rows read) after the changes of 18 Dec 2026 and every few weeks.

## Adding a new limit

1. Add it to `src/limits.js`: a free value, an `unlimited` value, a one-line meaning and its variable name.
2. In the code read it with `limitsOf(env).name`; never write the number in the code.
3. Add a row to the table above (what it does, where it is used) and tell the person what it changes for them.
4. If it is not plan related (a safety limit), add it to "already in the code" instead.
