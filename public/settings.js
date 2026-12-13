// Settings, new look. This file holds the shared helpers (FX.set) and the main menu.
// The main menu lists EVERY row of the design. A row whose feature is not active yet shows a "Soon" tag
// and tapping it only shows a short toast. When a page gets built, its file registers
// FX.settingsItems.<id> = { label(), value?(), open(me), soon? } and the row becomes live.
// Ids: account, privacy, notifs, theme, reset, import, export, family, support.
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !window.I18N || !FX.openLanguage || !FX.openAbout) return;
  var el = FX.el;

  var STR = {
    en: {
      s_you: "You", s_app: "App", s_data: "Your data", s_follow: "Follow Flicksy", s_flicksy: "Flicksy",
      m_account: "Account", m_theme: "Theme", m_reset: "Reset library", m_import: "Import watchlist", m_export: "Export my data",
      m_family: "Flicksy Family", m_support: "Support Flicksy", soon: "Soon", soon_toast: "Coming soon"
    },
    fa: {
      s_you: "تو", s_app: "برنامه", s_data: "داده‌هات", s_follow: "Flicksy رو دنبال کن", s_flicksy: "Flicksy",
      m_account: "حساب کاربری", m_theme: "تم", m_reset: "ریست لایبرری", m_import: "ایمپورت واچ‌لیست", m_export: "خروجی گرفتن از داده‌هام",
      m_family: "Flicksy Family", m_support: "حمایت از Flicksy", soon: "به‌زودی", soon_toast: "این بخش به‌زودی میاد"
    },
    ar: {
      s_you: "أنت", s_app: "التطبيق", s_data: "بياناتك", s_follow: "تابع Flicksy", s_flicksy: "Flicksy",
      m_account: "الحساب", m_theme: "المظهر", m_reset: "إعادة ضبط المكتبة", m_import: "استيراد قائمة المشاهدة", m_export: "تصدير بياناتي",
      m_family: "Flicksy Family", m_support: "ادعم Flicksy", soon: "قريبًا", soon_toast: "سيتوفر قريبًا"
    },
    tr: {
      s_you: "Sen", s_app: "Uygulama", s_data: "Verilerin", s_follow: "Flicksy'yi takip et", s_flicksy: "Flicksy",
      m_account: "Hesap", m_theme: "Tema", m_reset: "Kitaplığı sıfırla", m_import: "İzleme listesini içe aktar", m_export: "Verilerimi dışa aktar",
      m_family: "Flicksy Family", m_support: "Flicksy'yi destekle", soon: "Yakında", soon_toast: "Çok yakında"
    },
    ru: {
      s_you: "Ты", s_app: "Приложение", s_data: "Твои данные", s_follow: "Следи за Flicksy", s_flicksy: "Flicksy",
      m_account: "Аккаунт", m_theme: "Тема", m_reset: "Сбросить библиотеку", m_import: "Импорт списка", m_export: "Экспорт моих данных",
      m_family: "Flicksy Family", m_support: "Поддержать Flicksy", soon: "Скоро", soon_toast: "Скоро будет доступно"
    },
    es: {
      s_you: "Tú", s_app: "App", s_data: "Tus datos", s_follow: "Sigue a Flicksy", s_flicksy: "Flicksy",
      m_account: "Cuenta", m_theme: "Tema", m_reset: "Restablecer biblioteca", m_import: "Importar lista", m_export: "Exportar mis datos",
      m_family: "Flicksy Family", m_support: "Apoya a Flicksy", soon: "Pronto", soon_toast: "Próximamente"
    },
    fr: {
      s_you: "Toi", s_app: "App", s_data: "Tes données", s_follow: "Suis Flicksy", s_flicksy: "Flicksy",
      m_account: "Compte", m_theme: "Thème", m_reset: "Réinitialiser la bibliothèque", m_import: "Importer la liste", m_export: "Exporter mes données",
      m_family: "Flicksy Family", m_support: "Soutenir Flicksy", soon: "Bientôt", soon_toast: "Bientôt disponible"
    },
    de: {
      s_you: "Du", s_app: "App", s_data: "Deine Daten", s_follow: "Folge Flicksy", s_flicksy: "Flicksy",
      m_account: "Konto", m_theme: "Design", m_reset: "Bibliothek zurücksetzen", m_import: "Liste importieren", m_export: "Meine Daten exportieren",
      m_family: "Flicksy Family", m_support: "Flicksy unterstützen", soon: "Bald", soon_toast: "Kommt bald"
    }
  };

  // Other settings files add their own texts here: FX.set.addStrings({ en: {...}, fa: {...} })
  function addStrings(tables) {
    Object.keys(tables).forEach(function (lang) {
      STR[lang] = STR[lang] || {};
      Object.keys(tables[lang]).forEach(function (k) { STR[lang][k] = tables[lang][k]; });
    });
  }

  function st(key) {
    var table = STR[I18N.lang] || STR.en;
    var text = table[key];
    if (text === undefined) text = STR.en[key];
    return text === undefined ? key : text;
  }

  var CHEV = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  var OUT = '<svg viewBox="0 0 24 24"><path d="M7 17L17 7"/><path d="M9 7h8v8"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  var ICON = {
    account: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/></svg>',
    privacy: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    notifs: '<svg viewBox="0 0 24 24"><path d="M6 9.5a6 6 0 1 1 12 0c0 4.5 1.8 5.5 1.8 5.5H4.2S6 14 6 9.5"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/></svg>',
    language: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.5 3.6 5.6 3.6 9S14.4 18.5 12 21c-2.4-2.5-3.6-5.6-3.6-9S9.6 5.5 12 3z"/></svg>',
    theme: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" fill="none"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M4.5 9a8 8 0 1 1-.6 6"/><path d="M4 4v5h5"/></svg>',
    "import": '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M6.5 9.5L12 15l5.5-5.5"/><path d="M4 20h16"/></svg>',
    "export": '<svg viewBox="0 0 24 24"><path d="M12 14V4"/><path d="M6.5 9.5L12 4l5.5 5.5"/><path d="M4 20h16"/></svg>',
    telegram: '<svg viewBox="0 0 24 24"><path d="M21 3L10.2 13.8"/><path d="M21 3l-6.8 18-3.9-7.2L3 9.9 21 3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M4 4l16 16"/><path d="M20 4L4 20"/></svg>',
    about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/></svg>',
    family: '<svg viewBox="0 0 24 24"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8L12 3.6z"/></svg>',
    support: '<svg viewBox="0 0 24 24"><path d="M12 20.5S4 15.3 4 9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6c0 5.7-8 10.9-8 10.9z"/></svg>'
  };

  function soonToast() { FX.toast(st("soon_toast")); }

  function openLink(url, telegramLink) {
    var tg = window.Telegram && Telegram.WebApp;
    try {
      if (telegramLink && tg && tg.openTelegramLink) { tg.openTelegramLink(url); return; }
      if (tg && tg.openLink) { tg.openLink(url); return; }
    } catch (e) {}
    window.open(url, "_blank");
  }

  // ---------- shared building blocks ----------
  // A settings page: the usual full page with the new look. build(body, close) fills it.
  function page(title, build) {
    return FX.openPage(title, function (body, close) {
      var root = body.closest ? body.closest(".fxpage") : null;
      if (root) root.classList.add("fxset");
      build(body, close);
    });
  }

  function label(text) { return el("p", "sec-label", text); }
  function note(text) { return el("p", "sec-note", text); }
  function group(extra) { return el("div", "group" + (extra ? " " + extra : "")); }

  // On / off switch. handler(next, undo) is called after the flip; call undo() to flip it back.
  function sw(on, handler, ariaLabel) {
    var b = FX.button("switch" + (on ? " on" : ""), null, function () {
      var next = !b.classList.contains("on");
      b.classList.toggle("on", next);
      b.setAttribute("aria-pressed", next ? "true" : "false");
      FX.haptic();
      handler(next, function () {
        b.classList.toggle("on", !next);
        b.setAttribute("aria-pressed", !next ? "true" : "false");
      });
    });
    b.setAttribute("role", "switch");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    if (ariaLabel) b.setAttribute("aria-label", ariaLabel);
    return b;
  }

  // One row. opts: label, value, ltr, color + icon (menu rows only), soon, external, onTap, control (a node on the right).
  function row(opts) {
    var tappable = !!opts.onTap && !opts.control;
    var r = tappable ? FX.button("row", null, function () { FX.haptic(); opts.onTap(); }) : el("div", "row");
    if (opts.icon) {
      var chip = el("span", "sico");
      chip.style.setProperty("--c", opts.color || "#8b5cf6");
      chip.innerHTML = opts.icon;
      r.appendChild(chip);
    }
    var tx = el("span", "tx");
    tx.appendChild(el("span", "tt", opts.label));
    r.appendChild(tx);
    if (opts.soon) r.appendChild(el("span", "soon", st("soon")));
    else if (opts.value) {
      var val = el("span", "val", opts.value);
      if (opts.ltr) val.setAttribute("dir", "ltr");
      r.appendChild(val);
    }
    if (opts.control) r.appendChild(opts.control);
    else if (tappable && !opts.noChev) {
      var chev = el("span", opts.external ? "chev" : "chev go");
      chev.innerHTML = opts.external ? OUT : CHEV;
      r.appendChild(chev);
    }
    return r;
  }

  FX.set = {
    st: st, addStrings: addStrings, page: page, label: label, note: note, group: group,
    sw: sw, row: row, soonToast: soonToast, openLink: openLink, ICON: ICON, CHEV: CHEV, OUT: OUT, CHECK: CHECK
  };

  // ---------- the main menu ----------
  // Pages that other files register in FX.settingsItems. Without one, the row is a "Soon" row.
  function reg(id, color, fallback) {
    return function () {
      var it = FX.settingsItems[id];
      if (!it && fallback) it = fallback();
      var d = { color: color, icon: ICON[id] };
      if (!it) {
        d.label = st("m_" + id);
        d.soon = true;
        d.onTap = soonToast;
        return d;
      }
      d.label = it.label ? it.label() : st("m_" + id);
      d.value = it.value ? it.value() : "";
      d.soon = !!(it.soon || it.preview);
      d.onTap = it.soon ? soonToast : function () { it.open(FX.me ? FX.me() : null); };
      return d;
    };
  }

  // Import and Export open the existing backup page until their own pages are built.
  function viaBackup(id) {
    return function () {
      if (!FX.openBackup) return null;
      return { label: function () { return st("m_" + id); }, open: function () { FX.openBackup(); } };
    };
  }

  function link(id, color, name, url, telegramLink) {
    return function () {
      return {
        color: color, icon: ICON[id], label: name, value: "@flicksyapp", ltr: true, external: true,
        onTap: function () { openLink(url, telegramLink); }
      };
    };
  }

  // Order here = order on the page.
  var GROUPS = [
    { key: "s_you", items: [
      reg("account", "#5b9dff"),
      reg("privacy", "#3ecf8e"),
      reg("notifs", "#ff6b7a")
    ] },
    { key: "s_app", items: [
      function () {
        return { color: "#8b7cff", icon: ICON.language, label: I18N.t("language"), value: FX.languageName(), onTap: function () { (FX.set.languageHub || FX.openLanguage)(); } };
      },
      reg("theme", "#4cc3ff")
    ] },
    { key: "s_data", items: [
      reg("reset", "#ff5a5a"),
      reg("import", "#3ecf8e", viaBackup("import")),
      reg("export", "#ffb84d", viaBackup("export"))
    ] },
    { key: "s_follow", items: [
      link("telegram", "#2aabee", "Telegram", "https://t.me/flicksyapp", true),
      link("instagram", "#e1306c", "Instagram", "https://instagram.com/flicksyapp", false),
      link("x", "#a8a8c0", "X", "https://x.com/flicksyapp", false)
    ] },
    { key: "s_flicksy", items: [
      function () {
        return { color: "#9aa3b2", icon: ICON.about, label: I18N.t("about"), onTap: function () { (FX.set.aboutPage || FX.openAbout)(); } };
      },
      reg("family", "#ffd166"),
      reg("support", "#ff6b7a")
    ] }
  ];

  function openSettingsMenu() {
    page(I18N.t("settings"), function (body) {
      var menu = el("div", "set-menu");
      GROUPS.forEach(function (g) {
        menu.appendChild(label(st(g.key)));
        var box = group();
        g.items.forEach(function (make) {
          var d = make();
          if (d) box.appendChild(row(d));
        });
        menu.appendChild(box);
      });
      body.appendChild(menu);
    });
  }

  FX.openSettings = openSettingsMenu;
})();
