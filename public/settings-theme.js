// Settings > Theme: background (dark / black) and the supporters' colour.
// Needs settings.js (FX.set). Nothing is changed while the default (violet, dark) is chosen.
(function () {
  var FX = window.FX;
  if (!FX || !FX.set || !window.I18N) return;
  var S = FX.set;
  var el = FX.el;

  // Deep enough for white text on top.
  var COLORS = [["violet", "#8b5cf6"], ["ocean", "#3b82f6"], ["teal", "#0d9488"], ["forest", "#16a34a"],
    ["gold", "#b7791f"], ["orange", "#ea6a0c"], ["ember", "#e5483a"], ["rose", "#db3f8e"]];

  var KEYS = ["th_bg", "th_dark", "th_black", "th_color", "th_note", "th_locked", "th_glow"];
  var TEXT = {
    en: ["Background", "Default", "Black", "Your colour", "Colours are for supporters. Violet is free.", "Support Flicksy to unlock this colour.", "Glow"],
    fa: ["پس‌زمینه", "پیش‌فرض", "مشکی", "رنگ تو", "رنگ‌ها مخصوص حامی‌هاست. بنفش برای همه آزاد است.", "برای باز شدن این رنگ، از Flicksy حمایت کن.", "هاله‌ی رنگی"],
    ar: ["الخلفية", "الافتراضي", "أسود", "لونك", "الألوان للداعمين. البنفسجي متاح للجميع.", "ادعم Flicksy لفتح هذا اللون.", "التوهّج"],
    tr: ["Arka plan", "Varsayılan", "Siyah", "Rengin", "Renkler destekçilere özel. Mor herkese açık.", "Bu rengi açmak için Flicksy’yi destekle.", "Işıltı"],
    ru: ["Фон", "Стандарт", "Чёрный", "Твой цвет", "Цвета для поддержавших. Фиолетовый доступен всем.", "Поддержи Flicksy, чтобы открыть этот цвет.", "Свечение"],
    es: ["Fondo", "Original", "Negro", "Tu color", "Los colores son para quienes apoyan. El violeta es gratis.", "Apoya a Flicksy para desbloquear este color.", "Resplandor"],
    fr: ["Fond", "Par défaut", "Noir", "Ta couleur", "Les couleurs sont pour les soutiens. Le violet est gratuit.", "Soutiens Flicksy pour débloquer cette couleur.", "Halo"],
    de: ["Hintergrund", "Standard", "Schwarz", "Deine Farbe", "Farben sind für Unterstützer. Violett ist frei.", "Unterstütze Flicksy, um diese Farbe freizuschalten.", "Leuchten"]
  };
  var strings = {};
  Object.keys(TEXT).forEach(function (lang) {
    strings[lang] = {};
    KEYS.forEach(function (k, i) { strings[lang][k] = TEXT[lang][i]; });
  });
  S.addStrings(strings);
  var st = S.st;

  function load(key, def) { try { return localStorage.getItem(key) || def; } catch (e) { return def; } }
  function save(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

  var color = load("fx_theme_color", "violet");
  var black = load("fx_theme_black", "") === "1";
  var supporter = load("fx_theme_sup", "") === "1";
  if (!supporter) color = "violet";
  var glow = load("fx_theme_glow", "") !== "0";

  function hex(name) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i][0] === name) return COLORS[i][1];
    return COLORS[0][1];
  }

  // ---------- repainting ----------
  // The stylesheets name the violets and dark blues directly, so their rules are rewritten.
  var ACCENTS = {
    "139,92,246": "var(--accent)", "#8b5cf6": "var(--accent)",
    "168,85,247": "color-mix(in srgb, var(--accent) 82%, #fff)", "#a855f7": "color-mix(in srgb, var(--accent) 82%, #fff)",
    "29,78,216": "color-mix(in srgb, var(--accent) 65%, #000)", "#1d4ed8": "color-mix(in srgb, var(--accent) 65%, #000)",
    "99,102,241": "color-mix(in srgb, var(--accent) 80%, #000)", "#6366f1": "color-mix(in srgb, var(--accent) 80%, #000)"
  };
  var COLOR_RE = /rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)|#[0-9a-f]{6}\b/gi;
  var originals = new Map();

  function parts(key) {
    var c = key.charAt(0) === "#"
      ? [1, 3, 5].map(function (i) { return parseInt(key.substr(i, 2), 16); })
      : key.split(",").map(Number);
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, light = (max + min) / 2;
    var hue = !d ? 0 : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return { hue: hue, light: light, sat: d ? d / (1 - Math.abs(2 * light - 1)) : 0 };
  }

  // Every other shade of violet (glows, lavender text), found by its hue.
  function shade(c) {
    if (c.light < 0.35 || c.sat < 0.5 || c.hue < 246 || c.hue > 285) return null;
    if (c.light > 0.68) return "color-mix(in srgb, var(--accent) " + Math.max(20, Math.round((1 - c.light) * 260)) + "%, #fff)";
    return c.light < 0.5 ? "color-mix(in srgb, var(--accent) 75%, #000)" : "var(--accent)";
  }

  // The dark navy of pages, menus and bars: neutral on black, lightly tinted by a chosen colour.
  function surface(c) {
    if (c.light > 0.3 || c.sat < 0.2 || c.hue < 220 || c.hue > 265) return null;
    if (!black && color === "violet") return null;
    var v = Math.round(c.light * 255 * (black ? 0.7 : 0.85));
    if (black) return c.light < 0.1 ? "rgb(0, 0, 0)" : "rgb(" + v + ", " + v + ", " + (v + 2) + ")";
    if (c.light < 0.1) return "color-mix(in srgb, var(--accent) 4%, #09090c)";
    return "color-mix(in srgb, var(--accent) 12%, rgb(" + v + ", " + v + ", " + v + "))";
  }

  function repaint(css) {
    var keep = [];
    // never rewrite the definition of --accent itself (it would point at itself)
    css = css.replace(/--accent:[^;]+;?/g, function (m) { keep.push(m); return "\u0001"; });
    css = css.replace(COLOR_RE, function (m, r, g, b, a) {
      var key = r === undefined ? m.toLowerCase() : r + "," + g + "," + b;
      var c = parts(key);
      var to = (color !== "violet" && (ACCENTS[key] || shade(c))) || surface(c);
      if (to) return a === undefined ? to : "color-mix(in srgb, " + to + " " + Math.round(a * 100) + "%, transparent)";
      return m;
    });
    return css.replace(/\u0001/g, function () { return keep.shift(); });
  }

  function walk(rules) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.style) {
        var was = originals.has(r) ? originals.get(r) : r.style.cssText;
        var now = repaint(was);
        if (now !== was) { originals.set(r, was); r.style.cssText = now; }
        else if (originals.has(r)) { r.style.cssText = was; originals.delete(r); }
      }
      if (r.cssRules && r.cssRules.length) walk(r.cssRules);
    }
  }

  function apply() {
    var root = document.documentElement.style;
    if (color === "violet") root.removeProperty("--accent");
    else root.setProperty("--accent", hex(color));
    document.documentElement.classList.toggle("th-noglow", !glow);
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      try { walk(sheet.cssRules); } catch (e) {} // sheets from another site cannot be read
    });
    try {
      var tg = window.Telegram && Telegram.WebApp;
      var bg = black ? "#000000" : "#07071a";
      if (tg) { tg.setHeaderColor(bg); tg.setBackgroundColor(bg); }
    } catch (e) {}
  }

  // ---------- the page ----------
  var style = document.createElement("style");
  style.textContent =
    ".fxset .th-glow{margin-top:16px}" +
    "html.th-noglow .glow{display:none}" +
    ".fxset .th-colors{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));justify-items:center;padding:14px 8px}" +
    ".fxset .th-dot{position:relative;width:30px;max-width:100%;aspect-ratio:1;padding:0;border-radius:50%;border:3px solid var(--card)}" +
    ".fxset .th-dot.active{box-shadow:0 0 0 2px var(--c)}" +
    ".fxset .th-dot.locked::after{content:'';position:absolute;right:-5px;bottom:-5px;width:15px;height:15px;border-radius:50%;" +
    "background:#f3f3fa url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23222' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='5' y='11' width='14' height='10' rx='3'/%3E%3Cpath d='M8 11V8a4 4 0 0 1 8 0v3'/%3E%3C/svg%3E\") center/10px no-repeat}" +
    ".fxset .th-seg{flex:0 0 auto;background:var(--set-bg)}.fxset .th-seg button{min-width:64px}";
  document.head.appendChild(style);

  function openTheme() {
    S.page(st("m_theme"), function (body) {
      var seg = el("div", "e-seg th-seg");
      [false, true].forEach(function (value) {
        var b = FX.button(black === value ? "active" : "", st(value ? "th_black" : "th_dark"), function () {
          black = value;
          save("fx_theme_black", value ? "1" : "");
          Array.prototype.forEach.call(seg.children, function (x) { x.classList.toggle("active", x === b); });
          FX.haptic();
          apply();
        });
        seg.appendChild(b);
      });
      var bgBox = S.group();
      bgBox.appendChild(S.row({ label: st("th_bg"), control: seg }));
      body.appendChild(bgBox);

      body.appendChild(S.label(st("th_color")));
      var box = S.group("th-colors");
      var dots = COLORS.map(function (c, i) {
        var d = FX.button("th-dot", null, function () {
          FX.haptic();
          if (i && !supporter) { FX.toast(st("th_locked")); return; }
          color = c[0];
          save("fx_theme_color", color);
          mark();
          apply();
        });
        d.style.background = c[1];
        d.style.setProperty("--c", c[1]);
        d.setAttribute("aria-label", c[0]);
        box.appendChild(d);
        return d;
      });
      function mark() {
        dots.forEach(function (d, i) {
          d.classList.toggle("active", COLORS[i][0] === color);
          d.classList.toggle("locked", i > 0 && !supporter);
        });
      }
      mark();
      body.appendChild(box);
      body.appendChild(S.note(st("th_note")));

      var glowBox = S.group("th-glow");
      glowBox.appendChild(S.row({ label: st("th_glow"), control: S.sw(glow, function (next) {
        glow = next;
        save("fx_theme_glow", next ? "" : "0");
        apply();
      }, st("th_glow")) }));
      body.appendChild(glowBox);

      // The maker and the supporters are on the family list, marked "self" for the viewer.
      FX.api("/api/family").then(function (res) {
        if (res.status !== 200) return;
        var people = [res.data.maker].concat(res.data.supporters);
        supporter = people.some(function (p) { return p && p.relation === "self"; });
        save("fx_theme_sup", supporter ? "1" : "");
        mark();
      }).catch(function () {});
    });
  }

  FX.settingsItems.theme = { open: openTheme };

  apply();
  window.addEventListener("load", apply);
  // other files add their styles later
  if (window.MutationObserver) new MutationObserver(apply).observe(document.head, { childList: true });
})();
