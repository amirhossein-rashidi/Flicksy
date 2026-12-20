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

  // All 8 languages (en, fa, ar, tr, ru, es, fr, de). The Arabic, Turkish, Russian, Spanish, French and German texts were
  // written without a native check: have a native speaker look at them when possible.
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
    },
    "ar": {
      "rs_i1": "ملفك الشخصي ومتابعوك وتعليقاتك وإعداداتك تبقى كما هي.",
      "rs_i2": "اختر ما تريد مسحه.",
      "rs_tracked": "الأفلام والمسلسلات المتابَعة",
      "rs_tracked_s": "يمسح مكتبتك وحالة كل عنوان. وتُمسح معها تقييماتها ومزاجاتها.",
      "rs_history": "سجلّ المشاهدة",
      "rs_history_s": "يمسح الحلقات المشاهدة وتواريخ المشاهدة. وتعود العناوين المعلَّمة كمشاهَدة إلى قائمة المشاهدة.",
      "rs_ratings": "التقييمات",
      "rs_ratings_s": "يمسح تقييماتك للأفلام والمسلسلات والحلقات.",
      "rs_moods": "المزاجات والممثلون المفضلون",
      "rs_moods_s": "يمسح شعورك تجاه العناوين والممثلين المفضلين الذين اخترتهم.",
      "rs_lists": "القوائم التي أنشأتها",
      "rs_lists_s": "يحذف قوائمك وكل ما فيها.",
      "rs_saved": "القوائم المحفوظة",
      "rs_saved_s": "تتوقف عن متابعة قوائم الآخرين.",
      "rs_review": "مراجعة إعادة الضبط",
      "rs_confirm_t": "مسح العناصر المحددة؟",
      "rs_confirm_b": "لا يمكن التراجع عن هذا.",
      "rs_confirm_ok": "مسح",
      "rs_cancel": "إلغاء",
      "rs_backup": "انسخ احتياطيًا أولًا",
      "rs_done": "تم. مُسح ما حددته.",
      "rs_fail": "تعذّرت إعادة الضبط. حاول مرة أخرى."
    },
    "tr": {
      "rs_i1": "Profilin, takipçilerin, yorumların ve ayarların kalır.",
      "rs_i2": "Neyin temizleneceğini seç.",
      "rs_tracked": "Takip edilen diziler ve filmler",
      "rs_tracked_s": "Kitaplığını ve her yapımın durumunu temizler. Puanları ve ruh halleri de onlarla gider.",
      "rs_history": "İzleme geçmişi",
      "rs_history_s": "İzlenen bölümleri ve izleme tarihlerini temizler. İzlendi işaretli yapımlar izleme listene döner.",
      "rs_ratings": "Puanlar",
      "rs_ratings_s": "Film, dizi ve bölüm puanlarını temizler.",
      "rs_moods": "Ruh halleri ve favori oyuncular",
      "rs_moods_s": "Nasıl hissettiğini ve seçtiğin favori oyuncuları temizler.",
      "rs_lists": "Oluşturduğun listeler",
      "rs_lists_s": "Listelerini ve içindekilerin hepsini siler.",
      "rs_saved": "Kaydedilen listeler",
      "rs_saved_s": "Başkalarının listelerini takip etmeyi bırakırsın.",
      "rs_review": "Sıfırlamayı gözden geçir",
      "rs_confirm_t": "Seçilenler temizlensin mi?",
      "rs_confirm_b": "Bu geri alınamaz.",
      "rs_confirm_ok": "Temizle",
      "rs_cancel": "Vazgeç",
      "rs_backup": "Önce yedekle",
      "rs_done": "Tamam. Seçtiklerin temizlendi.",
      "rs_fail": "Sıfırlanamadı. Tekrar dene."
    },
    "ru": {
      "rs_i1": "Профиль, подписчики, комментарии и настройки останутся.",
      "rs_i2": "Выбери, что очистить.",
      "rs_tracked": "Отслеживаемые сериалы и фильмы",
      "rs_tracked_s": "Очистит твою библиотеку и статус каждого тайтла. Их оценки и настроения тоже исчезнут.",
      "rs_history": "История просмотров",
      "rs_history_s": "Очистит просмотренные серии и даты просмотра. Тайтлы с отметкой «просмотрено» вернутся в список «Хочу посмотреть».",
      "rs_ratings": "Оценки",
      "rs_ratings_s": "Очистит оценки фильмов, сериалов и серий.",
      "rs_moods": "Настроения и любимые актёры",
      "rs_moods_s": "Очистит твои настроения и выбранных любимых актёров.",
      "rs_lists": "Созданные тобой списки",
      "rs_lists_s": "Удалит твои списки и всё, что в них.",
      "rs_saved": "Сохранённые списки",
      "rs_saved_s": "Ты перестанешь следить за чужими списками.",
      "rs_review": "Проверить сброс",
      "rs_confirm_t": "Очистить выбранное?",
      "rs_confirm_b": "Это нельзя отменить.",
      "rs_confirm_ok": "Очистить",
      "rs_cancel": "Отмена",
      "rs_backup": "Сначала сделать копию",
      "rs_done": "Готово. Выбранное очищено.",
      "rs_fail": "Не удалось сбросить. Попробуй ещё раз."
    },
    "es": {
      "rs_i1": "Tu perfil, seguidores, comentarios y ajustes se quedan.",
      "rs_i2": "Elige qué borrar.",
      "rs_tracked": "Series y películas en seguimiento",
      "rs_tracked_s": "Borra tu biblioteca y el estado de cada título. Sus valoraciones y estados de ánimo se van con ellos.",
      "rs_history": "Historial de visionado",
      "rs_history_s": "Borra los episodios vistos y las fechas. Los títulos marcados como vistos vuelven a tu lista pendiente.",
      "rs_ratings": "Valoraciones",
      "rs_ratings_s": "Borra tus valoraciones de películas, series y episodios.",
      "rs_moods": "Estados de ánimo y actores favoritos",
      "rs_moods_s": "Borra cómo te sentiste y los actores favoritos que elegiste.",
      "rs_lists": "Listas que creaste",
      "rs_lists_s": "Elimina tus listas y todo lo que contienen.",
      "rs_saved": "Listas guardadas",
      "rs_saved_s": "Dejas de seguir las listas de otras personas.",
      "rs_review": "Revisar el restablecimiento",
      "rs_confirm_t": "¿Borrar lo seleccionado?",
      "rs_confirm_b": "No se puede deshacer.",
      "rs_confirm_ok": "Borrar",
      "rs_cancel": "Cancelar",
      "rs_backup": "Haz una copia antes",
      "rs_done": "Listo. Se borró tu selección.",
      "rs_fail": "No se pudo restablecer. Inténtalo de nuevo."
    },
    "fr": {
      "rs_i1": "Ton profil, tes abonnés, tes commentaires et tes réglages restent.",
      "rs_i2": "Choisis ce qu’il faut effacer.",
      "rs_tracked": "Séries et films suivis",
      "rs_tracked_s": "Efface ta bibliothèque et le statut de chaque titre. Leurs notes et humeurs partent avec.",
      "rs_history": "Historique de visionnage",
      "rs_history_s": "Efface les épisodes vus et les dates. Les titres marqués comme vus retournent dans ta liste à voir.",
      "rs_ratings": "Notes",
      "rs_ratings_s": "Efface tes notes de films, de séries et d’épisodes.",
      "rs_moods": "Humeurs et acteurs préférés",
      "rs_moods_s": "Efface ce que tu as ressenti et les acteurs préférés que tu as choisis.",
      "rs_lists": "Listes que tu as créées",
      "rs_lists_s": "Supprime tes listes et tout leur contenu.",
      "rs_saved": "Listes enregistrées",
      "rs_saved_s": "Tu arrêtes de suivre les listes des autres.",
      "rs_review": "Vérifier la réinitialisation",
      "rs_confirm_t": "Effacer la sélection ?",
      "rs_confirm_b": "Cette action est irréversible.",
      "rs_confirm_ok": "Effacer",
      "rs_cancel": "Annuler",
      "rs_backup": "Sauvegarder d’abord",
      "rs_done": "C’est fait. Ta sélection a été effacée.",
      "rs_fail": "Réinitialisation impossible. Réessaie."
    },
    "de": {
      "rs_i1": "Dein Profil, deine Follower, Kommentare und Einstellungen bleiben.",
      "rs_i2": "Wähle, was gelöscht werden soll.",
      "rs_tracked": "Verfolgte Serien und Filme",
      "rs_tracked_s": "Löscht deine Bibliothek und den Status jedes Titels. Ihre Bewertungen und Stimmungen gehen mit.",
      "rs_history": "Seh-Verlauf",
      "rs_history_s": "Löscht gesehene Episoden und Sehdaten. Als gesehen markierte Titel kommen zurück auf deine Merkliste.",
      "rs_ratings": "Bewertungen",
      "rs_ratings_s": "Löscht deine Bewertungen für Filme, Serien und Episoden.",
      "rs_moods": "Stimmungen und Lieblingsschauspieler",
      "rs_moods_s": "Löscht, wie du dich gefühlt hast, und die Lieblingsschauspieler, die du gewählt hast.",
      "rs_lists": "Von dir erstellte Listen",
      "rs_lists_s": "Löscht deine Listen und alles darin.",
      "rs_saved": "Gespeicherte Listen",
      "rs_saved_s": "Du folgst den Listen anderer nicht mehr.",
      "rs_review": "Zurücksetzen prüfen",
      "rs_confirm_t": "Ausgewähltes löschen?",
      "rs_confirm_b": "Das lässt sich nicht rückgängig machen.",
      "rs_confirm_ok": "Löschen",
      "rs_cancel": "Abbrechen",
      "rs_backup": "Erst sichern",
      "rs_done": "Fertig. Deine Auswahl wurde gelöscht.",
      "rs_fail": "Zurücksetzen fehlgeschlagen. Versuch es nochmal."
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

      // "Back up first" opens the Export page (settings-data.js)
      if (FX.settingsItems && FX.settingsItems["export"]) {
        sh.appendChild(FX.button("rs-link", st("rs_backup"), function () { FX.closeSheet(); FX.settingsItems["export"].open(FX.me ? FX.me() : null); }));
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
