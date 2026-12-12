// Settings main menu, new look: grouped cards (You / App / Your data / Follow Flicksy / Flicksy).
// It replaces FX.openSettings from app.js. A row shows up only when its page exists, so new pages
// can be added one by one: a file just registers FX.settingsItems.<id> = { label(), value?(), open(me) }.
// Ids that are expected: account, privacy, notifs, theme, reset, import, export, backup, family, support.
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !window.I18N || !FX.openLanguage || !FX.openAbout) return;
  var el = FX.el;

  var STR = {
    en: { s_you: "You", s_app: "App", s_data: "Your data", s_follow: "Follow Flicksy", s_flicksy: "Flicksy" },
    fa: { s_you: "تو", s_app: "برنامه", s_data: "داده‌هات", s_follow: "Flicksy رو دنبال کن", s_flicksy: "Flicksy" },
    ar: { s_you: "أنت", s_app: "التطبيق", s_data: "بياناتك", s_follow: "تابع Flicksy", s_flicksy: "Flicksy" },
    tr: { s_you: "Sen", s_app: "Uygulama", s_data: "Verilerin", s_follow: "Flicksy'yi takip et", s_flicksy: "Flicksy" },
    ru: { s_you: "Ты", s_app: "Приложение", s_data: "Твои данные", s_follow: "Следи за Flicksy", s_flicksy: "Flicksy" },
    es: { s_you: "Tú", s_app: "App", s_data: "Tus datos", s_follow: "Sigue a Flicksy", s_flicksy: "Flicksy" },
    fr: { s_you: "Toi", s_app: "App", s_data: "Tes données", s_follow: "Suis Flicksy", s_flicksy: "Flicksy" },
    de: { s_you: "Du", s_app: "App", s_data: "Deine Daten", s_follow: "Folge Flicksy", s_flicksy: "Flicksy" }
  };

  function st(key) {
    var table = STR[I18N.lang] || STR.en;
    var text = table[key];
    if (text === undefined) text = STR.en[key];
    return text === undefined ? key : text;
  }

  var CHEV = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  var OUT = '<svg viewBox="0 0 24 24"><path d="M7 17L17 7"/><path d="M9 7h8v8"/></svg>';

  var ICON = {
    account: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-3.6 3.9-5.5 7.5-5.5s6.7 1.9 7.5 5.5"/></svg>',
    privacy: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    notifs: '<svg viewBox="0 0 24 24"><path d="M6 9.5a6 6 0 1 1 12 0c0 4.5 1.8 5.5 1.8 5.5H4.2S6 14 6 9.5"/><path d="M10 19a2.2 2.2 0 0 0 4 0"/></svg>',
    language: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.5 3.6 5.6 3.6 9S14.4 18.5 12 21c-2.4-2.5-3.6-5.6-3.6-9S9.6 5.5 12 3z"/></svg>',
    theme: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18" fill="none"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/></svg>',
    reset: '<svg viewBox="0 0 24 24"><path d="M4.5 9a8 8 0 1 1-.6 6"/><path d="M4 4v5h5"/></svg>',
    import: '<svg viewBox="0 0 24 24"><path d="M12 4v10"/><path d="M6.5 9.5L12 15l5.5-5.5"/><path d="M4 20h16"/></svg>',
    export: '<svg viewBox="0 0 24 24"><path d="M12 14V4"/><path d="M6.5 9.5L12 4l5.5 5.5"/><path d="M4 20h16"/></svg>',
    telegram: '<svg viewBox="0 0 24 24"><path d="M21 3L10.2 13.8"/><path d="M21 3l-6.8 18-3.9-7.2L3 9.9 21 3z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M4 4l16 16"/><path d="M20 4L4 20"/></svg>',
    about: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.6" r=".7" fill="currentColor"/></svg>',
    family: '<svg viewBox="0 0 24 24"><path d="M12 3.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.7l5.8-.8L12 3.6z"/></svg>',
    support: '<svg viewBox="0 0 24 24"><path d="M12 20.5S4 15.3 4 9.6A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.6c0 5.7-8 10.9-8 10.9z"/></svg>'
  };

  function openLink(url, telegramLink) {
    var tg = window.Telegram && Telegram.WebApp;
    try {
      if (telegramLink && tg && tg.openTelegramLink) { tg.openTelegramLink(url); return; }
      if (tg && tg.openLink) { tg.openLink(url); return; }
    } catch (e) {}
    window.open(url, "_blank");
  }

  // Pages that other files register in FX.settingsItems.
  function reg(id, color) {
    return function () {
      var it = FX.settingsItems[id];
      if (!it) return null;
      return {
        id: id, color: color, icon: ICON[id] || ICON["import"],
        label: it.label(), value: it.value ? it.value() : "",
        open: function () { it.open(FX.me ? FX.me() : null); }
      };
    };
  }

  function link(id, color, name, url, telegramLink) {
    return function () {
      return {
        id: id, color: color, icon: ICON[id], label: name, value: "@flicksyapp", ltr: true, external: true,
        open: function () { openLink(url, telegramLink); }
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
        return { id: "language", color: "#8b7cff", icon: ICON.language, label: I18N.t("language"), value: FX.languageName(), open: FX.openLanguage };
      },
      reg("theme", "#4cc3ff")
    ] },
    { key: "s_data", items: [
      reg("reset", "#ff5a5a"),
      reg("import", "#3ecf8e"),
      reg("export", "#ffb84d"),
      // until Import and Export have their own pages, the old Backup page stays reachable
      function () {
        if (FX.settingsItems["import"] || FX.settingsItems["export"]) return null;
        return reg("backup", "#3ecf8e")();
      }
    ] },
    { key: "s_follow", items: [
      link("telegram", "#2aabee", "Telegram", "https://t.me/flicksyapp", true),
      link("instagram", "#e1306c", "Instagram", "https://instagram.com/flicksyapp", false),
      link("x", "#a8a8c0", "X", "https://x.com/flicksyapp", false)
    ] },
    { key: "s_flicksy", items: [
      function () {
        return { id: "about", color: "#9aa3b2", icon: ICON.about, label: I18N.t("about"), value: "", open: FX.openAbout };
      },
      reg("family", "#ffd166"),
      reg("support", "#ff6b7a")
    ] }
  ];

  function rowNode(d) {
    var row = FX.button("row", null, function () { FX.haptic(); d.open(); });
    var chip = el("span", "chip");
    chip.style.setProperty("--c", d.color);
    chip.innerHTML = d.icon;
    row.appendChild(chip);
    var tx = el("span", "tx");
    tx.appendChild(el("span", "tt", d.label));
    row.appendChild(tx);
    if (d.value) {
      var val = el("span", "val", d.value);
      if (d.ltr) val.setAttribute("dir", "ltr");
      row.appendChild(val);
    }
    var chev = el("span", d.external ? "chev" : "chev go");
    chev.innerHTML = d.external ? OUT : CHEV;
    row.appendChild(chev);
    return row;
  }

  function openSettingsMenu() {
    FX.openPage(I18N.t("settings"), function (body) {
      var root = body.closest ? body.closest(".fxpage") : null;
      if (root) root.classList.add("fxset");
      var menu = el("div", "set-menu");
      GROUPS.forEach(function (g) {
        var rows = [];
        g.items.forEach(function (make) {
          var d = make();
          if (d) rows.push(d);
        });
        if (!rows.length) return;
        menu.appendChild(el("p", "sec-label", st(g.key)));
        var group = el("div", "group");
        rows.forEach(function (d) { group.appendChild(rowNode(d)); });
        menu.appendChild(group);
      });
      body.appendChild(menu);
    });
  }

  FX.openSettings = openSettingsMenu;
})();
