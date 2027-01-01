// Settings pages, new look: Privacy, Notifications, Language, About.
// Needs settings.js (FX.set). It replaces the old Privacy and Notifications pages with the new design,
// talking to the same endpoints (/api/privacy and /api/notif-prefs), so nothing changes in how they work.
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !FX.set || !window.I18N) return;
  var S = FX.set;
  var el = FX.el;
  var st = S.st;

  S.addStrings({
  "en": {
    "p_title": "Privacy",
    "p_private": "Private profile",
    "p_activity": "Show my activity to followers",
    "p_adv": "Advanced",
    "p_note1": "People must send a request to follow you. Your Public lists stay open through their links.",
    "p_note2": "The numbers stay visible. Only the lists are hidden when this is off.",
    "p_done": "Done. People now need to send a request to see your lists and activity.",
    "nf_title": "Notifications",
    "nf_app": "In app",
    "nf_bot": "Bot",
    "nf_reply": "Replies",
    "nf_like": "Likes",
    "nf_follow": "New followers",
    "nf_list_follow": "List followers",
    "nf_bot_h": "Bot messages",
    "nf_bot_all": "Send to bot chat",
    "nf_note": "Replies and likes on your comments, new followers and requests, and people who follow your lists.",
    "p_byid": "Find my Public lists by ID",
    "p_byid_note": "Anyone who types your Flicksy ID after @flicksyrobot can send your Public lists. A private profile is never found this way.",
    "nf_bot_all_s": "Turn off to stop all bot messages",
    "nf_fail": "Couldn't save. Try again.",
    "nf_unavail": "Notification settings aren't available yet.",
    "p_user": "Show my Telegram username",
    "p_follows": "Show followers and following",
    "l_app": "App Language",
    "l_titles": "Title Translation",
    "l_understand": "Languages You Understand",
    "l_comments": "Comments",
    "l_auto": "Auto-translate comments",
    "a_story_h": "Our story",
    "a_story": "Flicksy is a place to keep track of the movies and series you watch, and to talk about them with the people you know. Watching is better together, but the conversation gets lost — Flicksy puts tracking, lists and conversation in one calm place.",
    "a_full": "Read the full story",
    "a_sources": "Data sources",
    "a_tmdb": "Show and movie data is provided by TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.",
    "a_version": "Version"
  },
  "fa": {
    "p_title": "حریم خصوصی",
    "p_private": "پروفایل خصوصی",
    "p_activity": "نمایش فعالیت‌هایم به دنبال‌کننده‌ها",
    "p_adv": "پیشرفته",
    "p_note1": "دیگران باید درخواست بدهند تا تو را دنبال کنند. لیست‌های عمومی‌ات با لینکشان باز می‌مانند.",
    "p_note2": "تعدادها همیشه دیده می‌شود. وقتی خاموش باشد فقط لیست‌ها پنهان می‌شوند.",
    "p_done": "انجام شد. حالا دیگران برای دیدن لیست‌ها و فعالیت‌هایت باید درخواست دنبال کردن بدهند.",
    "nf_title": "اعلان‌ها",
    "nf_app": "در اپ",
    "nf_bot": "ربات",
    "nf_reply": "پاسخ‌ها",
    "nf_like": "لایک‌ها",
    "nf_follow": "دنبال‌کننده‌ی جدید",
    "nf_list_follow": "دنبال‌کننده‌ی لیست",
    "nf_bot_h": "پیام‌های ربات",
    "nf_bot_all": "ارسال به چت ربات",
    "nf_note": "پاسخ و لایک نظرهایت، دنبال‌کننده‌ها و درخواست‌های جدید، و کسانی که لیستت را دنبال می‌کنند.",
    "p_byid": "پیدا شدن لیست‌های عمومی با آیدی",
    "p_byid_note": "هر کس آیدی Flicksy تو را بعد از @flicksyrobot بنویسد، می‌تواند لیست‌های عمومی‌ات را بفرستد. پروفایل خصوصی این‌طور پیدا نمی‌شود.",
    "nf_bot_all_s": "خاموش کنی هیچ پیامی به ربات نمی‌آید",
    "nf_fail": "ذخیره نشد. دوباره تلاش کن.",
    "nf_unavail": "تنظیمات اعلان هنوز فعال نشده است.",
    "p_user": "نمایش یوزرنیم تلگرامم",
    "p_follows": "نمایش فالورها و فالووینگ‌ها",
    "l_app": "زبان برنامه",
    "l_titles": "ترجمه‌ی عنوان‌ها",
    "l_understand": "زبان‌هایی که می‌فهمی",
    "l_comments": "کامنت‌ها",
    "l_auto": "ترجمه‌ی خودکار کامنت‌ها",
    "a_story_h": "داستان ما",
    "a_story": "Flicksy جاییه برای نگه‌داشتن حساب فیلم‌ها و سریال‌هایی که می‌بینی و حرف زدن درباره‌شون با آدم‌هایی که می‌شناسی. تماشا کنار هم بهتره، ولی گفتگو گم می‌شه — Flicksy ثبت، لیست‌ها و گفتگو رو توی یک جای آروم کنار هم می‌ذاره.",
    "a_full": "خوندن کل داستان",
    "a_sources": "منابع داده",
    "a_tmdb": "اطلاعات فیلم‌ها و سریال‌ها از TMDB میاد. این محصول از API سایت TMDB استفاده می‌کنه ولی تأیید یا گواهی TMDB رو نداره.",
    "a_version": "نسخه"
  },
  "ar": {
    "p_title": "الخصوصية",
    "p_private": "ملف خاص",
    "p_activity": "عرض نشاطي للمتابعين",
    "p_adv": "متقدم",
    "p_note1": "على الآخرين إرسال طلب لمتابعتك. تبقى قوائمك العامة مفتوحة عبر روابطها.",
    "p_note2": "تبقى الأرقام ظاهرة. تُخفى القوائم فقط عند إيقاف هذا الخيار.",
    "p_done": "تم. على الآخرين الآن إرسال طلب متابعة لرؤية قوائمك ونشاطك.",
    "nf_title": "الإشعارات",
    "nf_app": "في التطبيق",
    "nf_bot": "البوت",
    "nf_reply": "الردود",
    "nf_like": "الإعجابات",
    "nf_follow": "متابعون جدد",
    "nf_list_follow": "متابعو القوائم",
    "nf_bot_h": "رسائل البوت",
    "nf_bot_all": "الإرسال إلى محادثة البوت",
    "nf_note": "الردود والإعجابات على تعليقاتك، والمتابعون والطلبات الجديدة، ومن يتابع قوائمك.",
    "p_byid": "العثور على قوائمي العامة بالمعرّف",
    "p_byid_note": "من يكتب معرّف Flicksy الخاص بك بعد ‎@flicksyrobot يستطيع إرسال قوائمك العامة. الملف الخاص لا يمكن العثور عليه هكذا.",
    "nf_bot_all_s": "أوقفه لإيقاف كل رسائل البوت",
    "nf_fail": "تعذّر الحفظ. حاول مجدداً.",
    "nf_unavail": "إعدادات الإشعارات غير متاحة بعد.",
    "p_user": "إظهار اسم المستخدم في تيليجرام",
    "p_follows": "إظهار المتابعين ومن أتابعهم",
    "l_app": "لغة التطبيق",
    "l_titles": "ترجمة العناوين",
    "l_understand": "اللغات التي تفهمها",
    "l_comments": "التعليقات",
    "l_auto": "ترجمة التعليقات تلقائيًا",
    "a_story_h": "قصتنا",
    "a_story": "Flicksy مكان لتتبّع الأفلام والمسلسلات التي تشاهدها والتحدث عنها مع من تعرفهم. المشاهدة أجمل معًا، لكن الحديث يضيع — يجمع Flicksy التتبّع والقوائم والنقاش في مكان هادئ واحد.",
    "a_full": "اقرأ القصة كاملة",
    "a_sources": "مصادر البيانات",
    "a_tmdb": "بيانات الأفلام والمسلسلات مقدّمة من TMDB. يستخدم هذا المنتج واجهة TMDB البرمجية لكنه غير معتمد أو مصدّق من TMDB.",
    "a_version": "الإصدار"
  },
  "tr": {
    "p_title": "Gizlilik",
    "p_private": "Gizli profil",
    "p_activity": "Etkinliklerimi takipçilere göster",
    "p_adv": "Gelişmiş",
    "p_note1": "Seni takip etmek için istek göndermeleri gerekir. Herkese açık listelerin bağlantılarıyla açık kalır.",
    "p_note2": "Sayılar görünür kalır. Kapalıyken yalnızca listeler gizlenir.",
    "p_done": "Tamam. Listelerini ve etkinliğini görmek için artık takip isteği göndermeleri gerekiyor.",
    "nf_title": "Bildirimler",
    "nf_app": "Uygulamada",
    "nf_bot": "Bot",
    "nf_reply": "Yanıtlar",
    "nf_like": "Beğeniler",
    "nf_follow": "Yeni takipçiler",
    "nf_list_follow": "Liste takipçileri",
    "nf_bot_h": "Bot mesajları",
    "nf_bot_all": "Bot sohbetine gönder",
    "nf_note": "Yorumlarına gelen yanıt ve beğeniler, yeni takipçiler ve istekler, listelerini takip edenler.",
    "p_byid": "Listelerim kimlikle bulunsun",
    "p_byid_note": "@flicksyrobot'tan sonra Flicksy kimliğini yazan herkes herkese açık listelerini gönderebilir. Gizli profil bu yolla bulunmaz.",
    "nf_bot_all_s": "Tüm bot mesajlarını durdurmak için kapat",
    "nf_fail": "Kaydedilemedi. Tekrar dene.",
    "nf_unavail": "Bildirim ayarları henüz kullanılamıyor.",
    "p_user": "Telegram kullanıcı adımı göster",
    "p_follows": "Takipçileri ve takip edilenleri göster",
    "l_app": "Uygulama dili",
    "l_titles": "Başlık çevirisi",
    "l_understand": "Anladığın diller",
    "l_comments": "Yorumlar",
    "l_auto": "Yorumları otomatik çevir",
    "a_story_h": "Hikâyemiz",
    "a_story": "Flicksy, izlediğin film ve dizileri takip etmek ve onlar hakkında tanıdıklarınla konuşmak için bir yer. Birlikte izlemek daha güzel, ama sohbet kaybolup gidiyor — Flicksy takibi, listeleri ve sohbeti tek bir sakin yerde buluşturuyor.",
    "a_full": "Hikâyenin tamamını oku",
    "a_sources": "Veri kaynakları",
    "a_tmdb": "Dizi ve film verileri TMDB tarafından sağlanır. Bu ürün TMDB API'sini kullanır ancak TMDB tarafından onaylanmamış veya sertifikalandırılmamıştır.",
    "a_version": "Sürüm"
  },
  "ru": {
    "p_title": "Приватность",
    "p_private": "Закрытый профиль",
    "p_activity": "Показывать мою активность подписчикам",
    "p_adv": "Дополнительно",
    "p_note1": "Чтобы подписаться на тебя, нужно отправить запрос. Публичные списки остаются доступными по ссылкам.",
    "p_note2": "Числа остаются видны. При выключении скрыты только списки.",
    "p_done": "Готово. Чтобы увидеть твои списки и активность, нужно отправить запрос на подписку.",
    "nf_title": "Уведомления",
    "nf_app": "В приложении",
    "nf_bot": "Бот",
    "nf_reply": "Ответы",
    "nf_like": "Лайки",
    "nf_follow": "Новые подписчики",
    "nf_list_follow": "Подписчики списков",
    "nf_bot_h": "Сообщения бота",
    "nf_bot_all": "Присылать в чат с ботом",
    "nf_note": "Ответы и лайки к твоим комментариям, новые подписчики и запросы, подписки на твои списки.",
    "p_byid": "Находить мои списки по ID",
    "p_byid_note": "Тот, кто напишет твой Flicksy ID после @flicksyrobot, сможет отправить твои публичные списки. Закрытый профиль так не найти.",
    "nf_bot_all_s": "Выключи, чтобы бот ничего не присылал",
    "nf_fail": "Не удалось сохранить. Попробуй ещё раз.",
    "nf_unavail": "Настройки уведомлений пока недоступны.",
    "p_user": "Показывать мой username в Telegram",
    "p_follows": "Показывать подписчиков и подписки",
    "l_app": "Язык приложения",
    "l_titles": "Перевод названий",
    "l_understand": "Языки, которые ты понимаешь",
    "l_comments": "Комментарии",
    "l_auto": "Автоперевод комментариев",
    "a_story_h": "Наша история",
    "a_story": "Flicksy — место, где можно вести учёт фильмов и сериалов, которые ты смотришь, и обсуждать их со знакомыми. Смотреть вместе лучше, но разговор теряется — Flicksy собирает учёт, списки и обсуждения в одном спокойном месте.",
    "a_full": "Читать всю историю",
    "a_sources": "Источники данных",
    "a_tmdb": "Данные о фильмах и сериалах предоставлены TMDB. Этот продукт использует API TMDB, но не одобрен и не сертифицирован TMDB.",
    "a_version": "Версия"
  },
  "es": {
    "p_title": "Privacidad",
    "p_private": "Perfil privado",
    "p_activity": "Mostrar mi actividad a mis seguidores",
    "p_adv": "Avanzado",
    "p_note1": "Hay que enviar una solicitud para seguirte. Tus listas públicas siguen abiertas con sus enlaces.",
    "p_note2": "Los números siguen visibles. Si se apaga, solo se ocultan las listas.",
    "p_done": "Listo. Ahora deben enviar una solicitud de seguimiento para ver tus listas y tu actividad.",
    "nf_title": "Notificaciones",
    "nf_app": "En la app",
    "nf_bot": "Bot",
    "nf_reply": "Respuestas",
    "nf_like": "Me gusta",
    "nf_follow": "Nuevos seguidores",
    "nf_list_follow": "Seguidores de listas",
    "nf_bot_h": "Mensajes del bot",
    "nf_bot_all": "Enviar al chat del bot",
    "nf_note": "Respuestas y me gusta en tus comentarios, nuevos seguidores y solicitudes, y quienes siguen tus listas.",
    "p_byid": "Encontrar mis listas por ID",
    "p_byid_note": "Quien escriba tu ID de Flicksy después de @flicksyrobot puede enviar tus listas públicas. Un perfil privado nunca aparece así.",
    "nf_bot_all_s": "Desactívalo para parar todos los mensajes del bot",
    "nf_fail": "No se pudo guardar. Inténtalo de nuevo.",
    "nf_unavail": "Los ajustes de notificaciones aún no están disponibles.",
    "p_user": "Mostrar mi usuario de Telegram",
    "p_follows": "Mostrar seguidores y seguidos",
    "l_app": "Idioma de la app",
    "l_titles": "Traducción de títulos",
    "l_understand": "Idiomas que entiendes",
    "l_comments": "Comentarios",
    "l_auto": "Traducir comentarios automáticamente",
    "a_story_h": "Nuestra historia",
    "a_story": "Flicksy es un lugar para llevar el registro de las películas y series que ves y hablar de ellas con las personas que conoces. Ver juntos es mejor, pero la conversación se pierde: Flicksy reúne seguimiento, listas y conversación en un solo lugar tranquilo.",
    "a_full": "Leer la historia completa",
    "a_sources": "Fuentes de datos",
    "a_tmdb": "Los datos de series y películas los proporciona TMDB. Este producto usa la API de TMDB pero no está respaldado ni certificado por TMDB.",
    "a_version": "Versión"
  },
  "fr": {
    "p_title": "Confidentialité",
    "p_private": "Profil privé",
    "p_activity": "Montrer mon activité à mes abonnés",
    "p_adv": "Avancé",
    "p_note1": "Il faut envoyer une demande pour te suivre. Tes listes publiques restent ouvertes via leurs liens.",
    "p_note2": "Les nombres restent visibles. Désactivé, seules les listes sont masquées.",
    "p_done": "C'est fait. Il faut désormais envoyer une demande pour voir tes listes et ton activité.",
    "nf_title": "Notifications",
    "nf_app": "Dans l'appli",
    "nf_bot": "Bot",
    "nf_reply": "Réponses",
    "nf_like": "J'aime",
    "nf_follow": "Nouveaux abonnés",
    "nf_list_follow": "Abonnés aux listes",
    "nf_bot_h": "Messages du bot",
    "nf_bot_all": "Envoyer au chat du bot",
    "nf_note": "Réponses et j’aime sur tes commentaires, nouveaux abonnés et demandes, et personnes qui suivent tes listes.",
    "p_byid": "Trouver mes listes par ID",
    "p_byid_note": "Toute personne qui écrit ton ID Flicksy après @flicksyrobot peut envoyer tes listes publiques. Un profil privé reste introuvable ainsi.",
    "nf_bot_all_s": "Désactive pour arrêter tous les messages du bot",
    "nf_fail": "Impossible d'enregistrer. Réessaie.",
    "nf_unavail": "Les réglages de notifications ne sont pas encore disponibles.",
    "p_user": "Afficher mon nom d'utilisateur Telegram",
    "p_follows": "Afficher abonnés et abonnements",
    "l_app": "Langue de l'app",
    "l_titles": "Traduction des titres",
    "l_understand": "Langues que tu comprends",
    "l_comments": "Commentaires",
    "l_auto": "Traduire les commentaires automatiquement",
    "a_story_h": "Notre histoire",
    "a_story": "Flicksy est un endroit pour suivre les films et séries que tu regardes et en parler avec les gens que tu connais. Regarder ensemble, c'est mieux, mais la conversation se perd — Flicksy réunit suivi, listes et discussion dans un seul endroit calme.",
    "a_full": "Lire toute l'histoire",
    "a_sources": "Sources de données",
    "a_tmdb": "Les données sur les séries et films sont fournies par TMDB. Ce produit utilise l'API TMDB mais n'est ni approuvé ni certifié par TMDB.",
    "a_version": "Version"
  },
  "de": {
    "p_title": "Datenschutz",
    "p_private": "Privates Profil",
    "p_activity": "Meine Aktivität für Follower zeigen",
    "p_adv": "Erweitert",
    "p_note1": "Wer dir folgen will, muss eine Anfrage senden. Deine öffentlichen Listen bleiben über ihre Links offen.",
    "p_note2": "Die Zahlen bleiben sichtbar. Ausgeschaltet sind nur die Listen verborgen.",
    "p_done": "Erledigt. Zum Ansehen deiner Listen und Aktivität ist jetzt eine Anfrage nötig.",
    "nf_title": "Benachrichtigungen",
    "nf_app": "In der App",
    "nf_bot": "Bot",
    "nf_reply": "Antworten",
    "nf_like": "Likes",
    "nf_follow": "Neue Follower",
    "nf_list_follow": "Listen-Follower",
    "nf_bot_h": "Bot-Nachrichten",
    "nf_bot_all": "An den Bot-Chat senden",
    "nf_note": "Antworten und Likes zu deinen Kommentaren, neue Follower und Anfragen sowie Follower deiner Listen.",
    "p_byid": "Meine Listen per ID finden",
    "p_byid_note": "Wer deine Flicksy-ID nach @flicksyrobot schreibt, kann deine öffentlichen Listen senden. Ein privates Profil wird so nie gefunden.",
    "nf_bot_all_s": "Ausschalten, um alle Bot-Nachrichten zu stoppen",
    "nf_fail": "Speichern fehlgeschlagen. Versuch es nochmal.",
    "nf_unavail": "Die Benachrichtigungseinstellungen sind noch nicht verfügbar.",
    "p_user": "Meinen Telegram-Benutzernamen zeigen",
    "p_follows": "Follower und Gefolgte zeigen",
    "l_app": "App-Sprache",
    "l_titles": "Titelübersetzung",
    "l_understand": "Sprachen, die du verstehst",
    "l_comments": "Kommentare",
    "l_auto": "Kommentare automatisch übersetzen",
    "a_story_h": "Unsere Geschichte",
    "a_story": "Flicksy ist ein Ort, um die Filme und Serien festzuhalten, die du schaust, und mit Menschen, die du kennst, darüber zu sprechen. Zusammen schauen ist schöner, aber das Gespräch geht verloren — Flicksy bringt Tracking, Listen und Gespräche an einem ruhigen Ort zusammen.",
    "a_full": "Ganze Geschichte lesen",
    "a_sources": "Datenquellen",
    "a_tmdb": "Serien- und Filmdaten stammen von TMDB. Dieses Produkt nutzt die TMDB-API, wird aber von TMDB weder unterstützt noch zertifiziert.",
    "a_version": "Version"
  }
});

  var NATIVE = {"en": "English", "fa": "Persian", "ar": "Arabic", "tr": "Turkish", "ru": "Russian", "es": "Spanish", "fr": "French", "de": "German"};
  var CHIPS = {"en": "E", "fa": "ف", "ar": "ا", "tr": "T", "ru": "Р", "es": "E", "fr": "F", "de": "D"};

  function netErr() { return I18N.t("err_network"); }

  // ---------- Privacy ----------
  function openPrivacy(me) {
    S.page(st("p_title"), function (body) {
      var box = el("div");
      body.appendChild(box);
      box.appendChild(FX.msg(I18N.t("loading")));

      FX.api("/api/privacy").then(function (res) {
        FX.clear(box);
        if (res.status !== 200) { box.appendChild(FX.msg(netErr(), true)); return; }
        var state = res.data;
        var saving = false;

        function item(label, get, body2, isPrivate) {
          var control = S.sw(get(), function (next, undo) {
            if (saving) { undo(); return; }
            saving = true;
            FX.api("/api/privacy", { method: "PUT", body: body2(next) }).then(function (res2) {
              saving = false;
              if (res2.status !== 200) { undo(); FX.toast(netErr(), true); return; }
              state = res2.data;
              if (me) {
                me.is_private = state.is_private ? 1 : 0;
                me.activity_visible = state.activity_visible ? 1 : 0;
                me.inline_hidden = state.inline_hidden ? 1 : 0;
                me.username_visible = state.username_visible ? 1 : 0;
                me.follows_visible = state.follows_visible === false ? 0 : 1;
              }
              if (isPrivate && state.is_private) FX.toast(st("p_done"));
            }).catch(function () { saving = false; undo(); FX.toast(netErr(), true); });
          }, label);
          return S.row({ label: label, control: control });
        }

        var main = S.group("inner");
        main.appendChild(item(st("p_private"), function () { return !!state.is_private; }, function (n) { return { is_private: n }; }, true));
        main.appendChild(item(st("p_activity"), function () { return !!state.activity_visible; }, function (n) { return { activity_visible: n }; }));
        main.appendChild(item(st("p_user"), function () { return !!state.username_visible; }, function (n) { return { username_visible: n }; }));
        box.appendChild(main);
        box.appendChild(S.note(st("p_note1")));

        box.appendChild(S.label(st("p_adv")));
        var adv = S.group("inner");
        adv.appendChild(item(st("p_follows"), function () { return state.follows_visible !== false; }, function (n) { return { follows_visible: n }; }));
        box.appendChild(adv);
        box.appendChild(S.note(st("p_note2")));

        // Public lists by Flicksy ID (inline mode). The server stores the opposite: inline_hidden.
        var byId = S.group("inner");
        byId.style.marginTop = "10px";
        byId.appendChild(item(st("p_byid"), function () { return !state.inline_hidden; }, function (n) { return { inline_hidden: !n }; }));
        box.appendChild(byId);
        box.appendChild(S.note(st("p_byid_note")));
      }).catch(function () {
        FX.clear(box);
        box.appendChild(FX.msg(netErr(), true));
      });
    });
  }

  // ---------- Notifications ----------
  var ROWS = [["reply", "nf_reply"], ["like", "nf_like"], ["follow", "nf_follow"], ["list_follow", "nf_list_follow"]];

  function saveNotif(patch, undo) {
    FX.api("/api/notif-prefs", { method: "PUT", body: patch }).then(function (res) {
      if (res.status !== 200) {
        undo();
        FX.toast(res.status === 503 ? st("nf_unavail") : st("nf_fail"), true);
      }
    }).catch(function () { undo(); FX.toast(st("nf_fail"), true); });
  }

  function notifRow(title, cells) {
    var row = el("div", "notif-row");
    var tx = el("span", "tx");
    tx.appendChild(el("span", "tt", title));
    row.appendChild(tx);
    var cols = el("span", "notif-cols");
    cells.forEach(function (c) {
      var col = el("span", "col");
      if (c) col.appendChild(c);
      cols.appendChild(col);
    });
    row.appendChild(cols);
    return row;
  }

  function openNotifs() {
    S.page(st("nf_title"), function (body) {
      var box = el("div");
      body.appendChild(box);
      box.appendChild(FX.msg(I18N.t("loading")));

      FX.api("/api/notif-prefs").then(function (res) {
        FX.clear(box);
        if (res.status !== 200) { box.appendChild(FX.msg(st("nf_fail"), true)); return; }
        var p = res.data;

        var head = el("div", "notif-head");
        head.appendChild(el("span", "tx"));
        var hc = el("span", "notif-cols");
        hc.appendChild(el("span", "col", st("nf_app")));
        hc.appendChild(el("span", "col", st("nf_bot")));
        head.appendChild(hc);
        box.appendChild(head);

        function flip(key, title) {
          return S.sw(!!p[key], function (v, undo) {
            var o = {};
            o[key] = v;
            p[key] = v;
            saveNotif(o, function () { p[key] = !v; undo(); });
          }, title);
        }

        var main = S.group("notif-card");
        ROWS.forEach(function (r) {
          main.appendChild(notifRow(st(r[1]), [flip(r[0] + "_app", st(r[1])), flip(r[0] + "_bot", st(r[1]))]));
        });
        box.appendChild(main);
        box.appendChild(S.note(st("nf_note")));

        box.appendChild(S.label(st("nf_bot_h")));
        var bot = S.group("notif-card");
        bot.appendChild(notifRow(st("nf_bot_all"), [null, flip("bot_all", st("nf_bot_all"))]));
        box.appendChild(bot);
        box.appendChild(S.note(st("nf_bot_all_s")));
      }).catch(function () { FX.clear(box); box.appendChild(FX.msg(st("nf_fail"), true)); });
    });
  }

  // ---------- Language ----------
  function openAppLanguage() {
    if (!FX.setLanguage) { FX.openLanguage(); return; }
    S.page(st("l_app"), function (body) {
      var list = S.group();
      I18N.languages.forEach(function (l) {
        var active = l.code === I18N.lang;
        var r = FX.button("row", null, function () { FX.haptic(); FX.setLanguage(l.code); });
        var chip = el("span", "sico", CHIPS[l.code] || l.name.charAt(0));
        r.appendChild(chip);
        var tx = el("span", "tx");
        tx.appendChild(el("span", "tt", l.name));
        if (NATIVE[l.code] && NATIVE[l.code] !== l.name) {
          tx.appendChild(document.createTextNode(" "));
          tx.appendChild(el("span", "lang-native", NATIVE[l.code]));
        }
        r.appendChild(tx);
        var ck = el("span", "s-check" + (active ? "" : " off"));
        ck.innerHTML = S.CHECK;
        r.appendChild(ck);
        list.appendChild(r);
      });
      body.appendChild(list);
      body.appendChild(S.note(I18N.t("lang_note")));
    });
  }

  function openLanguageHub() {
    S.page(I18N.t("language"), function (body) {
      var g = S.group("inner");
      g.appendChild(S.row({ label: st("l_app"), value: FX.languageName(), onTap: openAppLanguage }));
      g.appendChild(S.row({ label: st("l_titles"), soon: true, onTap: S.soonToast }));
      g.appendChild(S.row({ label: st("l_understand"), soon: true, onTap: S.soonToast }));
      body.appendChild(g);
      body.appendChild(S.label(st("l_comments")));
      var c = S.group("inner");
      c.appendChild(S.row({ label: st("l_auto"), soon: true, onTap: S.soonToast }));
      body.appendChild(c);
    });
  }

  // ---------- About ----------
  var APP_VERSION = "1.0.0";

  function openAbout() {
    S.page(I18N.t("about"), function (body) {
      body.appendChild(S.label(st("a_story_h")));
      var g = S.group("inner big");
      var card = el("div", "story-card");
      card.appendChild(el("p", "", st("a_story")));
      g.appendChild(card);
      g.appendChild(S.row({ label: st("a_full"), onTap: function () { S.openLink("https://flicksy.cv/story.html"); } }));
      body.appendChild(g);

      body.appendChild(S.label(st("a_sources")));
      var d = S.group("inner big");
      var tm = S.row({ label: "TMDB", onTap: function () { S.openLink("https://www.themoviedb.org/"); } });
      var tt = tm.querySelector(".tt");
      tt.textContent = "";
      var logo = el("img", "s-tmdb");
      logo.src = "/tmdb-logo.svg";
      logo.alt = "TMDB";
      tt.appendChild(logo);
      d.appendChild(tm);
      body.appendChild(d);
      body.appendChild(S.note(st("a_tmdb")));

      var v = S.group("inner big");
      v.style.marginTop = "18px";
      v.appendChild(S.row({ label: st("a_version"), value: APP_VERSION, ltr: true }));
      body.appendChild(v);
    });
  }

  // ---------- hook everything into the menu ----------
  FX.settingsItems.privacy = { label: function () { return st("p_title"); }, open: openPrivacy };
  FX.settingsItems.notifs = { label: function () { return st("nf_title"); }, open: openNotifs };
  S.languageHub = openLanguageHub;
  S.aboutPage = openAbout;
})();
