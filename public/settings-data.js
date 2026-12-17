// Settings > Import watchlist. A flat page that says what we can import, then opens the file chooser of the
// existing importer (backup.js), which finds out by itself what kind of file it is. Needs settings.js (FX.set).
// The Export page will be added to this file later.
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
      "im_link": "Add titles by link"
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
      "im_link": "افزودن عنوان با لینک"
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

  // The menu keeps its own translated name for this row ("m_import"), so no label here.
  FX.settingsItems["import"] = { open: openImport };
})();
