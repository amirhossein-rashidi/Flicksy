// Settings > Import watchlist and Settings > Export my data. Needs settings.js (FX.set).
// Import: a flat page that says what we can import, then opens the file chooser of the existing importer (backup.js),
// which finds out by itself what kind of file it is.
// Export: a flat page with the two files you get (flicksy.csv for other apps, flicksy-backup.json to restore here) and
// one button. It calls POST /api/backup-send (src/backup.js), which sends both files to your chat with the bot.
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !FX.set || !window.I18N) return;
  var S = FX.set;
  var el = FX.el;
  var st = S.st;

  // Only English and Persian for now; the other languages show English until they are translated.
  S.addStrings({
    "en": {
      "im_intro": "We can import any of these:",
      "im_tv": "From TV Time",
      "im_tv_m": "Data export (ZIP or CSV files)",
      "im_tv_d": "Movies and shows you watched with the watch dates, your watchlist and your movie ratings.",
      "im_imdb": "From IMDb or Bingers",
      "im_imdb_m": "IMDb CSV exports · Bingers export",
      "im_imdb_d": "From IMDb: ratings, watchlist and lists. From Bingers: library, watches, ratings and lists.",
      "im_lb": "From Letterboxd",
      "im_lb_m": "",
      "im_lb_d": "Films you watched with dates, ratings, your watchlist and your lists.",
      "im_fx": "From a Flicksy backup",
      "im_fx_m": ".json file",
      "im_fx_d": "The backup you get from Export my data. Brings back your library, episodes, ratings, moods and lists.",
      "im_other": "From another app",
      "im_other_m": "CSV with a title or IMDb ID column",
      "im_other_d": "Works with most exports. What we can add depends on what is in the file.",
      "im_unsure": "Not sure? Choose it anyway, we'll check it for you.",
      "im_choose": "Choose export file",
      "im_choose_n": "ZIP, CSV or JSON — nothing you already have is deleted.",
      "im_link": "Add titles by link",
      "ex_intro": "Take your shows, movies, history, ratings and lists to other apps. You get two files in your chat with the bot.",
      "ex_csv_d": "Your movies, shows and every episode you've watched, with TMDB and IMDb IDs, dates, ratings and lists. Movie columns use Letterboxd's own names, so it uploads there directly (it imports movies only).",
      "ex_json_d": "Everything in one file, to restore into Flicksy later.",
      "ex_note": "The files are sent to your chat with the bot.",
      "ex_busy": "Sending…",
      "ex_done": "Sent! Check your chat with the bot.",
      "ex_wait": "You just exported. The files are in your chat with the bot. You can export again in about {n} min.",
      "ex_fail": "Couldn't send the files. Open the chat with the bot, press Start, and try again."
    },
    "fa": {
      "im_intro": "از این‌ها می‌تونیم وارد کنیم:",
      "im_tv": "از TV Time",
      "im_tv_m": "خروجی دیتا (ZIP یا فایل‌های CSV)",
      "im_tv_d": "فیلم‌ها و سریال‌هایی که دیدی با تاریخ دیدن، واچ‌لیستت و امتیاز فیلم‌ها.",
      "im_imdb": "از IMDb یا Bingers",
      "im_imdb_m": "فایل‌های CSV از IMDb · خروجی Bingers",
      "im_imdb_d": "از IMDb: امتیازها، واچ‌لیست و لیست‌ها. از Bingers: لایبرری، تماشاها، امتیازها و لیست‌ها.",
      "im_lb": "از Letterboxd",
      "im_lb_m": "",
      "im_lb_d": "فیلم‌هایی که دیدی با تاریخ، امتیازها، واچ‌لیست و لیست‌هات.",
      "im_fx": "از بکاپ Flicksy",
      "im_fx_m": "فایل .json",
      "im_fx_d": "بکاپی که از «خروجی گرفتن از داده‌هام» می‌گیری. لایبرری، اپیزودها، امتیازها، حس‌وحال‌ها و لیست‌هات برمی‌گرده.",
      "im_other": "از یک اپ دیگه",
      "im_other_m": "CSV با ستون اسم یا IMDb ID",
      "im_other_d": "با بیشتر خروجی‌ها کار می‌کنه. اینکه چی اضافه بشه به محتوای فایل بستگی داره.",
      "im_unsure": "مطمئن نیستی؟ همین رو انتخاب کن، خودمون بررسیش می‌کنیم.",
      "im_choose": "انتخاب فایل",
      "im_choose_n": "ZIP، CSV یا JSON — چیزی از اطلاعات فعلیت پاک نمی‌شه.",
      "im_link": "افزودن عنوان با لینک",
      "ex_intro": "سریال‌ها، فیلم‌ها، سابقه‌ی تماشا، امتیازها و لیست‌هات رو برای بردن به اپ‌های دیگه آماده می‌کنیم. دو تا فایل توی چتت با ربات میاد.",
      "ex_csv_d": "فیلم‌ها، سریال‌ها و هر قسمتی که دیدی، با شناسه‌ی TMDB و IMDb، تاریخ، امتیاز و لیست‌ها. ستون‌های فیلم‌ها همون اسم‌های Letterboxd رو دارن، پس مستقیم اونجا آپلود می‌شه (اونجا فقط فیلم‌ها وارد می‌شن).",
      "ex_json_d": "همه‌چیز توی یه فایل، برای برگردوندن به فلیکسی.",
      "ex_note": "فایل‌ها توی چتت با ربات فرستاده می‌شن.",
      "ex_busy": "دارم می‌فرستم…",
      "ex_done": "فرستاده شد! چتت با ربات رو ببین.",
      "ex_wait": "همین الان اکسپورت گرفتی. فایل‌ها توی چتت با رباته. حدود {n} دقیقه‌ی دیگه می‌تونی دوباره بگیری.",
      "ex_fail": "فایل‌ها فرستاده نشد. چت ربات رو باز کن، Start رو بزن و دوباره امتحان کن."
    }
  });

  var SOURCES = ["tv", "imdb", "lb", "fx", "other"];

  function openImport() {
    S.page(st("m_import"), function (body) {
      body.appendChild(el("p", "flat-intro", st("im_intro")));

      SOURCES.forEach(function (k, i) {
        var item = el("div", "flat-item" + (i === SOURCES.length - 1 ? " last" : ""));
        item.appendChild(el("p", "ftitle", st("im_" + k)));
        var meta = st("im_" + k + "_m");
        if (meta) item.appendChild(el("p", "fmeta", meta));
        item.appendChild(el("p", "fdesc", st("im_" + k + "_d")));
        body.appendChild(item);
      });

      body.appendChild(el("p", "flat-note", st("im_unsure")));

      // the old backup page opens with the file chooser already showing; it reads, previews and imports
      var choose = FX.button("big-pill", st("im_choose"), function () {
        FX.haptic();
        if (FX.openBackup) FX.openBackup({ pick: true }); else S.soonToast();
      });
      body.appendChild(choose);
      body.appendChild(el("p", "pill-note", st("im_choose_n")));

      // "Add by link" lives on the old backup page, so it stays reachable from here
      body.appendChild(FX.button("flat-link", st("im_link"), function () {
        FX.haptic();
        if (FX.openBackup) FX.openBackup(); else S.soonToast();
      }));
    });
  }

  // ---------- Export ----------

  function exportFile(name, desc, last) {
    var item = el("div", "flat-item" + (last ? " last" : ""));
    var n = el("p", "fname", name);
    n.setAttribute("dir", "ltr");
    item.appendChild(n);
    item.appendChild(el("p", "fdesc", desc));
    return item;
  }

  function openExport() {
    S.page(st("m_export"), function (body) {
      body.appendChild(el("p", "flat-intro", st("ex_intro")));
      body.appendChild(exportFile("flicksy.csv", st("ex_csv_d"), false));
      body.appendChild(exportFile("flicksy-backup.json", st("ex_json_d"), true));

      var label = st("m_export");
      var btn = FX.button("big-pill", label, function () {
        if (btn.disabled) return;
        FX.haptic();
        btn.disabled = true;
        btn.textContent = st("ex_busy");
        var done = function () { btn.disabled = false; btn.textContent = label; };
        FX.api("/api/backup-send", { method: "POST", body: {} }).then(function (res) {
          done();
          if (res.status === 200 && res.data && res.data.ok) { FX.toast(st("ex_done")); return; }
          if (res.status === 429 && res.data && res.data.error === "export_wait") {
            var minutes = Math.max(1, Math.ceil((res.data.retry_after || 60) / 60));
            FX.toast(st("ex_wait").replace("{n}", minutes));
            return;
          }
          FX.toast(st("ex_fail"), true);
        }).catch(function () { done(); FX.toast(st("ex_fail"), true); });
      });
      body.appendChild(btn);
      body.appendChild(el("p", "pill-note", st("ex_note")));
    });
  }

  // The menu keeps its own translated name for this row ("m_import"), so no label here.
  FX.settingsItems["import"] = { open: openImport };
  // same for "m_export"
  FX.settingsItems["export"] = { open: openExport };
})();
