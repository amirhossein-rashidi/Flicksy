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

  // All 8 languages (en, fa, ar, tr, ru, es, fr, de). The Arabic, Turkish, Russian, Spanish, French and German texts were
  // written without a native check: have a native speaker look at them when possible.
  S.addStrings({
    "en": {
      "im_tv": "From TV Time",
      "im_tv_m": "Data export (ZIP or CSV files)",
      "im_tv_d": "Watched titles with dates, your watchlist and your movie ratings.",
      "im_tr": "From another tracker",
      "im_tr_m": "IMDb · Letterboxd · Bingers · other CSV",
      "im_tr_d": "Dates, ratings, watchlist and lists, depending on the file. Any CSV with a title or IMDb ID column works too.",
      "im_fx": "From a Flicksy backup",
      "im_fx_m": ".json file",
      "im_fx_d": "Brings back your library, episodes, ratings, moods and lists.",
      "im_choose": "Choose export file",
      "im_choose_n": "ZIP, CSV or JSON. Not sure which? Choose it anyway, we'll check it. Nothing you already have is deleted.",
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
      "im_tv": "از TV Time",
      "im_tv_m": "خروجی دیتا (ZIP یا فایل‌های CSV)",
      "im_tv_d": "عنوان‌هایی که دیدی با تاریخ، واچ‌لیستت و امتیاز فیلم‌ها.",
      "im_tr": "از یک ترکر دیگه",
      "im_tr_m": "IMDb · Letterboxd · Bingers · CSV دیگه",
      "im_tr_d": "بسته به فایل: تاریخ، امتیاز، واچ‌لیست و لیست‌ها. هر CSV که ستون اسم یا IMDb ID داشته باشه هم جواب می‌ده.",
      "im_fx": "از بکاپ Flicksy",
      "im_fx_m": "فایل .json",
      "im_fx_d": "لایبرری، اپیزودها، امتیازها، حس‌وحال‌ها و لیست‌هات برمی‌گرده.",
      "im_choose": "انتخاب فایل",
      "im_choose_n": "ZIP، CSV یا JSON. مطمئن نیستی؟ همین رو انتخاب کن، خودمون بررسیش می‌کنیم. چیزی از اطلاعات فعلیت پاک نمی‌شه.",
      "im_link": "افزودن عنوان با لینک",
      "ex_intro": "سریال‌ها، فیلم‌ها، سابقه‌ی تماشا، امتیازها و لیست‌هات رو برای بردن به اپ‌های دیگه آماده می‌کنیم. دو تا فایل توی چتت با ربات میاد.",
      "ex_csv_d": "فیلم‌ها، سریال‌ها و هر قسمتی که دیدی، با شناسه‌ی TMDB و IMDb، تاریخ، امتیاز و لیست‌ها. ستون‌های فیلم‌ها همون اسم‌های Letterboxd رو دارن، پس مستقیم اونجا آپلود می‌شه (اونجا فقط فیلم‌ها وارد می‌شن).",
      "ex_json_d": "همه‌چیز توی یه فایل، برای برگردوندن به فلیکسی.",
      "ex_note": "فایل‌ها توی چتت با ربات فرستاده می‌شن.",
      "ex_busy": "دارم می‌فرستم…",
      "ex_done": "فرستاده شد! چتت با ربات رو ببین.",
      "ex_wait": "همین الان اکسپورت گرفتی. فایل‌ها توی چتت با رباته. حدود {n} دقیقه‌ی دیگه می‌تونی دوباره بگیری.",
      "ex_fail": "فایل‌ها فرستاده نشد. چت ربات رو باز کن، Start رو بزن و دوباره امتحان کن."
    },
    "ar": {
      "im_tv": "من TV Time",
      "im_tv_m": "تصدير البيانات (ملفات ZIP أو CSV)",
      "im_tv_d": "العناوين التي شاهدتها مع التواريخ وقائمة المشاهدة وتقييمات الأفلام.",
      "im_tr": "من متتبّع آخر",
      "im_tr_m": "IMDb · Letterboxd · Bingers · ملف CSV آخر",
      "im_tr_d": "التواريخ والتقييمات وقائمة المشاهدة والقوائم، حسب محتوى الملف. وأي ملف CSV فيه عمود للعنوان أو IMDb ID يصلح أيضًا.",
      "im_fx": "من نسخة Flicksy الاحتياطية",
      "im_fx_m": "ملف ‎.json",
      "im_fx_d": "تعود مكتبتك وحلقاتك وتقييماتك ومزاجاتك وقوائمك.",
      "im_choose": "اختيار الملف",
      "im_choose_n": "ZIP أو CSV أو JSON. لست متأكدًا؟ اخترْه وسنفحصه لك. لن يُحذف شيء مما لديك.",
      "im_link": "إضافة عناوين برابط",
      "ex_intro": "خذ مسلسلاتك وأفلامك وسجلّ المشاهدة والتقييمات والقوائم إلى تطبيقات أخرى. ستصلك ملفان في محادثتك مع البوت.",
      "ex_csv_d": "أفلامك ومسلسلاتك وكل حلقة شاهدتها، مع معرّفات TMDB وIMDb والتواريخ والتقييمات والقوائم. أعمدة الأفلام بأسماء Letterboxd نفسها، فيمكن رفعه هناك مباشرة (يستورد الأفلام فقط).",
      "ex_json_d": "كل شيء في ملف واحد، لاستعادته في Flicksy لاحقًا.",
      "ex_note": "تُرسل الملفات إلى محادثتك مع البوت.",
      "ex_busy": "جارٍ الإرسال…",
      "ex_done": "تم الإرسال! تحقق من محادثتك مع البوت.",
      "ex_wait": "صدّرتَ للتو. الملفات في محادثتك مع البوت. يمكنك التصدير مجددًا بعد حوالي {n} دقيقة.",
      "ex_fail": "تعذّر إرسال الملفات. افتح المحادثة مع البوت واضغط Start ثم حاول مرة أخرى."
    },
    "tr": {
      "im_tv": "TV Time'dan",
      "im_tv_m": "Veri dışa aktarımı (ZIP veya CSV dosyaları)",
      "im_tv_d": "İzlediğin yapımlar tarihleriyle, izleme listen ve film puanların.",
      "im_tr": "Başka bir takipçiden",
      "im_tr_m": "IMDb · Letterboxd · Bingers · başka CSV",
      "im_tr_d": "Dosyaya göre: tarihler, puanlar, izleme listesi ve listeler. Başlık veya IMDb ID sütunu olan her CSV de olur.",
      "im_fx": "Flicksy yedeğinden",
      "im_fx_m": ".json dosyası",
      "im_fx_d": "Kitaplığın, bölümlerin, puanların, ruh hallerin ve listelerin geri gelir.",
      "im_choose": "Dosya seç",
      "im_choose_n": "ZIP, CSV veya JSON. Emin değil misin? Yine de seç, senin için kontrol ederiz. Mevcut hiçbir şey silinmez.",
      "im_link": "Bağlantıyla yapım ekle",
      "ex_intro": "Dizilerini, filmlerini, geçmişini, puanlarını ve listelerini başka uygulamalara götür. Botla sohbetine iki dosya gelir.",
      "ex_csv_d": "Filmlerin, dizilerin ve izlediğin her bölüm; TMDB ve IMDb kimlikleri, tarihler, puanlar ve listelerle. Film sütunları Letterboxd'un kendi adlarını kullanır, yani doğrudan oraya yüklenir (yalnızca filmler aktarılır).",
      "ex_json_d": "Her şey tek dosyada, sonra Flicksy'ye geri yüklemek için.",
      "ex_note": "Dosyalar botla sohbetine gönderilir.",
      "ex_busy": "Gönderiliyor…",
      "ex_done": "Gönderildi! Botla sohbetine bak.",
      "ex_wait": "Az önce dışa aktardın. Dosyalar botla sohbetinde. Yaklaşık {n} dk sonra tekrar alabilirsin.",
      "ex_fail": "Dosyalar gönderilemedi. Botla sohbeti aç, Start'a bas ve tekrar dene."
    },
    "ru": {
      "im_tv": "Из TV Time",
      "im_tv_m": "Экспорт данных (ZIP или CSV)",
      "im_tv_d": "Просмотренное с датами, список «Хочу посмотреть» и оценки фильмов.",
      "im_tr": "Из другого трекера",
      "im_tr_m": "IMDb · Letterboxd · Bingers · другой CSV",
      "im_tr_d": "Даты, оценки, список «Хочу посмотреть» и списки — в зависимости от файла. Подойдёт и любой CSV со столбцом названия или IMDb ID.",
      "im_fx": "Из резервной копии Flicksy",
      "im_fx_m": "файл .json",
      "im_fx_d": "Вернутся библиотека, серии, оценки, настроения и списки.",
      "im_choose": "Выбрать файл",
      "im_choose_n": "ZIP, CSV или JSON. Не уверен? Всё равно выбери, мы проверим. Ничего из того, что у тебя есть, не удаляется.",
      "im_link": "Добавить по ссылке",
      "ex_intro": "Забери сериалы, фильмы, историю, оценки и списки в другие приложения. В чат с ботом придут два файла.",
      "ex_csv_d": "Твои фильмы, сериалы и каждая просмотренная серия — с ID TMDB и IMDb, датами, оценками и списками. Столбцы фильмов названы как в Letterboxd, поэтому файл загружается туда сразу (импортируются только фильмы).",
      "ex_json_d": "Всё в одном файле, чтобы позже восстановить в Flicksy.",
      "ex_note": "Файлы придут в твой чат с ботом.",
      "ex_busy": "Отправляю…",
      "ex_done": "Отправлено! Загляни в чат с ботом.",
      "ex_wait": "Ты только что делал экспорт. Файлы в чате с ботом. Повторить можно примерно через {n} мин.",
      "ex_fail": "Не получилось отправить файлы. Открой чат с ботом, нажми Start и попробуй снова."
    },
    "es": {
      "im_tv": "Desde TV Time",
      "im_tv_m": "Exportación de datos (archivos ZIP o CSV)",
      "im_tv_d": "Lo que viste con sus fechas, tu lista pendiente y tus valoraciones de películas.",
      "im_tr": "Desde otro tracker",
      "im_tr_m": "IMDb · Letterboxd · Bingers · otro CSV",
      "im_tr_d": "Fechas, valoraciones, lista pendiente y listas, según el archivo. Sirve también cualquier CSV con una columna de título o IMDb ID.",
      "im_fx": "Desde una copia de Flicksy",
      "im_fx_m": "archivo .json",
      "im_fx_d": "Recupera tu biblioteca, episodios, valoraciones, estados de ánimo y listas.",
      "im_choose": "Elegir archivo",
      "im_choose_n": "ZIP, CSV o JSON. ¿No estás seguro? Elígelo igualmente y lo revisamos. No se borra nada de lo que ya tienes.",
      "im_link": "Añadir títulos por enlace",
      "ex_intro": "Lleva tus series, películas, historial, valoraciones y listas a otras apps. Recibirás dos archivos en tu chat con el bot.",
      "ex_csv_d": "Tus películas, series y cada episodio que viste, con IDs de TMDB e IMDb, fechas, valoraciones y listas. Las columnas de películas usan los nombres de Letterboxd, así que se sube allí directamente (solo importa películas).",
      "ex_json_d": "Todo en un solo archivo, para restaurarlo en Flicksy más adelante.",
      "ex_note": "Los archivos se envían a tu chat con el bot.",
      "ex_busy": "Enviando…",
      "ex_done": "¡Enviado! Mira tu chat con el bot.",
      "ex_wait": "Acabas de exportar. Los archivos están en tu chat con el bot. Puedes volver a exportar en unos {n} min.",
      "ex_fail": "No se pudieron enviar los archivos. Abre el chat con el bot, pulsa Start e inténtalo de nuevo."
    },
    "fr": {
      "im_tv": "Depuis TV Time",
      "im_tv_m": "Export de données (fichiers ZIP ou CSV)",
      "im_tv_d": "Ce que tu as vu avec les dates, ta liste à voir et tes notes de films.",
      "im_tr": "Depuis un autre tracker",
      "im_tr_m": "IMDb · Letterboxd · Bingers · autre CSV",
      "im_tr_d": "Dates, notes, liste à voir et listes, selon le fichier. Un CSV avec une colonne titre ou IMDb ID fonctionne aussi.",
      "im_fx": "Depuis une sauvegarde Flicksy",
      "im_fx_m": "fichier .json",
      "im_fx_d": "Retrouve ta bibliothèque, tes épisodes, tes notes, tes humeurs et tes listes.",
      "im_choose": "Choisir le fichier",
      "im_choose_n": "ZIP, CSV ou JSON. Pas sûr ? Choisis-le quand même, on le vérifie. Rien de ce que tu as déjà n’est supprimé.",
      "im_link": "Ajouter des titres par lien",
      "ex_intro": "Emporte tes séries, films, historique, notes et listes vers d’autres applis. Tu reçois deux fichiers dans ta discussion avec le bot.",
      "ex_csv_d": "Tes films, séries et chaque épisode vu, avec les IDs TMDB et IMDb, les dates, les notes et les listes. Les colonnes des films reprennent les noms de Letterboxd : il s’importe donc directement là-bas (seuls les films sont importés).",
      "ex_json_d": "Tout dans un seul fichier, pour le restaurer plus tard dans Flicksy.",
      "ex_note": "Les fichiers sont envoyés dans ta discussion avec le bot.",
      "ex_busy": "Envoi…",
      "ex_done": "Envoyé ! Regarde ta discussion avec le bot.",
      "ex_wait": "Tu viens d’exporter. Les fichiers sont dans ta discussion avec le bot. Tu pourras réexporter dans environ {n} min.",
      "ex_fail": "Impossible d’envoyer les fichiers. Ouvre la discussion avec le bot, appuie sur Start et réessaie."
    },
    "de": {
      "im_tv": "Von TV Time",
      "im_tv_m": "Datenexport (ZIP- oder CSV-Dateien)",
      "im_tv_d": "Gesehenes mit Datum, deine Merkliste und deine Filmbewertungen.",
      "im_tr": "Von einem anderen Tracker",
      "im_tr_m": "IMDb · Letterboxd · Bingers · anderes CSV",
      "im_tr_d": "Je nach Datei: Daten, Bewertungen, Merkliste und Listen. Jedes CSV mit einer Titel- oder IMDb-ID-Spalte geht auch.",
      "im_fx": "Aus einem Flicksy-Backup",
      "im_fx_m": ".json-Datei",
      "im_fx_d": "Bringt deine Bibliothek, Episoden, Bewertungen, Stimmungen und Listen zurück.",
      "im_choose": "Datei auswählen",
      "im_choose_n": "ZIP, CSV oder JSON. Unsicher? Wähl sie trotzdem, wir prüfen sie. Nichts von dem, was du hast, wird gelöscht.",
      "im_link": "Titel per Link hinzufügen",
      "ex_intro": "Nimm deine Serien, Filme, Historie, Bewertungen und Listen in andere Apps mit. Du bekommst zwei Dateien in deinem Chat mit dem Bot.",
      "ex_csv_d": "Deine Filme, Serien und jede gesehene Episode, mit TMDB- und IMDb-IDs, Daten, Bewertungen und Listen. Die Filmspalten tragen die Namen von Letterboxd, daher lässt sich die Datei dort direkt hochladen (es werden nur Filme importiert).",
      "ex_json_d": "Alles in einer Datei, um es später in Flicksy wiederherzustellen.",
      "ex_note": "Die Dateien werden an deinen Chat mit dem Bot gesendet.",
      "ex_busy": "Wird gesendet …",
      "ex_done": "Gesendet! Schau in deinen Chat mit dem Bot.",
      "ex_wait": "Du hast gerade exportiert. Die Dateien sind in deinem Chat mit dem Bot. In etwa {n} Min. kannst du wieder exportieren.",
      "ex_fail": "Die Dateien konnten nicht gesendet werden. Öffne den Chat mit dem Bot, tippe auf Start und versuche es erneut."
    }
  });

  var SOURCES = ["tv", "tr", "fx"];

  function openImport() {
    S.page(st("m_import"), function (body) {
      SOURCES.forEach(function (k, i) {
        var item = el("div", "flat-item" + (i === SOURCES.length - 1 ? " last" : ""));
        item.appendChild(el("p", "ftitle", st("im_" + k)));
        var meta = st("im_" + k + "_m");
        if (meta) item.appendChild(el("p", "fmeta", meta));
        item.appendChild(el("p", "fdesc", st("im_" + k + "_d")));
        body.appendChild(item);
      });

      // the old backup page opens with the file chooser already showing; it reads, previews and imports
      var choose = FX.button("big-pill", st("im_choose"), function () {
        FX.haptic();
        if (FX.openBackup) FX.openBackup({ pick: true }); else S.soonToast();
      });
      body.appendChild(choose);
      var note = el("p", "pill-note", st("im_choose_n"));
      // two lines of text: line up with the rows above (start = left, or right in right-to-left languages) instead of centering
      note.style.textAlign = "start";
      note.style.margin = "10px 2px 0";
      body.appendChild(note);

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
