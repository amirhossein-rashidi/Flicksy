// Draws the person's "premiere ticket" in the background and saves it, so the bot can send it
// with the Director's Cut message (server side: src/cutticket.js). Silent: any problem just means no ticket.
(function () {
  "use strict";
  var FX = window.FX;
  if (!FX || !FX.api) return;

  var W = 1280, H = 960, BG = "#0e0b18", PAPER = "#f5edda", INK = "#221828", RED = "#be373c", GRAY = "#6e6068", STAMP = "#5c3eaa";
  var FONT = "Manrope, Vazirmatn, sans-serif";

  function box(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  // centred text that shrinks until it fits
  function text(g, str, x, y, size, color, max, weight) {
    var s = size;
    g.fillStyle = color;
    g.textAlign = "center";
    g.textBaseline = "middle";
    do { g.font = (weight || 800) + " " + s + "px " + FONT; s -= 2; } while (max && s > 14 && g.measureText(str).width > max);
    g.fillText(str, x, y);
  }

  function load(url) {
    return new Promise(function (done) {
      var m = /\/t\/p\/w\d+\/([A-Za-z0-9_-]+\.jpg)$/.exec(url || "");
      if (!m) return done(null);
      var img = new Image();
      img.onload = function () { done(img); };
      img.onerror = function () { done(null); };
      img.src = "/tmdb-img/w342/" + m[1]; // same address as the app, so the canvas can be saved
    });
  }

  function poster(g, img, cx, cy, w, h, deg, n) {
    g.save();
    g.translate(cx, cy);
    g.rotate((deg * Math.PI) / 180);
    box(g, -w / 2, -h / 2, w, h, 24);
    g.save();
    g.clip();
    if (img) {
      g.drawImage(img, -w / 2, -h / 2, w, h);
    } else {
      g.fillStyle = "#3b2d5c";
      g.fillRect(-w / 2, -h / 2, w, h);
      text(g, String(n), 0, 0, 90, "#fff");
    }
    g.restore();
    g.strokeStyle = "#fff";
    g.lineWidth = 4;
    g.stroke();
    g.restore();
  }

  // Wide on purpose: Telegram cuts the top and bottom off tall pictures in the chat.
  function draw(cut, imgs) {
    var c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    var g = c.getContext("2d");
    var i;
    g.fillStyle = BG;
    g.fillRect(0, 0, W, H);
    var light = g.createRadialGradient(W / 2, 260, 40, W / 2, 260, 620);
    light.addColorStop(0, "rgba(139,104,255,.45)");
    light.addColorStop(1, "rgba(139,104,255,0)");
    g.fillStyle = light;
    g.fillRect(0, 0, W, H);
    text(g, "F L I C K S Y   P R E S E N T S", W / 2, 48, 24, "#cdc2ff");

    // back posters first, number one on top
    var spots = [[640, 270, 250, 375, 0], [420, 285, 210, 315, -6], [860, 285, 210, 315, 6], [235, 310, 170, 255, -10], [1045, 310, 170, 255, 10]];
    for (i = Math.min(imgs.length, 5) - 1; i >= 0; i--) {
      var s = spots[i];
      poster(g, imgs[i], s[0], s[1], s[2], s[3], s[4], i + 1);
    }
    var top = cut.top_five && cut.top_five[0];
    if (top) text(g, "Your number one: " + top.title, W / 2, 490, 28, "#e6e0ff", 1100);

    // the ticket, with its tear-off stub on the right
    g.fillStyle = PAPER;
    box(g, 40, 525, 1200, 400, 34);
    g.fill();
    g.fillStyle = BG;
    [525, 925].forEach(function (y) { g.beginPath(); g.arc(815, y, 28, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = "#968778";
    g.lineWidth = 4;
    g.setLineDash([16, 16]);
    g.beginPath(); g.moveTo(815, 565); g.lineTo(815, 890); g.stroke();
    g.setLineDash([]);

    var n = cut.numbers;
    var genre = cut.genres && cut.genres.top && cut.genres.top[0];
    text(g, "ADMIT ONE  ·  PREMIERE NIGHT " + cut.year, 428, 578, 22, RED, 700);
    text(g, "THE DIRECTOR’S CUT", 428, 650, 58, INK, 700);
    text(g, "a year directed by", 428, 718, 26, GRAY, 0, 500);
    text(g, (cut.user && cut.user.name) || "You", 428, 782, 52, RED, 700);
    text(g, n.total_titles + " titles  ·  " + n.watch_hours + " hours" + (genre ? "  ·  " + genre.name : ""), 428, 862, 30, INK, 700);

    // the stamp keeps the cinema type secret: it is the surprise inside the cut
    var top3 = cut.percentile !== null && cut.percentile !== undefined && cut.percentile >= 50;
    g.save();
    g.translate(1028, 645);
    g.rotate((-5 * Math.PI) / 180);
    g.strokeStyle = STAMP;
    g.lineWidth = 5;
    box(g, -150, -82, 300, 164, 22); g.stroke();
    text(g, "YOUR CINEMA TYPE", 0, -48, 20, STAMP, 260);
    text(g, "???", 0, top3 ? 6 : 16, 58, STAMP);
    if (top3) text(g, "TOP " + Math.max(1, 100 - cut.percentile) + "% OF FLICKSY", 0, 55, 18, STAMP, 260);
    g.restore();

    // month by month
    var months = (cut.rhythm && cut.rhythm.months) || [];
    var max = Math.max.apply(null, months.concat([1]));
    var best = months.indexOf(max);
    for (i = 0; i < 12; i++) {
      var x = 867 + i * 28;
      var h = Math.max(8, Math.round(((months[i] || 0) / max) * 100));
      g.fillStyle = i === best ? RED : INK;
      box(g, x, 860 - h, 18, h, Math.min(5, h / 2));
      g.fill();
      text(g, "JFMAMJJASOND".charAt(i), x + 9, 878, 15, GRAY);
    }
    if (cut.rhythm && cut.rhythm.busiest_month) text(g, "Busiest: " + cut.rhythm.busiest_month, 1028, 902, 18, GRAY, 340, 500);
    return c;
  }

  FX.drawTicket = draw;

  function run() {
    FX.api("/api/card-ticket").then(function (res) {
      if (!res.data || !res.data.want) return;
      var tz = -new Date().getTimezoneOffset();
      return FX.api("/api/cut?year=" + res.data.year + "&tz=" + tz).then(function (r) {
        var cut = r.data;
        if (r.status !== 200 || !cut || cut.status !== "ok") return;
        var five = (cut.top_five || []).slice(0, 5);
        var fonts = document.fonts
          ? Promise.all(["500 30px Manrope", "800 30px Manrope", "800 30px Vazirmatn"].map(function (f) { return document.fonts.load(f); })).catch(function () {})
          : Promise.resolve();
        return fonts.then(function () {
          return Promise.all(five.map(function (t) { return load(t.poster_url); }));
        }).then(function (imgs) {
          return FX.api("/api/card-ticket", { method: "POST", body: { image: draw(cut, imgs).toDataURL("image/jpeg", 0.85) } });
        });
      });
    }).catch(function () {});
  }

  setTimeout(run, 5000); // after the app itself has loaded
})();
