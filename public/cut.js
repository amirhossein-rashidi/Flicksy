// The Director's Cut: a person's year in film as a story of cards (frontend).
//   GET /api/cut?year=2026&tz=210  (src/cut.js) sends only facts; the words and the pictures are made here.
//   FX.cut.open(year)  opens the story. The Home banner (Dec 15 - Jan 5) and Profile > "The Director's Cut" call it.
// Every card is drawn on a canvas in a 540 x 960 design space, at 2x = 1080 x 1920, so what you see is what you share.
// Icons are drawn as lines (no emoji: they look different on every phone). English only this year.
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !FX.api || !FX.el || !FX.share) return;
  var el = FX.el;

  // ---------- settings ----------
  var BANNER_FROM = 1215;   // month*100+day: first day the Home banner shows
  var BANNER_TO = 105;      // last day (it then shows the year that just ended)
  var CARD_MS = 6500;       // how long a card stays before the next one
  var HOLD_MS = 220;        // press longer than this = pause, not a tap
  var LINK = "https://t.me/flicksyrobot";

  var W = 540, H = 960, S = 2;
  var X0 = 44, CW = 452, X1 = 496, BOTTOM = 902;
  var C = { navy: "#090B18", text: "#F5F4FA", text2: "#D6D8E4", muted: "#9295A8", violet: "#7955F5", lv: "#A78BFA", gold: "#E8C766" };
  var STACK = "Manrope, Vazirmatn, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
  var ASC = 1.066, BOXH = 1.352;

  var HAS_LS = false;
  try { HAS_LS = "letterSpacing" in document.createElement("canvas").getContext("2d"); } catch (e) {}

  // ---------- line icons for the nine cinema types (24 x 24) ----------
  var TYPE_ICON = {
    night_owl_cowboy: "M5 9c0-3.5 2-6 4.5-6 1 0 1.8.4 2.5 1.2C12.700 3.400 13.500 3 14.500 3 17 3 19 5.500 19 9v5a7 7 0 0 1-14 0zM9.500 10.500m-1.700 0a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0M14.500 10.500m-1.700 0a1.700 1.700 0 1 0 3.400 0a1.700 1.700 0 1 0-3.400 0M12 13l-1 2h2z",
    thriller_seeker: "M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L21 21",
    explorer: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM15.500 8.500l-2 5-5 2 2-5z",
    marathoner: "M4 6l8 6-8 6zM12 6l8 6-8 6z",
    classics_lover: "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4",
    romantic: "M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z",
    night_owl: "M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z",
    early_matinee: "M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h1.500a2.500 2.500 0 0 1 0 5H16M8 3v2M12 3v2",
    devotee: "M4 9h16v11H4zM4 9l2-5h3L7 9M10 9l2-5h3l-2 5M16 9l2-5h2v5"
  };
  var ICON_FILM = "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4";
  var ICON_STAR = "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z";
  var SVG_NS = "http://www.w3.org/2000/svg";
  function svg(d, extra) {
    var s = document.createElementNS(SVG_NS, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("aria-hidden", "true");
    (Array.isArray(d) ? d : [d]).forEach(function (x) {
      var p = document.createElementNS(SVG_NS, "path");
      p.setAttribute("d", x);
      s.appendChild(p);
    });
    return s;
  }

  // ---------- small helpers ----------
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }
  var MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function dateLabel(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
    return m ? MON[parseInt(m[2], 10) - 1] + " " + parseInt(m[3], 10) : "";
  }
  function yy(year) { return "\u2019" + String(year).slice(2); }
  function hash(s) { var h = 0; s = String(s || ""); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

  function bannerYear() {
    var n = new Date(), md = (n.getMonth() + 1) * 100 + n.getDate();
    if (md >= BANNER_FROM) return n.getFullYear();
    if (md <= BANNER_TO) return n.getFullYear() - 1;
    return null;
  }
  function defaultYear() { return bannerYear() || new Date().getFullYear(); }

  // ---------- pictures ----------
  function viaOurServer(url) {
    var m = /^https:\/\/image\.tmdb\.org\/t\/p\/(w\d{3})\/([A-Za-z0-9_-]+\.jpg)$/.exec(String(url));
    return m ? "/tmdb-img/" + m[1] + "/" + m[2] : url;
  }
  var imgCache = {};
  function loadImg(url) {
    if (!url) return Promise.resolve(null);
    if (!imgCache[url]) {
      imgCache[url] = new Promise(function (resolve) {
        var done = false, img = new Image();
        function fin(v) { if (!done) { done = true; resolve(v); } }
        img.crossOrigin = "anonymous";
        img.onload = function () { fin(img); };
        img.onerror = function () { fin(null); };
        setTimeout(function () { fin(null); }, 8000);
        img.src = viaOurServer(url);
      });
    }
    return imgCache[url];
  }
  function got(url) { return imgCache[url] && imgCache[url].__v ? imgCache[url].__v : null; }
  function preload(urls) {
    return Promise.all(urls.filter(Boolean).map(function (u) {
      return loadImg(u).then(function (v) { imgCache[u].__v = v; return v; });
    }));
  }

  var fontsP = null;
  function fontsReady() {
    if (!fontsP) {
      var loads = ["400", "600", "700", "800"].map(function (w) {
        try { return document.fonts.load(w + " 16px Manrope", "Aa0"); } catch (e) { return null; }
      });
      fontsP = Promise.race([Promise.all(loads), new Promise(function (r) { setTimeout(r, 3500); })]);
    }
    return fontsP;
  }

  // ---------- canvas drawing helpers ----------
  function rrPath(g, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }
  function setFont(g, wt, size) { g.font = wt + " " + size + "px " + STACK; }
  function measure(g, str, wt, size, ls) {
    setFont(g, wt, size);
    if (HAS_LS) { g.letterSpacing = (ls || 0) + "px"; var m = g.measureText(str).width; g.letterSpacing = "0px"; return m; }
    return g.measureText(str).width + (ls || 0) * str.length;
  }
  function drawText(g, str, x, y, wt, size, color, ls) {
    setFont(g, wt, size);
    g.fillStyle = color; g.textBaseline = "alphabetic"; g.textAlign = "left"; g.direction = "ltr";
    if (!ls) { g.fillText(str, x, y); return; }
    if (HAS_LS) { g.letterSpacing = ls + "px"; g.fillText(str, x, y); g.letterSpacing = "0px"; return; }
    var cx = x;
    Array.from(str).forEach(function (ch) { g.fillText(ch, cx, y); cx += g.measureText(ch).width + ls; });
  }
  function baselineOf(top, lh, size) { return top + (lh - BOXH * size) / 2 + ASC * size; }

  // Text made of runs ({ t, c, w } or { br: true }), wrapped into lines. Returns { lines, h, size, lh, ls }.
  function flow(g, runs, o) {
    var size = o.size, wt = o.weight || 400, ls = o.ls || 0, maxW = o.w || CW, lh = o.lh || Math.round(size * 1.4);
    var toks = [], pend = false;
    runs.forEach(function (r) {
      if (r.br) { toks.push({ br: true }); pend = false; return; }
      String(o.upper ? String(r.t).toUpperCase() : r.t).split(/( )/).forEach(function (p) {
        if (p === "") return;
        if (p === " ") { pend = true; return; }
        toks.push({ t: p, c: r.c || o.color || C.text, w: r.w || wt, sp: pend });
        pend = false;
      });
    });
    var sw = measure(g, " ", wt, size, ls);
    var lines = [], cur = [], curW = 0;
    function endLine() { lines.push({ toks: cur, w: curW }); cur = []; curW = 0; }
    toks.forEach(function (k) {
      if (k.br) { endLine(); return; }
      k.tw = measure(g, k.t, k.w, size, ls);
      var gap = cur.length && k.sp ? sw : 0;
      if (cur.length && curW + gap + k.tw > maxW) { endLine(); gap = 0; }
      k.x = curW + gap;
      cur.push(k);
      curW += gap + k.tw;
    });
    if (cur.length) endLine();
    if (o.maxLines && lines.length > o.maxLines) {
      lines = lines.slice(0, o.maxLines);
      var last = lines[lines.length - 1], lt = last.toks[last.toks.length - 1];
      var str = lt.t;
      while (str.length > 1 && lt.x + measure(g, str + "\u2026", lt.w, size, ls) > maxW) str = str.slice(0, -1);
      lt.t = str + "\u2026"; lt.tw = measure(g, lt.t, lt.w, size, ls);
      last.w = lt.x + lt.tw;
    }
    return { lines: lines, h: lines.length * lh, size: size, lh: lh, ls: ls, w: maxW };
  }
  function paint(g, L, x, y, align) {
    L.lines.forEach(function (ln, i) {
      var bx = x;
      if (align === "center") bx = x + (L.w - ln.w) / 2;
      else if (align === "right") bx = x + L.w - ln.w;
      var by = baselineOf(y + i * L.lh, L.lh, L.size);
      ln.toks.forEach(function (k) { drawText(g, k.t, bx + k.x, by, k.w, L.size, k.c, L.ls); });
    });
  }
  // one line that must fit maxW: the letters shrink (down to minK of the size)
  function fit1(g, str, wt, size, maxW, minK, ls) {
    var w = measure(g, str, wt, size, ls);
    if (w <= maxW) return size;
    return Math.max(size * (minK || 0.5), (size * maxW) / w);
  }
  function ellipsize(g, str, wt, size, maxW) {
    if (measure(g, str, wt, size, 0) <= maxW) return str;
    var s = str;
    while (s.length > 1 && measure(g, s + "\u2026", wt, size, 0) > maxW) s = s.slice(0, -1);
    return s.replace(/\s+$/, "") + "\u2026";
  }

  // ---------- layout: items stacked up from a bottom line ----------
  function stack(items, bottom) {
    var total = 0;
    items.forEach(function (it, i) { total += it.h + (i < items.length - 1 ? it.gap || 0 : 0); });
    var y = bottom - total;
    items.forEach(function (it) { it.paint(y); y += it.h + (it.gap || 0); });
    return bottom - total;
  }
  function stackTop(items, top) {
    var y = top;
    items.forEach(function (it) { it.paint(y); y += it.h + (it.gap || 0); });
    return y;
  }
  function kickerItem(g, str, gap, align) {
    var L = flow(g, [{ t: str }], { size: 14, lh: 18, weight: 600, ls: 4, color: C.lv, upper: true, w: CW });
    return { h: L.h, gap: gap === undefined ? 16 : gap, paint: function (y) { paint(g, L, X0, y, align); } };
  }
  function headItem(g, runs, size, gap, lh, upper) {
    var L = flow(g, runs, { size: size, lh: lh || Math.round(size * 1.04), weight: 800, ls: -size * 0.03, color: C.text, upper: upper, w: CW });
    return { h: L.h, gap: gap === undefined ? 18 : gap, paint: function (y) { paint(g, L, X0, y); } };
  }
  function paraItem(g, runs, gap, size) {
    var L = flow(g, runs, { size: size || 19, lh: Math.round((size || 19) * 1.5), weight: 400, color: C.text2, w: CW });
    return { h: L.h, gap: gap || 0, paint: function (y) { paint(g, L, X0, y); } };
  }
  function strong(t) { return { t: t, w: 700, c: C.text }; }
  function hl(t) { return { t: t, c: C.lv }; }

  // the question at the bottom of a card; returns the lowest y that the content above may reach
  function question(g, runs) {
    var L = flow(g, runs, { size: 17, lh: 24, weight: 600, color: C.text, w: CW });
    var top = BOTTOM - L.h, rule = top - 20;
    g.fillStyle = "rgba(245,244,250,.22)"; g.fillRect(X0, rule - 1, CW, 1);
    paint(g, L, X0, top);
    return rule - 28;
  }

  // ---------- pictures on the card ----------
  function coverDraw(g, img, x, y, w, h, k) {
    var ir = img.naturalWidth / img.naturalHeight, br = w / h, dw = w, dh = h;
    if (ir > br) dw = h * ir; else dh = w / ir;
    dw *= k || 1; dh *= k || 1;
    g.drawImage(img, x - (dw - w) / 2, y - (dh - h) / 2, dw, dh);
  }
  var blurCache = {};
  // a soft blur made by shrinking the picture and growing it again (canvas blur is not reliable on every phone)
  function blurred(img, key) {
    if (blurCache[key]) return blurCache[key];
    var cw = 270, ch = 480;
    var a = document.createElement("canvas"); a.width = cw; a.height = ch;
    var ag = a.getContext("2d"); ag.imageSmoothingQuality = "high";
    coverDraw(ag, img, 0, 0, cw, ch, 1.08);
    var steps = [[135, 240], [68, 120], [34, 60]];
    steps.forEach(function (s) {
      var b = document.createElement("canvas"); b.width = s[0]; b.height = s[1];
      var bg = b.getContext("2d"); bg.imageSmoothingQuality = "high";
      bg.drawImage(a, 0, 0, s[0], s[1]); a = b;
    });
    [[68, 120], [135, 240], [270, 480]].forEach(function (s) {
      var b = document.createElement("canvas"); b.width = s[0]; b.height = s[1];
      var bg = b.getContext("2d"); bg.imageSmoothingQuality = "high";
      bg.drawImage(a, 0, 0, s[0], s[1]); a = b;
    });
    return (blurCache[key] = a);
  }
  function glowBg(g) {
    g.fillStyle = C.navy; g.fillRect(0, 0, W, H);
    var gr = g.createRadialGradient(W * 0.75, 60, 0, W * 0.75, 60, 420);
    gr.addColorStop(0, "rgba(121,85,245,.45)"); gr.addColorStop(1, "rgba(121,85,245,0)");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  // soft = blurred and dark, so poster lettering is never readable; sharp = the cover
  function backdrop(g, url, sharp) {
    var img = got(url);
    if (!img) { glowBg(g); return; }
    g.fillStyle = C.navy; g.fillRect(0, 0, W, H);
    if (sharp) {
      coverDraw(g, img, 0, 0, W, H, 1);
      var sh = g.createLinearGradient(0, 0, 0, H);
      sh.addColorStop(0, "rgba(9,11,24,.62)"); sh.addColorStop(0.38, "rgba(9,11,24,0)"); sh.addColorStop(0.9, "rgba(9,11,24,.96)");
      g.fillStyle = sh; g.fillRect(0, 0, W, H);
    } else {
      g.drawImage(blurred(img, url), 0, 0, W, H);
      g.fillStyle = "rgba(0,0,0,.58)"; g.fillRect(0, 0, W, H);
      var s2 = g.createLinearGradient(0, 0, 0, H);
      s2.addColorStop(0, "rgba(9,11,24,.35)"); s2.addColorStop(0.5, "rgba(9,11,24,.1)"); s2.addColorStop(1, "rgba(9,11,24,.75)");
      g.fillStyle = s2; g.fillRect(0, 0, W, H);
    }
  }
  // a poster, or a coloured placeholder when the picture is missing
  function poster(g, url, title, cx, cy, w, h, rot, r, border) {
    var img = got(url);
    g.save();
    g.translate(cx, cy); g.rotate(rot || 0);
    g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 24; g.shadowOffsetY = 10;
    rrPath(g, -w / 2, -h / 2, w, h, r); g.fillStyle = "#15152f"; g.fill();
    g.shadowColor = "transparent";
    g.save(); rrPath(g, -w / 2, -h / 2, w, h, r); g.clip();
    if (img) coverDraw(g, img, -w / 2, -h / 2, w, h, 1);
    else {
      var hue = hash(title) % 360, lg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      lg.addColorStop(0, "hsl(" + hue + ",60%,44%)"); lg.addColorStop(1, "hsl(" + (hue + 50) + ",55%,14%)");
      g.fillStyle = lg; g.fillRect(-w / 2, -h / 2, w, h);
      drawText(g, (Array.from(String(title || "F"))[0] || "F").toUpperCase(), -w * 0.17, h * 0.12, 800, w * 0.5, "rgba(255,255,255,.3)", 0);
    }
    g.restore();
    rrPath(g, -w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1, r);
    g.strokeStyle = border || "rgba(255,255,255,.16)"; g.lineWidth = border ? 2 : 1; g.stroke();
    g.restore();
  }
  function tile(g, x, y, w, h, r) {
    rrPath(g, x, y, w, h, r);
    g.fillStyle = "rgba(9,11,24,.55)"; g.fill();
    g.strokeStyle = "rgba(255,255,255,.1)"; g.lineWidth = 1; g.stroke();
  }
  function icon(g, d, x, y, size, color, lw, fill) {
    g.save();
    g.translate(x, y); g.scale(size / 24, size / 24);
    var p = new Path2D(d);
    if (fill) { g.fillStyle = color; g.fill(p); }
    else { g.strokeStyle = color; g.lineWidth = lw || 2; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(p); }
    g.restore();
  }

  // top of every card: the progress segments (only in the saved picture; the viewer draws its own) and the signature
  function chrome(g, c) {
    if (c.segments && c.n > 1) {
      var gap = 6, sw = (W - 72 - gap * (c.n - 1)) / c.n;
      for (var i = 0; i < c.n; i++) {
        rrPath(g, 36 + i * (sw + gap), 30, sw, 4, 2);
        g.fillStyle = i <= c.i ? C.text : "rgba(245,244,250,.28)"; g.fill();
      }
    }
    if (c.signature === false) return;
    var x = X0, y = 56 + 14 * 0.78;
    var parts = [["FLICKSY ", C.text2], ["\u00B7", C.lv], [" THE DIRECTOR\u2019S CUT " + yy(c.d.year), C.text2]];
    parts.forEach(function (p) {
      drawText(g, p[0], x, y, 600, 14, p[1], 3.5);
      x += measure(g, p[0], 600, 14, 3.5);
    });
  }

  // ---------- the cards ----------
  function pool(d) {
    var u = [];
    function add(x) { if (x && u.indexOf(x) < 0) u.push(x); }
    ((d.cover && d.cover.fan_posters) || []).forEach(add);
    (d.top_five || []).forEach(function (t) { add(t.poster_url); });
    (d.moments || []).forEach(function (m) { add(m.poster_url); });
    return u;
  }
  function bg(d, k) { var p = pool(d); return p.length ? p[k % p.length] : null; }

  var CARDS = {};

  // 1. cover
  CARDS.cover = {
    urls: function (d) { return [d.cover.backdrop_url].concat(d.cover.fan_posters || []); },
    draw: function (g, c) {
      var d = c.d;
      backdrop(g, d.cover.backdrop_url, true);
      var urls = (d.cover.fan_posters || []).slice(0, 5);
      var slots = [
        { k: 0, x: 270, y: 452, w: 190, h: 285, r: 0 },
        { k: 1, x: 116, y: 462, w: 170, h: 255, r: -4 },
        { k: 2, x: 424, y: 462, w: 170, h: 255, r: 4 },
        { k: 3, x: -28, y: 466, w: 170, h: 255, r: -9 },
        { k: 4, x: 568, y: 466, w: 170, h: 255, r: 9 }
      ].filter(function (s) { return s.k < urls.length; });
      [3, 4, 1, 2, 0].forEach(function (k) {
        slots.forEach(function (s) {
          if (s.k === k) poster(g, urls[k], "", s.x, s.y, s.w, s.h, (s.r * Math.PI) / 180, 16, "rgba(245,244,250,.85)");
        });
      });
      stack([
        kickerItem(g, d.year + " \u00B7 YOUR YEAR IN FILM"),
        headItem(g, [{ t: "THE DIRECTOR\u2019S" }, { br: true }, { t: "CUT.", c: C.lv }], Math.min(60, fit1(g, "THE DIRECTOR\u2019S", 800, 60, CW, 0.5, -1.8)), 18, 0),
        paraItem(g, [{ t: "Every frame of your year, back on screen. Cut for " }, strong(d.user.name || "you"), { t: " \u00B7 " + c.n + " cards, about a minute." }])
      ], BOTTOM);
    },
    share: function (d) { return "My Director\u2019s Cut " + yy(d.year) + " is ready. What\u2019s in yours?"; }
  };

  // 2. numbers
  CARDS.numbers = {
    urls: function (d) { return [bg(d, 1)]; },
    draw: function (g, c) {
      var d = c.d, n = d.numbers;
      backdrop(g, bg(d, 1), false);
      var limit = question(g, [{ t: "How many did you watch? " }, hl("Your cut knows.")]);
      var tiles = [];
      if (n.film_count > 0) tiles.push([num(n.film_count), n.film_count === 1 ? "film" : "films"]);
      if (n.series_count > 0) tiles.push([num(n.series_count), "series"]);
      if (n.series_count > 0 && n.episode_count > 0) tiles.push([num(n.episode_count), n.episode_count === 1 ? "episode" : "episodes"]);
      if (tiles.length < 3) tiles.push([num(n.watch_hours), "hours"]);
      var tw = (CW - 14 * (tiles.length - 1)) / tiles.length;
      var big = flow(g, [{ t: num(n.total_titles) }], { size: 170, lh: 150, weight: 800, ls: -7, color: C.text, w: CW });
      stack([
        kickerItem(g, "YOU WATCHED A LOT"),
        { h: big.h, gap: 6, paint: function (y) { paint(g, big, X0, y); } },
        headItem(g, [{ t: "titles in a single year." }], 38, 26, 44),
        {
          h: 96, gap: 24, paint: function (y) {
            tiles.forEach(function (t, i) {
              var x = X0 + i * (tw + 14);
              tile(g, x, y, tw, 96, 18);
              drawText(g, t[0], x + 18, baselineOf(y + 16, 42, 36), 800, 36, C.text, -0.8);
              drawText(g, t[1], x + 18, baselineOf(y + 62, 20, 15), 500, 15, C.muted, 0);
            });
          }
        },
        paraItem(g, [strong(num(n.watch_hours) + " hours"), { t: " in front of the screen \u2014 that\u2019s " }, strong(n.watch_days === 1 ? "1 day" : n.watch_days + " days"), { t: " of your year spent at the movies. No regrets, clearly." }])
      ], limit);
    },
    share: function (d) { return "I watched " + num(d.numbers.total_titles) + " titles this year. How many did you watch?"; }
  };

  // 3. rhythm
  CARDS.rhythm = {
    urls: function (d) { return [bg(d, 2)]; },
    draw: function (g, c) {
      var d = c.d, r = d.rhythm;
      backdrop(g, bg(d, 2), false);
      var limit = question(g, [{ t: "When does your cinema open?" }]);
      var head = r.peak_hour_label
        ? [{ t: r.peak_hour_label + " is when your cinema " }, hl("opens.")]
        : [{ t: (r.busiest_weekday || "Friday") + "s are when your cinema " }, hl("opens.")];
      var months = r.months || [], max = Math.max.apply(null, months.concat([1])), peak = months.indexOf(Math.max.apply(null, months));
      var season = { winter: "Winter", spring: "Spring", summer: "Summer", autumn: "Autumn" }[r.season_line_key] || "This";
      var sentence = [{ t: "Your busiest month was " }, strong(r.busiest_month), { t: " \u2014 " + pl(r.busiest_month_titles, "title", "titles") + ". " + season + " is your season. " + num(r.active_days) + " active days \u00B7 longest streak " + pl(r.longest_streak_days, "day", "days") + "." }];
      stack([
        kickerItem(g, "YOUR RHYTHM"),
        headItem(g, head, 50, 30, 52),
        {
          h: 270, gap: 20, paint: function (y) {
            var bw = (CW - 9 * 11) / 12, base = y + 240;
            months.forEach(function (v, i) {
              var bh = v > 0 ? Math.max(10, (240 * v) / max) : 6, x = X0 + i * (bw + 9);
              g.save();
              g.beginPath();
              g.moveTo(x, base); g.lineTo(x, base - bh + 7); g.arcTo(x, base - bh, x + 7, base - bh, 7);
              g.lineTo(x + bw - 7, base - bh); g.arcTo(x + bw, base - bh, x + bw, base - bh + 7, 7);
              g.lineTo(x + bw, base); g.closePath();
              g.fillStyle = i === peak ? C.violet : "rgba(245,244,250,.22)"; g.fill();
              g.restore();
              var lab = "JFMAMJJASOND".charAt(i), lw = measure(g, lab, 600, 11, 0);
              drawText(g, lab, x + (bw - lw) / 2, base + 22, 600, 11, C.muted, 0);
            });
          }
        },
        paraItem(g, sentence, 0, 18)
      ], limit);
    },
    share: function (d) {
      var r = d.rhythm;
      return (r.peak_hour_label ? r.peak_hour_label + " is when my cinema opens." : (r.busiest_weekday || "Friday") + "s are when my cinema opens.") + " When does yours?";
    }
  };

  // 4. genres
  CARDS.genres = {
    urls: function (d) { return [bg(d, 3)]; },
    draw: function (g, c) {
      var d = c.d, top = (d.genres.top || []).slice(0, 3);
      backdrop(g, bg(d, 3), false);
      var limit = question(g, [{ t: "What\u2019s your #1 genre?" }]);
      var first = top[0] || { name: "Film", pct: 0 };
      var many = !top[1] || first.pct - top[1].pct >= 8;
      var note = [];
      if (d.numbers.film_count > 0 && d.numbers.series_count > 0) note.push({ t: "Films and series counted together. " });
      if (d.genres.favourite_decade) note.push({ t: "Favourite decade: the " + d.genres.favourite_decade + ". " });
      var items = [
        kickerItem(g, "YOUR TASTE, TALKING"),
        headItem(g, [{ t: "Your genre? " + first.name + ". " }, hl(many ? "By a mile." : "Just ahead.")], 50, 24, 52),
        {
          h: top.length * 84, gap: note.length ? 22 : 0, paint: function (y) {
            top.forEach(function (t, i) {
              var ry = y + i * 84;
              g.fillStyle = "rgba(245,244,250,.14)"; g.fillRect(X0, ry, CW, 1);
              var pct = t.pct + "%", pw = measure(g, pct, 600, 16, 0);
              var nm = String(t.name).toUpperCase(), sz = fit1(g, nm, 800, 44, CW - 50 - pw - 16, 0.45, -1);
              drawText(g, ("0" + (i + 1)), X0, baselineOf(ry + 30, 24, 14), 700, 14, C.lv, 0);
              drawText(g, nm, X0 + 40, baselineOf(ry + 14, 56, sz), 800, sz, C.text, -1);
              drawText(g, pct, X1 - pw, baselineOf(ry + 30, 24, 16), 600, 16, C.muted, 0);
              if (i === top.length - 1) { g.fillStyle = "rgba(245,244,250,.14)"; g.fillRect(X0, ry + 84, CW, 1); }
            });
          }
        }
      ];
      if (note.length) items.push(paraItem(g, note, 0, 18));
      stack(items, limit);
    },
    share: function (d) { var t = (d.genres.top || [])[0]; return "My #1 genre this year: " + (t ? t.name : "film") + ". What\u2019s yours?"; }
  };

  function metaOf(t) {
    if (t.type === "series") {
      var m = ["Series"];
      if (t.seasons) m.push(pl(t.seasons, "season", "seasons"));
      if (t.episodes_this_year) m.push(pl(t.episodes_this_year, "episode", "episodes"));
      return m.join(" \u00B7 ");
    }
    return "Film" + (t.year ? " \u00B7 " + t.year : "");
  }

  // 5. top five
  CARDS.top5 = {
    urls: function (d) { return (d.top_five || []).map(function (t) { return t.poster_url; }); },
    draw: function (g, c) {
      var d = c.d, list = (d.top_five || []).slice(0, 5), rated = d.top_five_mode === "rated";
      var first = list[0];
      backdrop(g, first && first.poster_url, false);
      var limit = question(g, [{ t: first && first.type === "series" ? "Can you guess my #1 series?" : "Can you guess my #1 film?" }]);
      var closing;
      if (rated && d.avg_rating !== null && d.avg_rating !== undefined) {
        var a = d.avg_rating, tail = a >= 9 ? "generous heart, great taste." : a <= 7 ? "hard to impress. Respect." : "tough critic, fair judge.";
        closing = [{ t: "Your average rating: " }, strong(a + " / 10"), { t: " \u2014 " + tail }];
      } else closing = [{ t: "Ranked by how much time you gave them." }];
      var rowH = 88;
      stackTop([
        kickerItem(g, rated ? "BY YOUR OWN RATINGS" : "YOUR MOST-WATCHED"),
        headItem(g, [{ t: "Your top five" }, { br: true }, { t: "of the year" }], 48, 22, 50),
        {
          h: list.length * rowH + (list.length - 1) * 10, gap: 16, paint: function (y) {
            list.forEach(function (t, i) {
              var ry = y + i * (rowH + 10);
              tile(g, X0, ry, CW, rowH, 18);
              poster(g, t.poster_url, t.title, X0 + 12 + 26, ry + rowH / 2, 52, 68, 0, 8);
              var tx = X0 + 12 + 52 + 14, right = t.rating ? 62 : 14, tw = CW - (tx - X0) - right;
              var tl = flow(g, [{ t: (i + 1) + " \u00B7 " + t.title }], { size: 20, lh: 24, weight: 700, color: C.text, w: tw, maxLines: 2 });
              var meta = ellipsize(g, metaOf(t), 500, 14, tw);
              var blockH = tl.h + 4 + 18, by = ry + (rowH - blockH) / 2;
              paint(g, tl, tx, by);
              drawText(g, meta, tx, baselineOf(by + tl.h + 4, 18, 14), 500, 14, C.muted, 0);
              if (t.rating) {
                var rt = String(t.rating), rw = measure(g, rt, 800, 21, 0);
                drawText(g, rt, X1 - 14 - rw, baselineOf(ry + rowH / 2 - 13, 26, 21), 800, 21, C.gold, 0);
                icon(g, ICON_STAR, X1 - 14 - rw - 21, ry + rowH / 2 - 11, 19, C.gold, 0, true);
              }
            });
          }
        },
        paraItem(g, closing, 0, 17)
      ], 108);
      return limit;
    },
    share: function (d) { var t = (d.top_five || [])[0]; return "My #1 " + (t && t.type === "series" ? "series" : "film") + " of the year is a secret. Can you guess it?"; }
  };

  // 7. moments
  var MOMENT_KICK = {
    first_title: function (m) { return "FIRST TITLE OF THE YEAR \u00B7 " + dateLabel(m.date); },
    series_finished: function () { return "A SERIES YOU FINISHED THIS YEAR"; },
    most_episodes_one_show: function () { return "MOST EPISODES OF ONE SHOW"; },
    biggest_binge: function (m) { return "BIGGEST BINGE \u00B7 " + m.episodes + " EPISODES IN A DAY"; },
    most_rewatched: function (m) { return "MOST REWATCHED \u00B7 " + m.times + " TIMES"; },
    last_perfect_score: function (m) { return "YOUR LAST PERFECT SCORE \u00B7 " + dateLabel(m.date); },
    longest_title: function (m) { return "LONGEST TITLE \u00B7 " + m.minutes + " MINUTES, ONE SITTING"; }
  };
  CARDS.moments = {
    urls: function (d) { return (d.moments || []).map(function (m) { return m.poster_url; }).concat([bg(d, 4)]); },
    draw: function (g, c) {
      var d = c.d, list = (d.moments || []).slice(0, 4), f = list[0];
      backdrop(g, bg(d, 4), false);
      var limit = question(g, [{ t: f && f.type === "series" ? "What was your first series of the year?" : "What was your first film of the year?" }]);
      var rowH = 96;
      stackTop([
        kickerItem(g, "FROM FIRST FRAME TO FINAL RATING"),
        headItem(g, [{ t: "The moments that" }, { br: true }, { t: "made your year" }], 48, 24, 50),
        {
          h: list.length * rowH + (list.length - 1) * 12, gap: 0, paint: function (y) {
            list.forEach(function (m, i) {
              var ry = y + i * (rowH + 12);
              tile(g, X0, ry, CW, rowH, 18);
              poster(g, m.poster_url, m.title, X0 + 12 + 30, ry + rowH / 2, 60, 80, 0, 9);
              var tx = X0 + 12 + 60 + 14, tw = CW - (tx - X0) - 14;
              var kf = (MOMENT_KICK[m.kind] || function () { return ""; })(m);
              var kl = flow(g, [{ t: kf }], { size: 11.5, lh: 15, weight: 600, ls: 1.8, color: C.lv, w: tw, maxLines: 2 });
              var tt = m.title + (m.kind === "most_episodes_one_show" ? " \u00B7 " + m.episodes + " episodes" : "");
              var sz = fit1(g, tt, 700, 20, tw, 0.7, 0);
              var sub = m.kind === "biggest_binge" ? "One sitting. No regrets." : "";
              var bh = kl.h + 6 + 24 + (sub ? 20 : 0), by = ry + (rowH - bh) / 2;
              paint(g, kl, tx, by);
              drawText(g, ellipsize(g, tt, 700, sz, tw), tx, baselineOf(by + kl.h + 6, 24, sz), 700, sz, C.text, 0);
              if (sub) drawText(g, sub, tx, baselineOf(by + kl.h + 30, 20, 14), 500, 14, C.muted, 0);
            });
          }
        }
      ], 108);
      return limit;
    },
    share: function (d) {
      var m = (d.moments || [])[0];
      return m && m.kind === "first_title" ? "My year started with " + m.title + ". What was yours?" : "These are the moments that made my year. What were yours?";
    }
  };

  // 8. cinema type
  CARDS.type = {
    urls: function (d) { return [bg(d, 5)]; },
    draw: function (g, c) {
      var d = c.d, t = d.cinema_type;
      backdrop(g, bg(d, 5), false);
      var limit = question(g, [{ t: "What\u2019s your cinema type?" }]);
      var kick = flow(g, [{ t: "YOUR " + d.year + " CINEMA TYPE" }], { size: 14, lh: 18, weight: 600, ls: 4, color: C.lv, w: CW });
      var sent = flow(g, [{ t: t.sentence }], { size: 19, lh: 28, weight: 400, color: C.text2, w: CW - 20, maxLines: 4 });
      // chips, centred in rows
      var chips = (t.chips || []).map(function (s) { return { s: s, w: measure(g, s, 600, 15, 0) + 38 }; });
      var rows = [[]], rw = 0;
      chips.forEach(function (ch) {
        if (rw && rw + 10 + ch.w > CW) { rows.push([]); rw = 0; }
        rows[rows.length - 1].push(ch); rw += (rw ? 10 : 0) + ch.w;
      });
      var chipsH = chips.length ? rows.length * 38 + (rows.length - 1) * 10 : 0;
      var pctLine = d.percentile !== null && d.percentile !== undefined ? flow(g, [{ t: "You watched more than " }, strong(d.percentile + "%"), { t: " of Flicksy." }], { size: 16, lh: 22, weight: 500, color: C.text2, w: CW }) : null;
      stack([
        { h: kick.h, gap: 26, paint: function (y) { paint(g, kick, X0, y, "center"); } },
        {
          h: 320, gap: 24, paint: function (y) {
            var cx = W / 2, cy = y + 160, R = 150;
            g.beginPath(); g.arc(cx, cy, R + 5, 0, 6.2832); g.strokeStyle = "rgba(121,85,245,.25)"; g.lineWidth = 10; g.stroke();
            var gr = g.createRadialGradient(cx, cy - 45, 0, cx, cy - 45, 190);
            gr.addColorStop(0, C.violet); gr.addColorStop(0.75, "#3B2A7A"); gr.addColorStop(1, "#3B2A7A");
            g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.fillStyle = gr; g.fill();
            g.beginPath(); g.arc(cx, cy, R - 7, 0, 6.2832); g.strokeStyle = "rgba(245,244,250,.5)"; g.lineWidth = 3; g.setLineDash([8, 7]); g.stroke(); g.setLineDash([]);
            var tl = flow(g, [{ t: t.seal_top_line }], { size: 13, lh: 18, weight: 700, ls: 3, color: "#D9D2FF", w: 230 });
            var size = 40, nm;
            do { nm = flow(g, [{ t: t.name }], { size: size, lh: size * 1.05, weight: 800, ls: -1, color: C.text, upper: true, w: 230 }); size -= 2; }
            while (size > 24 && nm.lines.some(function (ln) { return ln.w > 232; }));
            var total = tl.h + 12 + nm.h, top = cy - total / 2;
            paint(g, tl, cx - 115, top, "center");
            paint(g, nm, cx - 115, top + tl.h + 12, "center");
          }
        },
        { h: sent.h, gap: chips.length ? 22 : 0, paint: function (y) { paint(g, sent, X0 + 10, y, "center"); } }
      ].concat(chips.length ? [{
        h: chipsH, gap: pctLine ? 20 : 0, paint: function (y) {
          rows.forEach(function (row, ri) {
            var total = row.reduce(function (a, ch) { return a + ch.w; }, 0) + (row.length - 1) * 10, x = (W - total) / 2, ry = y + ri * 48;
            row.forEach(function (ch) {
              rrPath(g, x, ry, ch.w, 38, 19); g.fillStyle = "rgba(255,255,255,.1)"; g.fill();
              g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; g.stroke();
              drawText(g, ch.s, x + 19, baselineOf(ry + 9, 20, 15), 600, 15, C.text, 0);
              x += ch.w + 10;
            });
          });
        }
      }] : []).concat(pctLine ? [{ h: pctLine.h, gap: 0, paint: function (y) { paint(g, pctLine, X0, y, "center"); } }] : []), limit);
    },
    share: function (d) { return "My cinema type is " + d.cinema_type.name + ". What\u2019s yours?"; }
  };

  // 9. the final card
  CARDS.final = {
    signature: false,
    urls: function (d) { return (d.final && d.final.posters) || []; },
    draw: function (g, c) {
      var d = c.d, n = d.numbers;
      g.fillStyle = C.navy; g.fillRect(0, 0, W, H);
      // film strips down both sides
      [0, W - 34].forEach(function (sx) {
        g.fillStyle = "#05060D"; g.fillRect(sx, 0, 34, H);
        for (var k = 0; k < 10; k++) { rrPath(g, sx + 9, k * 96 + 36, 16, 24, 4); g.fillStyle = "rgba(245,244,250,.85)"; g.fill(); }
      });
      var L = 64, FW = W - 128;
      var posters = ((d.final && d.final.posters) || []).slice(0, 5);
      var top1 = (d.genres.top || [])[0], topT = (d.top_five || [])[0];
      var t1 = [], t2 = [], t3 = [], t4 = [];
      t1 = n.series_count > 0 ? [num(n.film_count) + " films \u00B7 " + num(n.series_count) + " series", num(n.episode_count) + " episodes \u00B7 " + num(n.watch_hours) + " hours"] : [pl(n.film_count, "film", "films"), num(n.watch_hours) + " hours watched"];
      t2 = [top1 ? top1.name + " " + top1.pct + "%" : "Film", "#1 genre of the year"];
      t3 = [topT ? topT.title : "\u2014", "#1 title of the year"];
      t4 = d.percentile !== null && d.percentile !== undefined ? ["Top " + Math.max(1, 100 - d.percentile) + "%", "of Flicksy watchers"] : [pl(d.rhythm.longest_streak_days, "day", "days"), "longest streak"];
      var tiles = [t1, t2, t3, t4], tw = (FW - 13) / 2;
      var ptxt = d.cinema_type.name, pw = measure(g, ptxt, 600, 17, 0) + 22 + 24 + 22;
      stackTop([
        { h: 18, gap: 14, paint: function (y) { paint(g, flow(g, [{ t: "YOUR CARD IS READY" }], { size: 14, lh: 18, weight: 600, ls: 4, color: C.lv, w: FW }), L, y); } },
        {
          h: 112, gap: 22, paint: function (y) {
            paint(g, flow(g, [{ t: "MY DIRECTOR\u2019S" }, { br: true }, { t: "CUT " + yy(d.year), c: C.lv }], { size: 52, lh: 56, weight: 800, ls: -1.5, color: C.text, w: FW }), L, y);
          }
        },
        {
          h: 200, gap: 20, paint: function (y) {
            var cnt = Math.max(1, posters.length), pw2 = (FW - 12 * (cnt - 1)) / cnt;
            posters.forEach(function (u, i) { poster(g, u, "", L + i * (pw2 + 12) + pw2 / 2, y + 100, pw2, 200, 0, 13); });
          }
        },
        {
          h: 118 * 2 + 13, gap: 18, paint: function (y) {
            tiles.forEach(function (t, i) {
              var x = L + (i % 2) * (tw + 13), ty = y + Math.floor(i / 2) * 131;
              tile(g, x, ty, tw, 118, 16);
              var v = flow(g, [{ t: t[0] }], { size: 26, lh: 30, weight: 800, ls: -0.5, color: C.text, w: tw - 32, maxLines: 2 });
              paint(g, v, x + 16, ty + 16);
              drawText(g, ellipsize(g, t[1], 500, 14, tw - 32), x + 16, baselineOf(ty + 118 - 36, 20, 14), 500, 14, C.muted, 0);
            });
          }
        },
        {
          h: 46, gap: 0, paint: function (y) {
            rrPath(g, L, y, pw, 46, 23); g.fillStyle = C.violet; g.fill();
            icon(g, TYPE_ICON[d.cinema_type.id] || ICON_FILM, L + 20, y + 11, 24, "#fff", 2);
            drawText(g, ptxt, L + 20 + 24 + 10, baselineOf(y + 11, 24, 17), 600, 17, "#fff", 0);
          }
        }
      ], 74 + 0);
      var f = flow(g, [{ t: "Your cut is waiting \u2192 " }, hl("flicksy")], { size: 17, lh: 24, weight: 700, color: C.text, w: FW });
      var f2 = flow(g, [{ t: "@flicksyapp \u00B7 Every watch, in one place." }], { size: 14, lh: 20, weight: 500, color: C.muted, w: FW });
      g.fillStyle = "rgba(245,244,250,.22)"; g.fillRect(L, BOTTOM - f.h - f2.h - 34, FW, 1);
      paint(g, f, L, BOTTOM - f.h - f2.h - 12);
      paint(g, f2, L, BOTTOM - f2.h);
    },
    share: function (d) {
      var t = (d.genres.top || [])[0];
      return "My Director\u2019s Cut " + yy(d.year) + ": " + num(d.numbers.total_titles) + " titles" + (t ? ", " + t.name + " on top" : "") + ", " + d.cinema_type.name + ". Your cut is waiting.";
    }
  };

  // the card shown when there is not enough data yet
  CARDS.quiet = {
    urls: function () { return []; },
    draw: function (g, c) {
      var d = c.d;
      glowBg(g);
      var undated = d.undated_excluded_count > 0
        ? [{ t: pl(d.undated_excluded_count, "film has", "films have") + " no watch date, so " + (d.undated_excluded_count === 1 ? "it isn\u2019t" : "they aren\u2019t") + " counted. Add dates and your cut gets richer." }]
        : null;
      var items = [
        kickerItem(g, "THE DIRECTOR\u2019S CUT " + yy(d.year)),
        headItem(g, [{ t: "Your cut is still" }, { br: true }, { t: "in " }, hl("production.")], 52, 22, 54),
        paraItem(g, [{ t: "Watch a few more titles and check back. A year of film needs at least " + d.threshold + " to cut together (so far: " + d.dated_titles + ")." }], undated ? 14 : 0)
      ];
      if (undated) items.push(paraItem(g, undated, 0, 16));
      stack(items, BOTTOM);
    },
    share: function () { return ""; }
  };

  function buildList(d) {
    if (d.status !== "ok") return ["quiet"];
    // "people" (actor / director of the year) comes later, when we store that data; the story just skips it
    return ["cover", "numbers", "rhythm", "genres", "top5", "moments", "type", "final"];
  }

  function renderCard(d, ids, i, forExport) {
    var id = ids[i], card = CARDS[id];
    return fontsReady().then(function () { return preload(card.urls(d)); }).then(function () {
      var cv = document.createElement("canvas");
      cv.width = W * S; cv.height = H * S;
      var g = cv.getContext("2d");
      g.scale(S, S);
      var c = { d: d, i: i, n: ids.length, segments: !!forExport && id !== "final" && id !== "quiet", signature: card.signature };
      card.draw(g, c);
      if (id !== "final" && id !== "quiet") chrome(g, c);
      return cv;
    });
  }

  // ---------- the story viewer ----------
  var open = null;

  function fetchCut(year) {
    var tz = -new Date().getTimezoneOffset();
    return FX.api("/api/cut?year=" + year + "&tz=" + tz).then(function (res) {
      if (res.status !== 200 || !res.data) throw new Error("cut");
      return res.data;
    });
  }

  function openCut(year) {
    if (open) return;
    // the cut is a season: after 5 January it stays closed until 15 December
    if (!bannerYear()) { FX.toast("The Director\u2019s Cut is back in December."); return; }
    year = year || defaultYear();
    var closed = false, ids = [], d = null, cur = -1, cache = {}, paused = false, startedAt = 0, elapsed = 0, raf = 0, holdT = 0, held = false, downX = 0;

    var root = el("div", "cutv");
    var stage = el("div", "cutv-stage");
    var card = el("div", "cutv-card");
    var load = el("div", "cutv-load", "Cutting your year\u2026");
    card.appendChild(load);
    stage.appendChild(card);
    root.appendChild(stage);
    var bar = el("div", "cutv-bar off");
    var shareBtn = el("button", "cutv-share");
    shareBtn.type = "button";
    shareBtn.appendChild(svg(["M12 3v12", "M7 8l5-5 5 5", "M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"]));
    var shareLabel = el("span", "", "Share this card");
    shareBtn.appendChild(shareLabel);
    bar.appendChild(shareBtn);
    root.appendChild(bar);
    document.body.appendChild(root);

    function close() {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", layout);
      root.remove();
      open = null;
      FX.popBack(close);
    }
    open = { close: close };
    FX.pushBack(close);

    var xBtn = el("button", "cutv-x");
    xBtn.type = "button";
    xBtn.setAttribute("aria-label", "Close");
    xBtn.appendChild(svg(["M6 6l12 12", "M18 6L6 18"]));
    xBtn.addEventListener("click", function (e) { e.stopPropagation(); close(); });
    card.appendChild(xBtn);

    function layout() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      var k = Math.min(w / W, h / H);
      card.style.width = Math.floor(W * k) + "px";
      card.style.height = Math.floor(H * k) + "px";
      card.style.setProperty("--u", k + "px");
    }
    window.addEventListener("resize", layout);
    layout();

    var segs = el("div", "cutv-seg");
    var hit = el("div", "cutv-hit");

    function sheetOpen() { var s = document.getElementById("sheet-root"); return !!(s && s.children.length); }

    // the clock only runs while nothing pauses it
    var lastNow = 0;
    function clockTick(now) {
      if (closed) return;
      raf = requestAnimationFrame(clockTick);
      if (cur < 0 || !ids.length) { lastNow = now; return; }
      var last = cur === ids.length - 1 || ids[cur] === "quiet";
      var dt = now - lastNow; lastNow = now;
      if (last || paused || sheetOpen() || document.hidden || dt > 250) return;
      elapsed += dt;
      var t = elapsed / CARD_MS;
      if (segs.children[cur]) segs.children[cur].firstChild.style.width = Math.min(100, t * 100) + "%";
      if (t >= 1) go(cur + 1);
    }

    function setSegs(i) {
      Array.prototype.forEach.call(segs.children, function (s, k) { s.firstChild.style.width = k < i ? "100%" : "0%"; });
    }

    function getCanvas(i) {
      if (!cache[i]) {
        cache[i] = renderCard(d, ids, i, false);
        cache[i].catch(function () { cache[i] = null; });
      }
      return cache[i];
    }

    function go(i) {
      if (closed || !d) return;
      if (i < 0) i = 0;
      if (i > ids.length - 1) return;
      cur = i; elapsed = 0; paused = false;
      setSegs(i);
      var isLast = i === ids.length - 1;
      if (isLast && ids[i] !== "quiet") segs.children[i].firstChild.style.width = "100%";
      shareLabel.textContent = ids[i] === "final" ? "Share my Director\u2019s Cut" : "Share this card";
      bar.classList.toggle("off", ids[i] === "quiet");
      var mine = i;
      getCanvas(i).then(function (cv) {
        if (closed || cur !== mine) return;
        var old = card.querySelector("canvas");
        if (old) old.remove();
        card.insertBefore(cv, card.firstChild);
        var ld = card.querySelector(".cutv-load");
        if (ld) ld.remove();
        elapsed = 0;
        // draw the next card ahead of time and let go of far-away ones
        if (i + 1 < ids.length) getCanvas(i + 1);
        Object.keys(cache).forEach(function (k) { if (Math.abs(k - i) > 2) delete cache[k]; });
      }).catch(function () { FX.toast("Could not draw this card", true); });
    }

    function onKey(e) {
      if (e.key === "ArrowRight") go(Math.min(cur + 1, ids.length - 1));
      else if (e.key === "ArrowLeft") go(Math.max(cur - 1, 0));
      else if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);

    // tap right = next, tap left = back, press and hold = pause
    hit.addEventListener("pointerdown", function (e) {
      held = false; paused = true; downX = e.clientX;
      clearTimeout(holdT);
      holdT = setTimeout(function () { held = true; }, HOLD_MS);
    });
    function release(e, up) {
      clearTimeout(holdT);
      paused = false;
      if (!up || held || cur < 0) return;
      var r = hit.getBoundingClientRect();
      if (downX - r.left < r.width * 0.32) go(cur - 1); else go(cur + 1);
    }
    hit.addEventListener("pointerup", function (e) { release(e, true); });
    hit.addEventListener("pointercancel", function (e) { release(e, false); });
    hit.addEventListener("pointerleave", function (e) { if (paused) release(e, false); });
    hit.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    shareBtn.addEventListener("click", function () {
      if (!d || d.status !== "ok" || cur < 0) return;
      var id = ids[cur], text = CARDS[id].share(d), idx = cur;
      FX.share.open({
        make: function () { return renderCard(d, ids, idx, true); },
        link: LINK + "?startapp=cut-" + year,
        text: text,
        name: "Director\u2019s Cut " + yy(year),
        param: "cut-" + year,
        formats: ["story"]
      });
    });

    fetchCut(year).then(function (data) {
      if (closed) return;
      d = data; d.year = d.year || year; d.user = d.user || { name: "" };
      ids = buildList(d);
      if (d.status === "ok" || ids.length > 1) {
        ids.forEach(function () { segs.appendChild(el("i")).appendChild(el("b")); });
        card.appendChild(segs);
      }
      card.appendChild(hit);
      card.appendChild(xBtn);
      bar.classList.remove("off");
      lastNow = performance.now();
      raf = requestAnimationFrame(clockTick);
      go(0);
    }).catch(function () {
      if (closed) return;
      FX.toast("Could not load your cut. Try again.", true);
      close();
    });
  }

  // ---------- Home banner ----------
  function makeBanner(year) {
    var b = el("button", "cutban");
    b.type = "button";
    var ic = el("span", "cutban-ic");
    ic.appendChild(svg(ICON_FILM));
    b.appendChild(ic);
    var tx = el("span", "cutban-tx");
    var t1 = el("b", "", "The Director\u2019s Cut ");
    t1.appendChild(el("i", "", yy(year)));
    tx.appendChild(t1);
    tx.appendChild(el("small", "", "Your year in film is ready"));
    b.appendChild(tx);
    var go = el("span", "cutban-go");
    go.appendChild(svg("M9 6l6 6-6 6"));
    b.appendChild(go);
    b.addEventListener("click", function () { openCut(year); });
    return b;
  }

  var prevTop = FX.hooks.homeTop;
  FX.hooks.homeTop = function (slot, me) {
    if (prevTop) prevTop(slot, me);
    var y = bannerYear();
    if (!y || !me) return;
    // the header is added to Home right after this hook, so the banner goes in just after it
    setTimeout(function () {
      var head = slot.parentNode;
      if (!head || !head.parentNode || head.parentNode.querySelector(".cutban")) return;
      head.parentNode.insertBefore(makeBanner(y), head.nextSibling);
    }, 0);
  };

  // ---------- plug into the rest of the app ----------
  // Profile > menu item (it used to share the old recap): now opens the Director's Cut
  FX.share.recap = function () { openCut(defaultYear()); };
  var baseT = window.I18N && I18N.t;
  if (baseT) {
    I18N.t = function (key, params) {
      if (key === "pf_yir") return "The Director\u2019s Cut";
      return baseT.call(I18N, key, params);
    };
  }
  FX.cut = { open: openCut };

  // a shared link (startapp=cut-2026) opens the person's own cut once the app is ready.
  // The Telegram script loads "async", so on a cold start it may not be there yet when this file runs:
  // the link is read again on every try instead of once up front.
  function startYear() {
    var p = "";
    try {
      var w = window.Telegram && Telegram.WebApp;
      if (w) {
        p = (w.initDataUnsafe && w.initDataUnsafe.start_param) || "";
        if (!p && w.initData) p = new URLSearchParams(w.initData).get("start_param") || "";
      }
    } catch (e) {}
    if (!p) {
      try { p = new URLSearchParams(location.hash.replace(/^#/, "")).get("tgWebAppStartParam") || ""; } catch (e) {}
    }
    var m = /^cut-(\d{4})$/.exec(p);
    return m ? parseInt(m[1], 10) : null;
  }
  var tries = 0, opened = false;
  var wait = setInterval(function () {
    tries++;
    var y = startYear();
    if (y && !opened && FX.me && FX.me()) {
      opened = true;
      clearInterval(wait);
      openCut(y);
    } else if (tries > 50) {
      clearInterval(wait);
    }
  }, 300);
})();
