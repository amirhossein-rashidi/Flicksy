<p align="center">
  <img src="docs/icon.png" alt="Flicksy logo" width="140">
</p>

<h1 align="center">Flicksy</h1>

<p align="center"><b>Movie and series tracker, as a Telegram Mini App.</b></p>

<p align="center">
  <img alt="License: All rights reserved" src="https://img.shields.io/badge/license-All%20rights%20reserved-8b5cf6">
  <img alt="Platform: Telegram Mini App" src="https://img.shields.io/badge/platform-Telegram%20Mini%20App-26A5E4?logo=telegram&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white">
  <img alt="Database: Cloudflare D1" src="https://img.shields.io/badge/database-D1-F38020">
  <img alt="Data: TMDB" src="https://img.shields.io/badge/data-TMDB-01B4E4?logo=themoviedatabase&logoColor=white">
</p>

<p align="center">
  <a href="https://t.me/flicksyrobot">Open in Telegram</a> ·
  <a href="https://t.me/flicksyapp">Channel</a> ·
  <a href="https://flicksy.cv">Website</a>
</p>

## Screenshots

<!-- PLACEHOLDERS: add the images to docs/screenshots/ and replace each "coming soon" cell with
     <img src="docs/screenshots/home.png" width="220"> (and so on). -->

| Home | Title page | Profile | Director's Cut |
| :---: | :---: | :---: | :---: |
| *Screenshot coming soon* | *Screenshot coming soon* | *Screenshot coming soon* | *Screenshot coming soon* |

## Features

- **Tracking:** movies and series with want, watching, watched, paused and dropped statuses, episode progress and rewatches.
- **Ratings:** rate what you watch, and note how an episode made you feel and who your favourite actor was.
- **Discover:** search titles and people, browse popular and top rated titles, open actor pages.
- **Lists:** public, followers-only or private lists that can be shared and followed.
- **Social:** profiles, follow requests, activity feed, notifications, comments and leaderboards.
- **Badges:** progress ladders and seasonal badges.
- **Recaps:** monthly and yearly recaps, share cards, and **Director’s Cut**, your year as a story of cards (currently in English).
- **Import:** bring your history from IMDb, TV Time, Letterboxd, Bingers or a Flicksy backup, or add titles by link.
- **Export:** download a backup of your data.
- **Telegram bot:** inline search, menu, a surprise pick from your watchlist and backup.
- **Appearance:** dark and black backgrounds and a choice of fonts.
- **8 languages:** English, Persian, Arabic, Turkish, Russian, Spanish, French and German.

## Tech stack

| Part | Technology |
| --- | --- |
| Backend | [Cloudflare Workers](https://workers.cloudflare.com/) |
| Database | [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite) |
| Frontend | Plain JavaScript and CSS, no build step |
| Platform | [Telegram Mini App](https://core.telegram.org/bots/webapps) and Bot API |
| Movie data | [TMDB API](https://developer.themoviedb.org/) |

## Project layout

```text
src/            Worker code: router (index.js), API routes, bot, TMDB access
public/         Static Mini App: scripts, styles, fonts
db/schema.sql   Database schema and numbered migrations
wrangler.jsonc  Worker configuration
LIMITS.md       Free-plan limits and how to lift them
```

## Self-hosting

These notes describe how the project is set up. They do not grant permission to run a copy (see [License](#license)).

You need a Cloudflare account, a Telegram bot from [@BotFather](https://t.me/BotFather) and a TMDB API read access token.

1. Create the database, then put its `database_id` in `wrangler.jsonc`:

   ```sh
   npx wrangler d1 create flicksy-db
   npx wrangler d1 execute flicksy-db --remote --file=db/schema.sql
   ```

2. Add the secrets and deploy:

   ```sh
   npx wrangler secret put BOT_TOKEN
   npx wrangler secret put TMDB_TOKEN
   npx wrangler secret put ADMIN_KEY
   npx wrangler deploy
   ```

3. Open `https://<your-worker-url>/bot/setup?key=<ADMIN_KEY>` once to register the webhook and bot menu.

| Variable | Required | Purpose |
| --- | :---: | --- |
| `BOT_TOKEN` | yes | Telegram bot token, also used to verify Mini App sign-ins |
| `TMDB_TOKEN` | yes | TMDB API read access token |
| `ADMIN_KEY` | for setup | Protects `/bot/setup` |
| `RESEND_API_KEY`, `EMAIL_FROM` | no | Email verification |
| `SUPPORT_CHAT_ID` | no | Telegram chat that receives support messages |
| `FLICKSY_PLAN` | no | Set to `unlimited` to lift the free-plan limits, see [LIMITS.md](LIMITS.md) |

Some bot usernames and links are written into the code.

When you change a file in `public/`, raise its `?v=` number in `public/index.html` so Telegram loads the new copy.

## License

Copyright © 2026 Flicksy. **All rights reserved.**

The source is public so that people can view and review the project. No permission is given to copy, modify, distribute or run it, in whole or in part, without written permission. The Flicksy name and logo are included in this.

Third-party parts keep their own licenses; the fonts in `public/fonts` are under the SIL Open Font License.

## Credits

Movie and series data and images come from [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
