// Settings: Support Flicksy (Telegram Stars, any amount) and the Flicksy Family page.
// Needs settings.js (FX.set) and social.js (FX.personRow). Server: src/support.js.
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !FX.set || !window.I18N) return;
  var S = FX.set;
  var el = FX.el;
  var st = S.st;

  var KEYS = ["sup_intro", "sup_amount", "sup_ph", "sup_stars", "sup_btn", "sup_btn_n", "sup_note", "sup_thanks_head",
    "sup_badge", "sup_badge_d", "sup_name", "sup_name_d", "sup_color", "sup_color_d", "sup_see", "sup_done", "sup_fail",
    "sup_tg", "fam_intro", "fam_maker", "fam_supporters", "fam_empty"];
  var TEXT = {
    en: ["Flicksy is free and stays free. If you like, you can help it grow with a one-time gift of Telegram Stars. No subscription, nothing renews.",
      "Any amount", "e.g. 100", "Stars", "Support", "Support with {n} Stars", "Whenever you like, as much as you like.", "As a thank you",
      "Supporter badge", "Next to your name.", "Your name in Flicksy Family", "Everyone can see it.", "Your own colour", "Make the app the colour you like.",
      "See Flicksy Family", "Thank you! Welcome to Flicksy Family.", "The payment did not go through.", "Open Flicksy inside Telegram to pay with Stars.",
      "The people who keep Flicksy going. Thank you!", "Maker", "Supporters", "Your name could be here"],
    fa: ["Flicksy رایگان است و رایگان می‌ماند. اگر دوست داری به رشدش کمک کنی، یک بار با استارز تلگرام حمایت کن. اشتراک نیست و تمدید نمی‌شود.",
      "مبلغ دلخواه", "مثلاً ۱۰۰", "استارز", "حمایت", "حمایت با {n} استارز", "هر وقت خواستی، هر چقدر خواستی.", "به‌عنوان تشکر",
      "نشان حامی", "کنار اسمت.", "اسمت در Flicksy Family", "برای همه دیده می‌شود.", "رنگ دلخواه", "برنامه را به رنگی که دوست داری دربیاور.",
      "دیدن Flicksy Family", "ممنون از حمایتت! به Flicksy Family خوش آمدی.", "پرداخت انجام نشد.", "برای پرداخت با استارز، Flicksy را داخل تلگرام باز کن.",
      "کسانی که Flicksy را سرپا نگه داشته‌اند. ممنون!", "سازنده", "حامی‌ها", "اسم تو هم می‌تواند اینجا باشد"],
    ar: ["Flicksy مجاني وسيبقى مجانيًا. إن أحببت، ساعده على النمو بهدية لمرة واحدة من نجوم تيليجرام. لا اشتراك ولا تجديد.",
      "أي مبلغ", "مثلًا 100", "نجوم", "ادعم", "ادعم بـ {n} نجمة", "متى شئت، وبقدر ما تشاء.", "كعربون شكر",
      "شارة الداعم", "بجانب اسمك.", "اسمك في Flicksy Family", "يراه الجميع.", "لونك الخاص", "اجعل التطبيق باللون الذي تحبه.",
      "عرض Flicksy Family", "شكرًا على دعمك! أهلًا بك في Flicksy Family.", "لم تتم عملية الدفع.", "افتح Flicksy داخل تيليجرام للدفع بالنجوم.",
      "الأشخاص الذين يبقون Flicksy مستمرًا. شكرًا!", "الصانع", "الداعمون", "يمكن أن يكون اسمك هنا"],
    tr: ["Flicksy ücretsiz ve ücretsiz kalacak. İstersen tek seferlik Telegram Yıldızı hediyesiyle büyümesine yardım et. Abonelik yok, yenilenmez.",
      "İstediğin miktar", "örn. 100", "Yıldız", "Destekle", "{n} Yıldız ile destekle", "Ne zaman istersen, ne kadar istersen.", "Teşekkür olarak",
      "Destekçi rozeti", "Adının yanında.", "Adın Flicksy Family'de", "Herkes görebilir.", "Kendi rengin", "Uygulamayı sevdiğin renge boya.",
      "Flicksy Family'yi gör", "Desteğin için teşekkürler! Flicksy Family'ye hoş geldin.", "Ödeme gerçekleşmedi.", "Yıldızla ödemek için Flicksy'yi Telegram içinde aç.",
      "Flicksy'yi ayakta tutanlar. Teşekkürler!", "Yapımcı", "Destekçiler", "Adın burada olabilir"],
    ru: ["Flicksy бесплатен и останется бесплатным. Если хотите, помогите ему расти разовым подарком из звёзд Telegram. Без подписки и продлений.",
      "Любая сумма", "например, 100", "звёзды", "Поддержать", "Поддержать: {n} звёзд", "Когда захотите и сколько захотите.", "В знак благодарности",
      "Значок сторонника", "Рядом с вашим именем.", "Ваше имя в Flicksy Family", "Его видят все.", "Свой цвет", "Сделайте приложение любимого цвета.",
      "Открыть Flicksy Family", "Спасибо за поддержку! Добро пожаловать в Flicksy Family.", "Платёж не прошёл.", "Откройте Flicksy в Telegram, чтобы оплатить звёздами.",
      "Люди, благодаря которым Flicksy живёт. Спасибо!", "Создатель", "Сторонники", "Здесь может быть ваше имя"],
    es: ["Flicksy es gratis y seguirá siéndolo. Si quieres, ayúdalo a crecer con un regalo único de Estrellas de Telegram. Sin suscripción ni renovación.",
      "La cantidad que quieras", "p. ej. 100", "Estrellas", "Apoyar", "Apoyar con {n} Estrellas", "Cuando quieras y cuanto quieras.", "Como agradecimiento",
      "Insignia de apoyo", "Junto a tu nombre.", "Tu nombre en Flicksy Family", "Todos pueden verlo.", "Tu propio color", "Pon la app del color que te guste.",
      "Ver Flicksy Family", "¡Gracias por tu apoyo! Te damos la bienvenida a Flicksy Family.", "El pago no se realizó.", "Abre Flicksy dentro de Telegram para pagar con Estrellas.",
      "Quienes mantienen Flicksy en marcha. ¡Gracias!", "Creador", "Colaboradores", "Tu nombre podría estar aquí"],
    fr: ["Flicksy est gratuit et le restera. Si vous le souhaitez, aidez-le à grandir avec un don unique d’Étoiles Telegram. Sans abonnement ni renouvellement.",
      "Montant libre", "ex. 100", "Étoiles", "Soutenir", "Soutenir avec {n} Étoiles", "Quand vous voulez, autant que vous voulez.", "Pour vous remercier",
      "Badge de soutien", "À côté de votre nom.", "Votre nom dans la Flicksy Family", "Visible par tous.", "Votre couleur", "Mettez l’appli à la couleur que vous aimez.",
      "Voir la Flicksy Family", "Merci pour votre soutien ! Bienvenue dans la Flicksy Family.", "Le paiement n’a pas abouti.", "Ouvrez Flicksy dans Telegram pour payer en Étoiles.",
      "Celles et ceux qui font vivre Flicksy. Merci !", "Créateur", "Soutiens", "Votre nom pourrait être ici"],
    de: ["Flicksy ist kostenlos und bleibt es. Wenn du magst, hilf ihm mit einem einmaligen Geschenk in Telegram-Sternen zu wachsen. Kein Abo, keine Verlängerung.",
      "Beliebiger Betrag", "z. B. 100", "Sterne", "Unterstützen", "Mit {n} Sternen unterstützen", "Wann du willst, so viel du willst.", "Als Dankeschön",
      "Unterstützer-Abzeichen", "Neben deinem Namen.", "Dein Name in der Flicksy Family", "Für alle sichtbar.", "Deine eigene Farbe", "Gib der App deine Lieblingsfarbe.",
      "Flicksy Family ansehen", "Danke für deine Unterstützung! Willkommen in der Flicksy Family.", "Die Zahlung hat nicht geklappt.", "Öffne Flicksy in Telegram, um mit Sternen zu zahlen.",
      "Die Menschen, die Flicksy am Laufen halten. Danke!", "Macher", "Unterstützer", "Hier könnte dein Name stehen"]
  };
  var strings = {};
  Object.keys(TEXT).forEach(function (lang) {
    strings[lang] = {};
    KEYS.forEach(function (k, i) { strings[lang][k] = TEXT[lang][i]; });
  });
  S.addStrings(strings);

  var style = document.createElement("style");
  style.textContent =
    ".fxset .sup-field{display:flex;align-items:center;gap:8px;padding:0 18px;height:48px;margin-bottom:12px;border-radius:999px;border:1px solid var(--divider)}" +
    ".fxset .sup-field input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--s-text);font:700 18px inherit;font-family:inherit;text-align:center}" +
    ".fxset .sup-field span{font-size:13px;color:var(--s-faint)}" +
    ".fxset .sup-soon{font-size:11px;font-weight:500;color:var(--s-faint);margin-inline-start:6px}";
  document.head.appendChild(style);

  // Persian and Arabic digits count too.
  function digits(v) {
    return String(v)
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/\D/g, "").replace(/^0+/, "").slice(0, 5);
  }

  function item(title, desc, last, soon) {
    var box = el("div", "flat-item" + (last ? " last" : ""));
    var t = el("p", "ftitle", title);
    if (soon) t.appendChild(el("span", "sup-soon", st("soon")));
    box.appendChild(t);
    box.appendChild(el("p", "fdesc", desc));
    return box;
  }

  function openSupport() {
    S.page(st("m_support"), function (body) {
      body.appendChild(el("p", "flat-intro", st("sup_intro")));
      body.appendChild(S.label(st("sup_amount")));

      var field = el("label", "sup-field");
      var input = el("input", "");
      input.setAttribute("inputmode", "numeric");
      input.setAttribute("placeholder", st("sup_ph"));
      input.setAttribute("aria-label", st("sup_amount"));
      field.appendChild(input);
      field.appendChild(el("span", "", "⭐ " + st("sup_stars")));
      body.appendChild(field);

      var busy = false;
      var thanks = el("p", "flat-intro");
      var pay = FX.button("big-pill", st("sup_btn"), function () {
        var stars = Number(digits(input.value));
        if (!stars || busy) return;
        var tg = window.Telegram && window.Telegram.WebApp;
        if (!tg || !tg.openInvoice) { FX.toast(st("sup_tg"), true); return; }
        busy = true;
        sync();
        FX.haptic();
        FX.api("/api/support-invoice", { method: "POST", body: { stars: Math.min(stars, 10000) } }).then(function (res) {
          if (res.status !== 200 || !res.data.link) { busy = false; sync(); FX.toast(st("sup_fail"), true); return; }
          tg.openInvoice(res.data.link, function (status) {
            busy = false;
            if (status === "paid") {
              input.value = "";
              thanks.textContent = st("sup_done") + " ♥";
              FX.toast(st("sup_done"));
              FX.haptic();
            } else if (status === "failed") FX.toast(st("sup_fail"), true);
            sync();
          });
        }).catch(function () { busy = false; sync(); FX.toast(I18N.t("err_network"), true); });
      });

      function sync() {
        var n = Number(digits(input.value));
        pay.disabled = busy || !n;
        pay.textContent = n ? st("sup_btn_n").replace("{n}", String(Math.min(n, 10000))) : st("sup_btn");
      }
      input.addEventListener("input", function () {
        var n = digits(input.value);
        if (Number(n) > 10000) n = "10000";
        input.value = n;
        sync();
      });
      sync();

      body.appendChild(pay);
      body.appendChild(el("p", "pill-note", st("sup_note")));
      body.appendChild(thanks);
      body.appendChild(S.label(st("sup_thanks_head")));
      body.appendChild(item(st("sup_badge"), st("sup_badge_d")));
      body.appendChild(item(st("sup_name"), st("sup_name_d")));
      body.appendChild(item(st("sup_color"), st("sup_color_d"), true, false));
      body.appendChild(FX.button("big-pill", st("sup_see"), function () { FX.haptic(); openFamily(); }));
    });
  }

  function people(body, title, list) {
    body.appendChild(S.label(title));
    var box = el("div", "sp-list");
    list.forEach(function (p) {
      var row = FX.personRow(p);
      if (p.relation === "self") {
        var b = row.querySelector(".rel");
        if (b) b.remove();
      }
      box.appendChild(row);
    });
    body.appendChild(box);
  }

  function openFamily() {
    S.page(st("m_family"), function (body) {
      body.appendChild(el("p", "flat-intro", st("fam_intro")));
      var wait = FX.msg(I18N.t("searching"));
      body.appendChild(wait);
      FX.api("/api/family").then(function (res) {
        wait.remove();
        if (res.status !== 200) { body.appendChild(FX.msg(I18N.t("err_network"), true)); return; }
        if (res.data.maker) people(body, st("fam_maker"), [res.data.maker]);
        if (res.data.supporters.length) people(body, st("fam_supporters"), res.data.supporters);
        else body.appendChild(FX.button("big-pill", st("fam_empty"), function () { FX.haptic(); openSupport(); }));
      }).catch(function () {
        wait.remove();
        body.appendChild(FX.msg(I18N.t("err_network"), true));
      });
    });
  }

  FX.settingsItems.family = { open: openFamily };
  FX.settingsItems.support = { open: openSupport };
})();
