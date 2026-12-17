// Settings > Reset library. A flat page of tick rows; "Review reset" asks once, then clears only what is ticked.
// Talks to POST /api/library-reset (src/libreset.js). Needs settings.js (FX.set).
// To add a part later (for example "favorites"): add a line to PARTS here and the same key in src/libreset.js.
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
      "rs_i1": "Your profile, followers, comments and settings stay.",
      "rs_i2": "Choose what to clear.",
      "rs_tracked": "Tracked shows and movies",
      "rs_tracked_s": "Clear your library and the status of every title. Their ratings and moods go with them.",
      "rs_history": "Watch history",
      "rs_history_s": "Clear watched episodes and watch dates. Titles marked watched go back to your watchlist.",
      "rs_ratings": "Ratings",
      "rs_ratings_s": "Clear your movie, show and episode ratings.",
      "rs_moods": "Moods and favorite actors",
      "rs_moods_s": "Clear how you felt and the favorite actors you picked.",
      "rs_lists": "Lists you created",
      "rs_lists_s": "Delete your lists and everything in them.",
      "rs_saved": "Saved lists",
      "rs_saved_s": "Stop following other people's lists.",
      "rs_review": "Review reset",
      "rs_confirm_t": "Clear the selected items?",
      "rs_confirm_b": "This can't be undone.",
      "rs_confirm_ok": "Clear",
      "rs_cancel": "Cancel",
      "rs_backup": "Back up first",
      "rs_done": "Done. Your selection was cleared.",
      "rs_fail": "Couldn't reset. Try again."
    },
    "fa": {
      "rs_i1": "پروفایل، فالوورها، کامنت‌ها و تنظیماتت می‌مونن.",
      "rs_i2": "انتخاب کن چی پاک بشه.",
      "rs_tracked": "فیلم و سریال‌های لایبرری",
      "rs_tracked_s": "لایبرری و وضعیت همه‌ی عنوان‌ها پاک می‌شه. امتیاز و حس‌وحالشون هم باهاشون می‌ره.",
      "rs_history": "تاریخچه‌ی تماشا",
      "rs_history_s": "اپیزودهای دیده‌شده و تاریخ دیدن پاک می‌شن. عنوان‌های دیده‌شده برمی‌گردن به واچ‌لیست.",
      "rs_ratings": "امتیازها",
      "rs_ratings_s": "امتیاز فیلم، سریال و اپیزودها پاک می‌شه.",
      "rs_moods": "حس‌وحال و بازیگر محبوب",
      "rs_moods_s": "حس‌وحال‌هات و بازیگرهای محبوبی که انتخاب کردی پاک می‌شن.",
      "rs_lists": "لیست‌هایی که ساختی",
      "rs_lists_s": "لیست‌هات و هرچی توشونه پاک می‌شه.",
      "rs_saved": "لیست‌های ذخیره‌شده",
      "rs_saved_s": "دیگه لیست بقیه رو دنبال نمی‌کنی.",
      "rs_review": "بررسی ریست",
      "rs_confirm_t": "موارد انتخاب‌شده پاک بشه؟",
      "rs_confirm_b": "برگشت‌پذیر نیست.",
      "rs_confirm_ok": "پاک کن",
      "rs_cancel": "انصراف",
      "rs_backup": "اول بکاپ بگیر",
      "rs_done": "انجام شد. موارد انتخابی پاک شد.",
      "rs_fail": "ریست نشد. دوباره امتحان کن."
    }
  });

  // key = the part name sent to the server; same order as on the page
  var PARTS = [
    { key: "tracked", t: "rs_tracked", s: "rs_tracked_s" },
    { key: "history", t: "rs_history", s: "rs_history_s" },
    { key: "ratings", t: "rs_ratings", s: "rs_ratings_s" },
    { key: "moods", t: "rs_moods", s: "rs_moods_s" },
    { key: "lists", t: "rs_lists", s: "rs_lists_s" },
    { key: "saved_lists", t: "rs_saved", s: "rs_saved_s" }
  ];
  var CHECK = '<svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg>';

  // The one question. run() sends the request and answers true when it worked.
  function openConfirm(keys, run) {
    FX.openSheet(function (sh) {
      sh.classList.add("rs-sheet");
      sh.appendChild(el("div", "sheet-title", st("rs_confirm_t")));
      var ul = el("ul", "rs-sel");
      PARTS.forEach(function (p) {
        if (keys.indexOf(p.key) !== -1) ul.appendChild(el("li", "", st(p.t)));
      });
      sh.appendChild(ul);
      sh.appendChild(el("p", "rs-warn", st("rs_confirm_b")));

      var btns = el("div", "rs-btns");
      var cancel = FX.button("rs-btn", st("rs_cancel"), function () { FX.closeSheet(); });
      var ok = FX.button("rs-btn danger", st("rs_confirm_ok"), function () {
        ok.disabled = true;
        run().then(function (done) { if (!done) ok.disabled = false; });
      });
      btns.appendChild(cancel);
      btns.appendChild(ok);
      sh.appendChild(btns);

      if (FX.openBackup) {
        sh.appendChild(FX.button("rs-link", st("rs_backup"), function () { FX.closeSheet(); FX.openBackup(); }));
      }
    });
  }

  function openReset() {
    S.page(st("m_reset"), function (body) {
      var intro = el("p", "flat-intro");
      intro.appendChild(document.createTextNode(st("rs_i1")));
      intro.appendChild(document.createElement("br"));
      intro.appendChild(el("b", "", st("rs_i2")));
      body.appendChild(intro);

      var chosen = {};
      var rows = [];
      var review = FX.button("big-pill", st("rs_review"), function () {
        var keys = PARTS.map(function (p) { return p.key; }).filter(function (k) { return chosen[k]; });
        if (!keys.length) return;
        FX.haptic();
        openConfirm(keys, function () { return send(keys); });
      });
      review.disabled = true;

      function sync() { review.disabled = !PARTS.some(function (p) { return chosen[p.key]; }); }

      function send(keys) {
        return FX.api("/api/library-reset", { method: "POST", body: { parts: keys } }).then(function (res) {
          if (res.status !== 200) { FX.toast(st("rs_fail"), true); return false; }
          chosen = {};
          rows.forEach(function (r) { r.classList.remove("checked"); r.setAttribute("aria-pressed", "false"); });
          sync();
          FX.closeSheet();
          FX.haptic();
          FX.toast(st("rs_done"));
          FX.rerender();
          return true;
        }).catch(function () { FX.toast(I18N.t("err_network"), true); return false; });
      }

      var list = el("div", "rs-list");
      PARTS.forEach(function (p, i) {
        var r = FX.button("reset-row" + (i === PARTS.length - 1 ? " last" : ""), null, function () {
          var on = !chosen[p.key];
          if (on) chosen[p.key] = true; else delete chosen[p.key];
          r.classList.toggle("checked", on);
          r.setAttribute("aria-pressed", on ? "true" : "false");
          FX.haptic();
          sync();
        });
        r.setAttribute("aria-pressed", "false");
        var box = el("span", "cbox");
        box.innerHTML = CHECK;
        var tx = el("span", "");
        tx.appendChild(el("span", "tt", st(p.t)));
        tx.appendChild(el("span", "rd", st(p.s)));
        r.appendChild(box);
        r.appendChild(tx);
        rows.push(r);
        list.appendChild(r);
      });
      body.appendChild(list);
      body.appendChild(review);
    });
  }

  // The menu keeps its own translated name for this row ("m_reset"), so no label here.
  FX.settingsItems.reset = { open: openReset };
})();
