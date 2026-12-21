// Settings: Account and Edit profile pages. Email (with a code sent by email), birth year, country, gender,
// bio and social links are real and saved through /api/account. Edit profile shows the real profile header
// (tap it to change it). Characters and the profile photo are still previews (they show the "soon" toast).
// Needs settings.js (FX.set).
(function () {
  "use strict";

  var FX = window.FX;
  if (!FX || !FX.set || !window.I18N) return;
  var S = FX.set;
  var el = FX.el;
  var st = S.st;

  S.addStrings({
  "en": {
    "ac_title": "Account",
    "ac_connected": "Connected with Telegram",
    "ac_email": "Email",
    "ac_birth": "Birth year",
    "ac_country": "Country",
    "ac_gender": "Gender",
    "ac_woman": "Woman",
    "ac_man": "Man",
    "ac_other": "Other",
    "ac_identity": "Identity",
    "ac_fid": "Flicksy ID",
    "ac_tg": "Telegram",
    "ac_conn": "Connected",
    "ac_idnote": "Tap your Flicksy ID to copy it for friends. Your Telegram username is kept for search, so people can find you by it too.",
    "ac_delete": "Delete account",
    "ac_delnote": "Deleting your account permanently removes your watch history, lists and profile. This can't be undone.",
    "ac_deltitle": "Delete your account?",
    "ac_delbody": "Your watch history, lists and profile will be permanently removed. This can't be undone.",
    "ac_cancel": "Cancel",
    "ac_delbtn": "Delete",
    "ac_copied": "Copied",
    "ac_unset": "Not set",
    "pv_note": "Preview. Saving is coming soon.",
    "ep_title": "Edit profile",
    "ep_fromtg": "From Telegram",
    "ep_name": "Display name",
    "ep_handle": "Handle",
    "ep_lock": "Your name, handle and photo come from Telegram. Editing them here is coming soon.",
    "ep_bio": "Bio",
    "ep_bioph": "Tell people what you love watching…",
    "ep_social": "Social links",
    "ep_addlink": "Add link",
    "ep_alllinks": "All links added",
    "ep_chghead": "Change header",
    "ep_linksto": "Links to",
    "ep_example": "Example",
    "ep_socialnote": "Add the places people can find you. Only the links you fill in are shown.",
    "ep_showsoc": "Show social links on profile",
    "ep_chars": "My characters",
    "ep_charsnote": "Choose up to 3 characters that feel like you.",
    "ep_add": "Add",
    "ep_save": "Save changes",
    "ep_savenote": "Your bio and links appear on your public profile."
  },
  "fa": {
    "ac_title": "حساب کاربری",
    "ac_connected": "وصل‌شده با تلگرام",
    "ac_email": "ایمیل",
    "ac_birth": "سال تولد",
    "ac_country": "کشور",
    "ac_gender": "جنسیت",
    "ac_woman": "زن",
    "ac_man": "مرد",
    "ac_other": "دیگر",
    "ac_identity": "هویت",
    "ac_fid": "آیدی Flicksy",
    "ac_tg": "تلگرام",
    "ac_conn": "وصل است",
    "ac_idnote": "روی آیدی Flicksy بزن تا برای دوستات کپی بشه. یوزرنیم تلگرامت هم برای جستجو نگه داشته می‌شه و آدم‌ها با اون هم پیدات می‌کنن.",
    "ac_delete": "حذف اکانت",
    "ac_delnote": "با حذف اکانت، تاریخچه‌ی تماشا، لیست‌ها و پروفایلت برای همیشه پاک می‌شن. برگشتی نداره.",
    "ac_deltitle": "اکانتت حذف بشه؟",
    "ac_delbody": "تاریخچه‌ی تماشا، لیست‌ها و پروفایلت برای همیشه پاک می‌شن. برگشتی نداره.",
    "ac_cancel": "انصراف",
    "ac_delbtn": "حذف",
    "ac_copied": "کپی شد",
    "ac_unset": "ثبت نشده",
    "pv_note": "پیش‌نمایش. ذخیره‌کردن به‌زودی میاد.",
    "ep_title": "ویرایش پروفایل",
    "ep_fromtg": "از تلگرام",
    "ep_name": "نام نمایشی",
    "ep_handle": "هندل",
    "ep_lock": "اسم، هندل و عکست از تلگرام میاد. به‌زودی می‌تونی از همین‌جا عوضشون کنی.",
    "ep_bio": "بیو",
    "ep_bioph": "به بقیه بگو دوست داری چی ببینی…",
    "ep_social": "لینک‌های اجتماعی",
    "ep_addlink": "افزودن لینک",
    "ep_alllinks": "همه‌ی لینک‌ها اضافه شد",
    "ep_chghead": "تغییر هدر",
    "ep_linksto": "لینک می‌شه به",
    "ep_example": "مثلاً",
    "ep_socialnote": "جاهایی که آدم‌ها می‌تونن پیدات کنن رو اضافه کن. فقط لینک‌هایی که پر کنی نشون داده می‌شه.",
    "ep_showsoc": "نمایش لینک‌های اجتماعی توی پروفایل",
    "ep_chars": "شخصیت‌های من",
    "ep_charsnote": "تا ۳ شخصیت که حس می‌کنی شبیه خودتن رو انتخاب کن.",
    "ep_add": "افزودن",
    "ep_save": "ذخیره‌ی تغییرات",
    "ep_savenote": "بیو و لینک‌هات توی پروفایل عمومیت نشون داده می‌شن."
  },
  "ar": {
    "ac_title": "الحساب",
    "ac_connected": "متصل عبر تيليجرام",
    "ac_email": "البريد الإلكتروني",
    "ac_birth": "سنة الميلاد",
    "ac_country": "الدولة",
    "ac_gender": "الجنس",
    "ac_woman": "أنثى",
    "ac_man": "ذكر",
    "ac_other": "آخر",
    "ac_identity": "الهوية",
    "ac_fid": "معرّف Flicksy",
    "ac_tg": "تيليجرام",
    "ac_conn": "متصل",
    "ac_idnote": "اضغط على معرّف Flicksy لنسخه ومشاركته مع أصدقائك. يُحفظ اسم المستخدم في تيليجرام للبحث، فيمكن العثور عليك به أيضًا.",
    "ac_delete": "حذف الحساب",
    "ac_delnote": "حذف حسابك يزيل سجل المشاهدة والقوائم وملفك الشخصي نهائيًا. لا يمكن التراجع.",
    "ac_deltitle": "حذف حسابك؟",
    "ac_delbody": "سيتم حذف سجل المشاهدة والقوائم وملفك الشخصي نهائيًا. لا يمكن التراجع.",
    "ac_cancel": "إلغاء",
    "ac_delbtn": "حذف",
    "ac_copied": "تم النسخ",
    "ac_unset": "غير محدد",
    "pv_note": "معاينة. الحفظ قريبًا.",
    "ep_title": "تعديل الملف الشخصي",
    "ep_fromtg": "من تيليجرام",
    "ep_name": "الاسم المعروض",
    "ep_handle": "المعرّف",
    "ep_lock": "اسمك ومعرّفك وصورتك تأتي من تيليجرام. سيكون بإمكانك تغييرها من هنا قريبًا.",
    "ep_bio": "نبذة",
    "ep_bioph": "أخبر الناس بما تحب مشاهدته…",
    "ep_social": "الروابط الاجتماعية",
    "ep_addlink": "إضافة رابط",
    "ep_alllinks": "تمت إضافة كل الروابط",
    "ep_socialnote": "أضف الأماكن التي يمكن للناس إيجادك فيها. تظهر الروابط التي تملؤها فقط.",
    "ep_showsoc": "إظهار الروابط الاجتماعية في الملف",
    "ep_chars": "شخصياتي",
    "ep_charsnote": "اختر حتى 3 شخصيات تشبهك.",
    "ep_add": "إضافة",
    "ep_save": "حفظ التغييرات",
    "ep_savenote": "تظهر نبذتك وروابطك في ملفك العام.",
    "ep_chghead": "تغيير صورة الغلاف",
    "ep_linksto": "يرتبط بـ",
    "ep_example": "مثال"
  },
  "tr": {
    "ac_title": "Hesap",
    "ac_connected": "Telegram ile bağlı",
    "ac_email": "E-posta",
    "ac_birth": "Doğum yılı",
    "ac_country": "Ülke",
    "ac_gender": "Cinsiyet",
    "ac_woman": "Kadın",
    "ac_man": "Erkek",
    "ac_other": "Diğer",
    "ac_identity": "Kimlik",
    "ac_fid": "Flicksy ID",
    "ac_tg": "Telegram",
    "ac_conn": "Bağlı",
    "ac_idnote": "Flicksy ID'ne dokunup arkadaşların için kopyala. Telegram kullanıcı adın arama için saklanır, insanlar seni onunla da bulabilir.",
    "ac_delete": "Hesabı sil",
    "ac_delnote": "Hesabını silmek izleme geçmişini, listelerini ve profilini kalıcı olarak kaldırır. Bu geri alınamaz.",
    "ac_deltitle": "Hesabın silinsin mi?",
    "ac_delbody": "İzleme geçmişin, listelerin ve profilin kalıcı olarak kaldırılacak. Bu geri alınamaz.",
    "ac_cancel": "Vazgeç",
    "ac_delbtn": "Sil",
    "ac_copied": "Kopyalandı",
    "ac_unset": "Ayarlanmadı",
    "pv_note": "Önizleme. Kaydetme yakında.",
    "ep_title": "Profili düzenle",
    "ep_fromtg": "Telegram'dan",
    "ep_name": "Görünen ad",
    "ep_handle": "Kullanıcı adı",
    "ep_lock": "Adın, kullanıcı adın ve fotoğrafın Telegram'dan gelir. Yakında buradan değiştirebileceksin.",
    "ep_bio": "Biyografi",
    "ep_bioph": "İnsanlara izlemeyi sevdiklerini anlat…",
    "ep_social": "Sosyal bağlantılar",
    "ep_addlink": "Bağlantı ekle",
    "ep_alllinks": "Tüm bağlantılar eklendi",
    "ep_socialnote": "İnsanların seni bulabileceği yerleri ekle. Yalnızca doldurduğun bağlantılar gösterilir.",
    "ep_showsoc": "Sosyal bağlantıları profilde göster",
    "ep_chars": "Karakterlerim",
    "ep_charsnote": "Sana benzeyen en fazla 3 karakter seç.",
    "ep_add": "Ekle",
    "ep_save": "Değişiklikleri kaydet",
    "ep_savenote": "Biyografin ve bağlantıların herkese açık profilinde görünür.",
    "ep_chghead": "Kapağı değiştir",
    "ep_linksto": "Şuraya bağlanır",
    "ep_example": "Örnek"
  },
  "ru": {
    "ac_title": "Аккаунт",
    "ac_connected": "Подключён через Telegram",
    "ac_email": "Эл. почта",
    "ac_birth": "Год рождения",
    "ac_country": "Страна",
    "ac_gender": "Пол",
    "ac_woman": "Женщина",
    "ac_man": "Мужчина",
    "ac_other": "Другое",
    "ac_identity": "Личность",
    "ac_fid": "Flicksy ID",
    "ac_tg": "Telegram",
    "ac_conn": "Подключён",
    "ac_idnote": "Нажми на Flicksy ID, чтобы скопировать для друзей. Твой username в Telegram сохраняется для поиска, так что тебя найдут и по нему.",
    "ac_delete": "Удалить аккаунт",
    "ac_delnote": "Удаление аккаунта навсегда стирает историю просмотров, списки и профиль. Это нельзя отменить.",
    "ac_deltitle": "Удалить аккаунт?",
    "ac_delbody": "История просмотров, списки и профиль будут удалены навсегда. Это нельзя отменить.",
    "ac_cancel": "Отмена",
    "ac_delbtn": "Удалить",
    "ac_copied": "Скопировано",
    "ac_unset": "Не указано",
    "pv_note": "Предпросмотр. Сохранение скоро появится.",
    "ep_title": "Редактировать профиль",
    "ep_fromtg": "Из Telegram",
    "ep_name": "Отображаемое имя",
    "ep_handle": "Имя пользователя",
    "ep_lock": "Имя, username и фото берутся из Telegram. Скоро их можно будет менять прямо здесь.",
    "ep_bio": "О себе",
    "ep_bioph": "Расскажи, что любишь смотреть…",
    "ep_social": "Соцсети",
    "ep_addlink": "Добавить ссылку",
    "ep_alllinks": "Все ссылки добавлены",
    "ep_socialnote": "Добавь места, где тебя можно найти. Показываются только заполненные ссылки.",
    "ep_showsoc": "Показывать соцсети в профиле",
    "ep_chars": "Мои персонажи",
    "ep_charsnote": "Выбери до 3 персонажей, похожих на тебя.",
    "ep_add": "Добавить",
    "ep_save": "Сохранить изменения",
    "ep_savenote": "Раздел «О себе» и ссылки видны в твоём публичном профиле.",
    "ep_chghead": "Сменить обложку",
    "ep_linksto": "Ведёт на",
    "ep_example": "Пример"
  },
  "es": {
    "ac_title": "Cuenta",
    "ac_connected": "Conectado con Telegram",
    "ac_email": "Correo",
    "ac_birth": "Año de nacimiento",
    "ac_country": "País",
    "ac_gender": "Género",
    "ac_woman": "Mujer",
    "ac_man": "Hombre",
    "ac_other": "Otro",
    "ac_identity": "Identidad",
    "ac_fid": "ID de Flicksy",
    "ac_tg": "Telegram",
    "ac_conn": "Conectado",
    "ac_idnote": "Toca tu ID de Flicksy para copiarlo y compartirlo. Tu usuario de Telegram se guarda para la búsqueda, así que también pueden encontrarte con él.",
    "ac_delete": "Eliminar cuenta",
    "ac_delnote": "Eliminar tu cuenta borra para siempre tu historial, listas y perfil. No se puede deshacer.",
    "ac_deltitle": "¿Eliminar tu cuenta?",
    "ac_delbody": "Tu historial, listas y perfil se borrarán para siempre. No se puede deshacer.",
    "ac_cancel": "Cancelar",
    "ac_delbtn": "Eliminar",
    "ac_copied": "Copiado",
    "ac_unset": "Sin definir",
    "pv_note": "Vista previa. Guardar llegará pronto.",
    "ep_title": "Editar perfil",
    "ep_fromtg": "De Telegram",
    "ep_name": "Nombre visible",
    "ep_handle": "Usuario",
    "ep_lock": "Tu nombre, usuario y foto vienen de Telegram. Pronto podrás cambiarlos desde aquí.",
    "ep_bio": "Bio",
    "ep_bioph": "Cuenta qué te encanta ver…",
    "ep_social": "Enlaces sociales",
    "ep_addlink": "Añadir enlace",
    "ep_alllinks": "Todos los enlaces añadidos",
    "ep_socialnote": "Añade dónde pueden encontrarte. Solo se muestran los enlaces que rellenes.",
    "ep_showsoc": "Mostrar enlaces sociales en el perfil",
    "ep_chars": "Mis personajes",
    "ep_charsnote": "Elige hasta 3 personajes que se parezcan a ti.",
    "ep_add": "Añadir",
    "ep_save": "Guardar cambios",
    "ep_savenote": "Tu bio y tus enlaces aparecen en tu perfil público.",
    "ep_chghead": "Cambiar portada",
    "ep_linksto": "Enlaza a",
    "ep_example": "Ejemplo"
  },
  "fr": {
    "ac_title": "Compte",
    "ac_connected": "Connecté avec Telegram",
    "ac_email": "E-mail",
    "ac_birth": "Année de naissance",
    "ac_country": "Pays",
    "ac_gender": "Genre",
    "ac_woman": "Femme",
    "ac_man": "Homme",
    "ac_other": "Autre",
    "ac_identity": "Identité",
    "ac_fid": "ID Flicksy",
    "ac_tg": "Telegram",
    "ac_conn": "Connecté",
    "ac_idnote": "Touche ton ID Flicksy pour le copier pour tes amis. Ton nom d'utilisateur Telegram est gardé pour la recherche : on peut aussi te trouver avec.",
    "ac_delete": "Supprimer le compte",
    "ac_delnote": "Supprimer ton compte efface définitivement ton historique, tes listes et ton profil. C'est irréversible.",
    "ac_deltitle": "Supprimer ton compte ?",
    "ac_delbody": "Ton historique, tes listes et ton profil seront définitivement supprimés. C'est irréversible.",
    "ac_cancel": "Annuler",
    "ac_delbtn": "Supprimer",
    "ac_copied": "Copié",
    "ac_unset": "Non défini",
    "pv_note": "Aperçu. L'enregistrement arrive bientôt.",
    "ep_title": "Modifier le profil",
    "ep_fromtg": "Depuis Telegram",
    "ep_name": "Nom affiché",
    "ep_handle": "Identifiant",
    "ep_lock": "Ton nom, ton identifiant et ta photo viennent de Telegram. Bientôt, tu pourras les modifier ici.",
    "ep_bio": "Bio",
    "ep_bioph": "Dis ce que tu aimes regarder…",
    "ep_social": "Liens sociaux",
    "ep_addlink": "Ajouter un lien",
    "ep_alllinks": "Tous les liens sont ajoutés",
    "ep_socialnote": "Ajoute les endroits où l'on peut te trouver. Seuls les liens renseignés sont affichés.",
    "ep_showsoc": "Afficher les liens sociaux sur le profil",
    "ep_chars": "Mes personnages",
    "ep_charsnote": "Choisis jusqu'à 3 personnages qui te ressemblent.",
    "ep_add": "Ajouter",
    "ep_save": "Enregistrer les modifications",
    "ep_savenote": "Ta bio et tes liens apparaissent sur ton profil public.",
    "ep_chghead": "Changer la bannière",
    "ep_linksto": "Mène à",
    "ep_example": "Exemple"
  },
  "de": {
    "ac_title": "Konto",
    "ac_connected": "Mit Telegram verbunden",
    "ac_email": "E-Mail",
    "ac_birth": "Geburtsjahr",
    "ac_country": "Land",
    "ac_gender": "Geschlecht",
    "ac_woman": "Frau",
    "ac_man": "Mann",
    "ac_other": "Andere",
    "ac_identity": "Identität",
    "ac_fid": "Flicksy-ID",
    "ac_tg": "Telegram",
    "ac_conn": "Verbunden",
    "ac_idnote": "Tippe auf deine Flicksy-ID, um sie für Freunde zu kopieren. Dein Telegram-Benutzername bleibt für die Suche erhalten, sodass man dich auch damit findet.",
    "ac_delete": "Konto löschen",
    "ac_delnote": "Beim Löschen deines Kontos werden Verlauf, Listen und Profil dauerhaft entfernt. Das lässt sich nicht rückgängig machen.",
    "ac_deltitle": "Konto löschen?",
    "ac_delbody": "Dein Verlauf, deine Listen und dein Profil werden dauerhaft entfernt. Das lässt sich nicht rückgängig machen.",
    "ac_cancel": "Abbrechen",
    "ac_delbtn": "Löschen",
    "ac_copied": "Kopiert",
    "ac_unset": "Nicht festgelegt",
    "pv_note": "Vorschau. Speichern kommt bald.",
    "ep_title": "Profil bearbeiten",
    "ep_fromtg": "Von Telegram",
    "ep_name": "Anzeigename",
    "ep_handle": "Handle",
    "ep_lock": "Dein Name, Benutzername und Foto kommen von Telegram. Bald kannst du sie direkt hier ändern.",
    "ep_bio": "Bio",
    "ep_bioph": "Erzähl, was du gern schaust…",
    "ep_social": "Social Links",
    "ep_addlink": "Link hinzufügen",
    "ep_alllinks": "Alle Links hinzugefügt",
    "ep_socialnote": "Füge hinzu, wo man dich finden kann. Nur ausgefüllte Links werden angezeigt.",
    "ep_showsoc": "Social Links im Profil zeigen",
    "ep_chars": "Meine Charaktere",
    "ep_charsnote": "Wähle bis zu 3 Charaktere, die zu dir passen.",
    "ep_add": "Hinzufügen",
    "ep_save": "Änderungen speichern",
    "ep_savenote": "Deine Bio und Links erscheinen in deinem öffentlichen Profil.",
    "ep_chghead": "Titelbild ändern",
    "ep_linksto": "Verweist auf",
    "ep_example": "Beispiel"
  }
});

  // Texts for the real (saving) version, all 8 languages. The ar, tr, ru, es, fr and de texts were written without a
  // native check: have a native speaker look at them when possible.
  S.addStrings({
  "en": {
    "ac_saved": "Saved",
    "ac_clear": "Clear",
    "ac_private": "Email, birth year, country and gender are private. They are never shown on your profile.",
    "em_title": "Email",
    "em_intro": "Add your email to log in on the website and find your library there too.",
    "em_current": "Your email is {e}. Enter a new one to change it.",
    "em_ph": "name@example.com",
    "em_send": "Send code",
    "em_sent": "We sent a 6-digit code to {e}. It expires in 10 minutes.",
    "em_verify": "Verify",
    "em_resend": "Resend code",
    "em_resend_in": "Resend in {s}s",
    "em_change": "Use a different email",
    "em_done": "Email saved",
    "em_e_bad_email": "That doesn't look like an email address.",
    "em_e_taken": "This email is already used by another account.",
    "em_e_wait": "Please wait a little before asking for another code.",
    "em_e_daily": "Too many codes today. Try again tomorrow.",
    "em_e_busy": "Sending is busy right now. Try again in a while.",
    "em_e_failed": "We couldn't send the email. Try again.",
    "em_e_wrong": "Wrong code. {n} tries left.",
    "em_e_expired": "That code expired. Ask for a new one.",
    "em_e_many": "Too many wrong tries. Ask for a new code.",
    "em_e_nocode": "Ask for a code first.",
    "em_e_same": "That is already your email.",
    "by_title": "Birth year",
    "by_note": "Private. Only you can see it.",
    "co_title": "Country",
    "co_search": "Search",
    "co_note": "Private. Only you can see it.",
    "ep_badlinks": "One of your links doesn't look right. Check the usernames."
  },
  "fa": {
    "ac_saved": "ذخیره شد",
    "ac_clear": "پاک‌کردن",
    "ac_private": "ایمیل، سال تولد، کشور و جنسیت خصوصی هستن و هیچ‌وقت توی پروفایلت نشون داده نمی‌شن.",
    "em_title": "ایمیل",
    "em_intro": "ایمیلت رو اضافه کن تا بتونی توی سایت هم وارد بشی و کتابخونه‌ت رو اون‌جا هم ببینی.",
    "em_current": "ایمیل فعلی‌ت {e} هست. برای عوض‌کردنش یه ایمیل جدید وارد کن.",
    "em_ph": "name@example.com",
    "em_send": "ارسال کد",
    "em_sent": "یه کد ۶ رقمی به {e} فرستادیم. ۱۰ دقیقه اعتبار داره.",
    "em_verify": "تأیید",
    "em_resend": "ارسال دوباره‌ی کد",
    "em_resend_in": "ارسال دوباره تا {s} ثانیه‌ی دیگه",
    "em_change": "استفاده از ایمیل دیگه",
    "em_done": "ایمیل ذخیره شد",
    "em_e_bad_email": "این شبیه یه ایمیل نیست.",
    "em_e_taken": "این ایمیل قبلاً برای یه اکانت دیگه استفاده شده.",
    "em_e_wait": "یه کم صبر کن و بعد دوباره کد بخواه.",
    "em_e_daily": "امروز زیاد کد خواستی. فردا دوباره امتحان کن.",
    "em_e_busy": "ارسال ایمیل الان شلوغه. یه کم بعد دوباره امتحان کن.",
    "em_e_failed": "نتونستیم ایمیل رو بفرستیم. دوباره امتحان کن.",
    "em_e_wrong": "کد اشتباهه. {n} بار دیگه می‌تونی امتحان کنی.",
    "em_e_expired": "این کد منقضی شده. یه کد جدید بخواه.",
    "em_e_many": "خیلی اشتباه زدی. یه کد جدید بخواه.",
    "em_e_nocode": "اول یه کد بخواه.",
    "em_e_same": "این همون ایمیل فعلی‌ته.",
    "by_title": "سال تولد",
    "by_note": "خصوصیه و فقط خودت می‌بینیش.",
    "co_title": "کشور",
    "co_search": "جستجو",
    "co_note": "خصوصیه و فقط خودت می‌بینیش.",
    "ep_badlinks": "یکی از لینک‌هات درست به نظر نمیاد. یوزرنیم‌ها رو چک کن."
  },
  "ar": {
    "ac_saved": "تم الحفظ",
    "ac_clear": "مسح",
    "ac_private": "البريد الإلكتروني وسنة الميلاد والبلد والجنس خاصة. لا تظهر أبدًا في ملفك الشخصي.",
    "em_title": "البريد الإلكتروني",
    "em_intro": "أضف بريدك الإلكتروني لتسجيل الدخول في الموقع وإيجاد مكتبتك هناك أيضًا.",
    "em_current": "بريدك الإلكتروني هو {e}. أدخل بريدًا جديدًا لتغييره.",
    "em_ph": "name@example.com",
    "em_send": "إرسال الرمز",
    "em_sent": "أرسلنا رمزًا من 6 أرقام إلى {e}. تنتهي صلاحيته خلال 10 دقائق.",
    "em_verify": "تحقق",
    "em_resend": "إعادة إرسال الرمز",
    "em_resend_in": "إعادة الإرسال بعد {s} ث",
    "em_change": "استخدام بريد آخر",
    "em_done": "تم حفظ البريد",
    "em_e_bad_email": "هذا لا يبدو عنوان بريد إلكتروني.",
    "em_e_taken": "هذا البريد مستخدم في حساب آخر.",
    "em_e_wait": "انتظر قليلًا قبل طلب رمز آخر.",
    "em_e_daily": "طلبتَ رموزًا كثيرة اليوم. حاول غدًا.",
    "em_e_busy": "الإرسال مزدحم الآن. حاول بعد قليل.",
    "em_e_failed": "تعذّر إرسال البريد. حاول مرة أخرى.",
    "em_e_wrong": "الرمز خاطئ. بقيت {n} محاولات.",
    "em_e_expired": "انتهت صلاحية الرمز. اطلب رمزًا جديدًا.",
    "em_e_many": "محاولات خاطئة كثيرة. اطلب رمزًا جديدًا.",
    "em_e_nocode": "اطلب رمزًا أولًا.",
    "em_e_same": "هذا هو بريدك الحالي بالفعل.",
    "by_title": "سنة الميلاد",
    "by_note": "خاص. أنت فقط من يراه.",
    "co_title": "البلد",
    "co_search": "بحث",
    "co_note": "خاص. أنت فقط من يراه.",
    "ep_badlinks": "أحد روابطك لا يبدو صحيحًا. تحقق من أسماء المستخدمين."
  },
  "tr": {
    "ac_saved": "Kaydedildi",
    "ac_clear": "Temizle",
    "ac_private": "E-posta, doğum yılı, ülke ve cinsiyet gizlidir. Profilinde asla gösterilmez.",
    "em_title": "E-posta",
    "em_intro": "Web sitesinde giriş yapmak ve kitaplığını orada da bulmak için e-postanı ekle.",
    "em_current": "E-postan {e}. Değiştirmek için yenisini gir.",
    "em_ph": "name@example.com",
    "em_send": "Kod gönder",
    "em_sent": "{e} adresine 6 haneli bir kod gönderdik. 10 dakika içinde geçersiz olur.",
    "em_verify": "Doğrula",
    "em_resend": "Kodu yeniden gönder",
    "em_resend_in": "{s} sn sonra yeniden gönder",
    "em_change": "Başka bir e-posta kullan",
    "em_done": "E-posta kaydedildi",
    "em_e_bad_email": "Bu bir e-posta adresine benzemiyor.",
    "em_e_taken": "Bu e-posta başka bir hesapta kullanılıyor.",
    "em_e_wait": "Yeni kod istemeden önce biraz bekle.",
    "em_e_daily": "Bugün çok fazla kod istendi. Yarın tekrar dene.",
    "em_e_busy": "Gönderim şu an yoğun. Biraz sonra tekrar dene.",
    "em_e_failed": "E-postayı gönderemedik. Tekrar dene.",
    "em_e_wrong": "Yanlış kod. {n} hakkın kaldı.",
    "em_e_expired": "Kodun süresi doldu. Yenisini iste.",
    "em_e_many": "Çok fazla yanlış deneme. Yeni kod iste.",
    "em_e_nocode": "Önce bir kod iste.",
    "em_e_same": "Bu zaten senin e-postan.",
    "by_title": "Doğum yılı",
    "by_note": "Gizli. Sadece sen görebilirsin.",
    "co_title": "Ülke",
    "co_search": "Ara",
    "co_note": "Gizli. Sadece sen görebilirsin.",
    "ep_badlinks": "Bağlantılarından biri doğru görünmüyor. Kullanıcı adlarını kontrol et."
  },
  "ru": {
    "ac_saved": "Сохранено",
    "ac_clear": "Очистить",
    "ac_private": "Почта, год рождения, страна и пол приватны. Они никогда не показываются в твоём профиле.",
    "em_title": "Почта",
    "em_intro": "Добавь почту, чтобы входить на сайт и видеть там свою библиотеку.",
    "em_current": "Твоя почта: {e}. Введи новую, чтобы изменить.",
    "em_ph": "name@example.com",
    "em_send": "Отправить код",
    "em_sent": "Мы отправили 6-значный код на {e}. Он действует 10 минут.",
    "em_verify": "Подтвердить",
    "em_resend": "Отправить код ещё раз",
    "em_resend_in": "Повторно через {s} с",
    "em_change": "Использовать другую почту",
    "em_done": "Почта сохранена",
    "em_e_bad_email": "Это не похоже на адрес почты.",
    "em_e_taken": "Эта почта уже используется в другом аккаунте.",
    "em_e_wait": "Подожди немного, прежде чем запрашивать новый код.",
    "em_e_daily": "Сегодня слишком много кодов. Попробуй завтра.",
    "em_e_busy": "Сейчас отправка перегружена. Попробуй чуть позже.",
    "em_e_failed": "Не удалось отправить письмо. Попробуй ещё раз.",
    "em_e_wrong": "Неверный код. Осталось попыток: {n}.",
    "em_e_expired": "Срок действия кода истёк. Запроси новый.",
    "em_e_many": "Слишком много неверных попыток. Запроси новый код.",
    "em_e_nocode": "Сначала запроси код.",
    "em_e_same": "Это уже твоя почта.",
    "by_title": "Год рождения",
    "by_note": "Приватно. Видишь только ты.",
    "co_title": "Страна",
    "co_search": "Поиск",
    "co_note": "Приватно. Видишь только ты.",
    "ep_badlinks": "Одна из твоих ссылок выглядит неверно. Проверь имена пользователей."
  },
  "es": {
    "ac_saved": "Guardado",
    "ac_clear": "Borrar",
    "ac_private": "El correo, el año de nacimiento, el país y el género son privados. Nunca se muestran en tu perfil.",
    "em_title": "Correo electrónico",
    "em_intro": "Añade tu correo para iniciar sesión en la web y ver allí también tu biblioteca.",
    "em_current": "Tu correo es {e}. Escribe uno nuevo para cambiarlo.",
    "em_ph": "name@example.com",
    "em_send": "Enviar código",
    "em_sent": "Enviamos un código de 6 dígitos a {e}. Caduca en 10 minutos.",
    "em_verify": "Verificar",
    "em_resend": "Reenviar código",
    "em_resend_in": "Reenviar en {s} s",
    "em_change": "Usar otro correo",
    "em_done": "Correo guardado",
    "em_e_bad_email": "Eso no parece un correo electrónico.",
    "em_e_taken": "Este correo ya lo usa otra cuenta.",
    "em_e_wait": "Espera un poco antes de pedir otro código.",
    "em_e_daily": "Demasiados códigos hoy. Inténtalo mañana.",
    "em_e_busy": "El envío está saturado ahora mismo. Inténtalo en un rato.",
    "em_e_failed": "No pudimos enviar el correo. Inténtalo de nuevo.",
    "em_e_wrong": "Código incorrecto. Te quedan {n} intentos.",
    "em_e_expired": "Ese código caducó. Pide uno nuevo.",
    "em_e_many": "Demasiados intentos fallidos. Pide un código nuevo.",
    "em_e_nocode": "Pide primero un código.",
    "em_e_same": "Ese ya es tu correo.",
    "by_title": "Año de nacimiento",
    "by_note": "Privado. Solo tú lo ves.",
    "co_title": "País",
    "co_search": "Buscar",
    "co_note": "Privado. Solo tú lo ves.",
    "ep_badlinks": "Uno de tus enlaces no parece correcto. Revisa los nombres de usuario."
  },
  "fr": {
    "ac_saved": "Enregistré",
    "ac_clear": "Effacer",
    "ac_private": "L’e-mail, l’année de naissance, le pays et le genre sont privés. Ils ne s’affichent jamais sur ton profil.",
    "em_title": "E-mail",
    "em_intro": "Ajoute ton e-mail pour te connecter sur le site et y retrouver aussi ta bibliothèque.",
    "em_current": "Ton e-mail est {e}. Saisis-en un nouveau pour le changer.",
    "em_ph": "name@example.com",
    "em_send": "Envoyer le code",
    "em_sent": "Nous avons envoyé un code à 6 chiffres à {e}. Il expire dans 10 minutes.",
    "em_verify": "Vérifier",
    "em_resend": "Renvoyer le code",
    "em_resend_in": "Renvoyer dans {s} s",
    "em_change": "Utiliser un autre e-mail",
    "em_done": "E-mail enregistré",
    "em_e_bad_email": "Cela ne ressemble pas à une adresse e-mail.",
    "em_e_taken": "Cet e-mail est déjà utilisé par un autre compte.",
    "em_e_wait": "Patiente un peu avant de redemander un code.",
    "em_e_daily": "Trop de codes aujourd’hui. Réessaie demain.",
    "em_e_busy": "L’envoi est saturé en ce moment. Réessaie dans un moment.",
    "em_e_failed": "Impossible d’envoyer l’e-mail. Réessaie.",
    "em_e_wrong": "Code incorrect. Il te reste {n} essais.",
    "em_e_expired": "Ce code a expiré. Demande-en un nouveau.",
    "em_e_many": "Trop d’essais incorrects. Demande un nouveau code.",
    "em_e_nocode": "Demande d’abord un code.",
    "em_e_same": "C’est déjà ton e-mail.",
    "by_title": "Année de naissance",
    "by_note": "Privé. Toi seul peux le voir.",
    "co_title": "Pays",
    "co_search": "Rechercher",
    "co_note": "Privé. Toi seul peux le voir.",
    "ep_badlinks": "Un de tes liens semble incorrect. Vérifie les noms d’utilisateur."
  },
  "de": {
    "ac_saved": "Gespeichert",
    "ac_clear": "Löschen",
    "ac_private": "E-Mail, Geburtsjahr, Land und Geschlecht sind privat. Sie werden nie in deinem Profil angezeigt.",
    "em_title": "E-Mail",
    "em_intro": "Füge deine E-Mail hinzu, um dich auf der Website anzumelden und dort auch deine Bibliothek zu finden.",
    "em_current": "Deine E-Mail ist {e}. Gib eine neue ein, um sie zu ändern.",
    "em_ph": "name@example.com",
    "em_send": "Code senden",
    "em_sent": "Wir haben einen 6-stelligen Code an {e} geschickt. Er läuft in 10 Minuten ab.",
    "em_verify": "Bestätigen",
    "em_resend": "Code erneut senden",
    "em_resend_in": "Erneut senden in {s} s",
    "em_change": "Andere E-Mail verwenden",
    "em_done": "E-Mail gespeichert",
    "em_e_bad_email": "Das sieht nicht nach einer E-Mail-Adresse aus.",
    "em_e_taken": "Diese E-Mail wird bereits von einem anderen Konto verwendet.",
    "em_e_wait": "Bitte warte kurz, bevor du einen weiteren Code anforderst.",
    "em_e_daily": "Heute zu viele Codes. Versuch es morgen wieder.",
    "em_e_busy": "Der Versand ist gerade ausgelastet. Versuch es gleich nochmal.",
    "em_e_failed": "Die E-Mail konnte nicht gesendet werden. Versuch es nochmal.",
    "em_e_wrong": "Falscher Code. Noch {n} Versuche.",
    "em_e_expired": "Dieser Code ist abgelaufen. Fordere einen neuen an.",
    "em_e_many": "Zu viele falsche Versuche. Fordere einen neuen Code an.",
    "em_e_nocode": "Fordere zuerst einen Code an.",
    "em_e_same": "Das ist bereits deine E-Mail.",
    "by_title": "Geburtsjahr",
    "by_note": "Privat. Nur du siehst es.",
    "co_title": "Land",
    "co_search": "Suchen",
    "co_note": "Privat. Nur du siehst es.",
    "ep_badlinks": "Einer deiner Links sieht nicht richtig aus. Prüfe die Benutzernamen."
  }
  });

  S.addStrings({
  "en": { "by_age": "age {n}", "ac_save": "Save", "by_hint": "Scroll, or tap a year." },
  "fa": { "by_age": "سن {n}", "ac_save": "ذخیره", "by_hint": "اسکرول کن یا روی یه سال بزن." },
  "ar": { "by_age": "العمر {n}", "ac_save": "حفظ", "by_hint": "مرّر أو اضغط على سنة." },
  "tr": { "by_age": "{n} yaş", "ac_save": "Kaydet", "by_hint": "Kaydır ya da bir yıla dokun." },
  "ru": { "by_age": "возраст {n}", "ac_save": "Сохранить", "by_hint": "Прокрути или нажми на год." },
  "es": { "by_age": "{n} años", "ac_save": "Guardar", "by_hint": "Desliza o toca un año." },
  "fr": { "by_age": "{n} ans", "ac_save": "Enregistrer", "by_hint": "Fais défiler ou touche une année." },
  "de": { "by_age": "{n} Jahre", "ac_save": "Speichern", "by_hint": "Scrolle oder tippe auf ein Jahr." }
  });

  S.addStrings({
  "en": {
    "dl_next": "Delete",
    "dl2_title": "Really, really sure?",
    "dl2_body": "This is the point of no return. Your watch history, lists and profile go with it.",
    "dl2_no": "Never mind",
    "dl2_yes": "Yes, I'm sure",
    "dl3_title": "Okay\u2026 but take a backup first",
    "dl3_body": "Once it's gone, it's gone. We can send your data to your Telegram chat as files, so at least that part of you doesn't disappear.",
    "dl3_backup": "Back up first",
    "dl3_del": "Delete anyway",
    "dl_busy": "Deleting\u2026",
    "dl_done_title": "Account deleted",
    "dl_done_body": "Everything is gone. You can start fresh any time by opening Flicksy again."
  },
  "fa": {
    "dl_next": "حذف",
    "dl2_title": "واقعاً مطمئنی؟",
    "dl2_body": "از این‌جا به بعد راه برگشتی نیست. تاریخچه‌ی تماشا، لیست‌ها و پروفایلت باهاش می‌رن.",
    "dl2_no": "بی‌خیال",
    "dl2_yes": "آره، مطمئنم",
    "dl3_title": "باشه... ولی اول یه بکاپ بگیر",
    "dl3_body": "بعد از حذف دیگه چیزی برنمی‌گرده. می‌تونیم دیتات رو به‌صورت فایل تو چت تلگرامت بفرستیم تا حداقل اون بخش از تو نپره.",
    "dl3_backup": "اول بکاپ بگیر",
    "dl3_del": "با این حال حذف کن",
    "dl_busy": "در حال حذف...",
    "dl_done_title": "اکانت حذف شد",
    "dl_done_body": "همه‌چیز پاک شد. هر وقت خواستی با باز کردن دوباره‌ی Flicksy از نو شروع کن."
  },
  "ar": {
    "dl_next": "حذف",
    "dl2_title": "هل أنت متأكد حقًا؟",
    "dl2_body": "هذه نقطة اللاعودة. سيختفي معها سجلّ مشاهدتك وقوائمك وملفك الشخصي.",
    "dl2_no": "لا بأس",
    "dl2_yes": "نعم، أنا متأكد",
    "dl3_title": "حسنًا… لكن خذ نسخة احتياطية أولًا",
    "dl3_body": "بعد الحذف لا رجعة. يمكننا إرسال بياناتك إلى محادثتك في تيليجرام كملفات، حتى لا يضيع هذا الجزء منك على الأقل.",
    "dl3_backup": "انسخ احتياطيًا أولًا",
    "dl3_del": "احذف على أي حال",
    "dl_busy": "جارٍ الحذف…",
    "dl_done_title": "تم حذف الحساب",
    "dl_done_body": "اختفى كل شيء. يمكنك البدء من جديد في أي وقت بفتح Flicksy مرة أخرى."
  },
  "tr": {
    "dl_next": "Sil",
    "dl2_title": "Gerçekten, gerçekten emin misin?",
    "dl2_body": "Bu, geri dönüşü olmayan noktadır. İzleme geçmişin, listelerin ve profilin de gider.",
    "dl2_no": "Vazgeçtim",
    "dl2_yes": "Evet, eminim",
    "dl3_title": "Peki… ama önce yedek al",
    "dl3_body": "Silindi mi bitti. Verilerini dosya olarak Telegram sohbetine gönderebiliriz; böylece en azından o kısmın kaybolmaz.",
    "dl3_backup": "Önce yedekle",
    "dl3_del": "Yine de sil",
    "dl_busy": "Siliniyor…",
    "dl_done_title": "Hesap silindi",
    "dl_done_body": "Her şey gitti. Flicksy'yi yeniden açarak istediğin zaman sıfırdan başlayabilirsin."
  },
  "ru": {
    "dl_next": "Удалить",
    "dl2_title": "Точно-точно уверен?",
    "dl2_body": "Дальше пути назад нет. История просмотров, списки и профиль исчезнут вместе с ним.",
    "dl2_no": "Передумал",
    "dl2_yes": "Да, уверен",
    "dl3_title": "Ладно… но сначала сделай копию",
    "dl3_body": "Когда всё удалено, вернуть уже нельзя. Мы можем отправить твои данные файлами в чат Telegram, чтобы хотя бы эта часть тебя не пропала.",
    "dl3_backup": "Сначала сделать копию",
    "dl3_del": "Всё равно удалить",
    "dl_busy": "Удаляю…",
    "dl_done_title": "Аккаунт удалён",
    "dl_done_body": "Всё удалено. Ты можешь начать с нуля в любой момент, снова открыв Flicksy."
  },
  "es": {
    "dl_next": "Eliminar",
    "dl2_title": "¿Seguro, seguro?",
    "dl2_body": "Este es el punto sin retorno. Tu historial, tus listas y tu perfil se van con él.",
    "dl2_no": "Mejor no",
    "dl2_yes": "Sí, estoy seguro",
    "dl3_title": "Vale… pero haz una copia antes",
    "dl3_body": "Cuando se va, se va. Podemos enviar tus datos a tu chat de Telegram como archivos, para que al menos esa parte de ti no desaparezca.",
    "dl3_backup": "Haz una copia antes",
    "dl3_del": "Eliminar de todos modos",
    "dl_busy": "Eliminando…",
    "dl_done_title": "Cuenta eliminada",
    "dl_done_body": "Todo ha desaparecido. Puedes empezar de cero cuando quieras abriendo Flicksy de nuevo."
  },
  "fr": {
    "dl_next": "Supprimer",
    "dl2_title": "Vraiment, vraiment sûr ?",
    "dl2_body": "C’est le point de non-retour. Ton historique, tes listes et ton profil partent avec.",
    "dl2_no": "Laisse tomber",
    "dl2_yes": "Oui, j’en suis sûr",
    "dl3_title": "D’accord… mais fais une sauvegarde d’abord",
    "dl3_body": "Ce qui est supprimé l’est pour de bon. Nous pouvons envoyer tes données dans ta discussion Telegram sous forme de fichiers, pour que cette part de toi ne disparaisse pas.",
    "dl3_backup": "Sauvegarder d’abord",
    "dl3_del": "Supprimer quand même",
    "dl_busy": "Suppression…",
    "dl_done_title": "Compte supprimé",
    "dl_done_body": "Tout a disparu. Tu peux repartir de zéro quand tu veux en rouvrant Flicksy."
  },
  "de": {
    "dl_next": "Löschen",
    "dl2_title": "Wirklich, wirklich sicher?",
    "dl2_body": "Das ist der Punkt ohne Wiederkehr. Dein Seh-Verlauf, deine Listen und dein Profil gehen mit.",
    "dl2_no": "Doch nicht",
    "dl2_yes": "Ja, ich bin sicher",
    "dl3_title": "Okay … aber sichere vorher",
    "dl3_body": "Weg ist weg. Wir können deine Daten als Dateien an deinen Telegram-Chat schicken, damit wenigstens dieser Teil von dir nicht verschwindet.",
    "dl3_backup": "Erst sichern",
    "dl3_del": "Trotzdem löschen",
    "dl_busy": "Wird gelöscht …",
    "dl_done_title": "Konto gelöscht",
    "dl_done_body": "Alles ist weg. Du kannst jederzeit neu anfangen, indem du Flicksy wieder öffnest."
  }
  });

  function ic(inner) { return '<svg viewBox="0 0 24 24">' + inner + "</svg>"; }
  var I = {
    mail: ic('<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 7.5l8 6 8-6"/>'),
    cake: ic('<rect x="3.5" y="5.5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17"/><path d="M8 3.5v4"/><path d="M16 3.5v4"/>'),
    pin: ic('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
    hash: ic('<path d="M9 4L7.5 20"/><path d="M16.5 4L15 20"/><path d="M4.5 9h16"/><path d="M3.5 15h16"/>'),
    tg: ic('<path d="M21 3L10.2 13.8"/><path d="M21 3l-6.8 18-3.9-7.2L3 9.9 21 3z"/>'),
    lock: ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    cam: ic('<path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.2-1.8h6.2L16.3 6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.2"/>'),
    x: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'),
    pen: ic('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')
  };

  var COLORS = { mail: "#5b9dff", cake: "#ffb84d", pin: "#3ecf8e", hash: "#8b7cff", tg: "#4cc3ff" };

  // Social networks the user can add, in the order they drop in.
  var NETS = {
    instagram: { name: "Instagram", ph: "username", at: true, sample: "yourname", url: function (h) { return "instagram.com/" + h; }, icon: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor" stroke="none"/>' },
    x: { name: "X", ph: "username", at: true, sample: "yourname", url: function (h) { return "x.com/" + h; }, icon: '<path d="M4 4l16 16"/><path d="M20 4L4 20"/>' },
    tiktok: { name: "TikTok", ph: "username", at: true, sample: "yourname", url: function (h) { return "tiktok.com/@" + h; }, icon: '<path d="M10 18V5l9-2v11"/><circle cx="6.8" cy="18" r="3.2"/><circle cx="15.8" cy="14" r="3.2"/>' },
    youtube: { name: "YouTube", ph: "username", at: true, sample: "yourname", url: function (h) { return "youtube.com/@" + h; }, icon: '<rect x="2.8" y="6" width="18.4" height="12" rx="3.5"/><path d="M10.2 9.4l5 2.6-5 2.6z" fill="currentColor" stroke="none"/>' },
    letterboxd: { name: "Letterboxd", ph: "username", at: false, sample: "yourname", url: function (h) { return "letterboxd.com/" + h; }, icon: '<circle cx="6.5" cy="12" r="3.6"/><circle cx="12" cy="12" r="3.6"/><circle cx="17.5" cy="12" r="3.6"/>' },
    website: { name: "Website", ph: "yourwebsite.com", at: false, sample: "yourwebsite.com", url: function (h) { return "https://" + h; }, icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.4 2.5 3.6 5.6 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.6-3.6-9S9.6 5.5 12 3z"/>' }
  };
  var NET_ORDER = ["instagram", "x", "tiktok", "youtube", "letterboxd", "website"];

  // A pasted link or @name becomes the plain username (what we store); a website keeps its host and path.
  function cleanNet(key, raw) {
    var v = String(raw || "").trim().replace(/\s+/g, "").replace(/^https?:\/\//i, "");
    if (key === "website") return v.replace(/\/+$/, "");
    v = v.replace(/^www\./i, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    var i = v.lastIndexOf("/");
    if (i >= 0) v = v.slice(i + 1);
    return v.replace(/^@+/, "");
  }

  function avatar(me, cls) {
    if (me && me.photo_url) {
      var img = el("img", cls);
      img.src = me.photo_url;
      img.alt = "";
      return img;
    }
    return el("div", cls, ((me && me.display_name) || "F").charAt(0).toUpperCase());
  }

  function flicksyId(me) {
    var id = me && me.public_id ? String(me.public_id) : "";
    return id.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function copyText(text) {
    function legacy() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      ta.remove();
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(legacy);
        return;
      }
    } catch (e) {}
    legacy();
  }

  // ---------- real data helpers ----------
  var COUNTRY_CODES = ("AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR IO VG BN BG BF BI KH CM CA CV BQ KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF KP MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA KR SS ES LK BL SH KN LC MF PM VC SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UM VI UZ VU VA VE VN WF EH YE ZM ZW").split(" ");

  function countryName(code, lang) {
    if (!code) return "";
    try { return new Intl.DisplayNames([lang || I18N.lang], { type: "region" }).of(code) || code; } catch (e) { return code; }
  }

  function errText(res) {
    var map = {
      bad_email: "em_e_bad_email", email_taken: "em_e_taken", wait: "em_e_wait", daily_limit: "em_e_daily",
      email_busy: "em_e_busy", email_failed: "em_e_failed", expired: "em_e_expired", too_many_attempts: "em_e_many",
      no_code: "em_e_nocode", same_email: "em_e_same", bad_socials: "ep_badlinks"
    };
    var code = res && res.data && res.data.error;
    if (code === "wrong_code") return st("em_e_wrong").replace("{n}", res.data.attempts_left);
    if (map[code]) return st(map[code]);
    return FX.problem(res || { status: 0 }, "err_generic");
  }

  // Saves some account fields. ok(account) runs on success, fail() on failure (a toast is shown either way).
  function save(patch, ok, fail) {
    FX.api("/api/account", { method: "PUT", body: patch }).then(function (res) {
      if (res.status === 200 && res.data && res.data.account) { ok(res.data.account); return; }
      if (fail) fail();
      FX.toast(errText(res), true);
    }).catch(function () {
      if (fail) fail();
      FX.toast(I18N.t("err_generic"), true);
    });
  }

  // Styles for the pickers (kept here so this file works on its own).
  (function () {
    var css = [
      ".fxset .e-wheel-box{position:relative;height:220px;border-radius:16px;background:var(--card);overflow:hidden}",
      ".fxset .e-wheel{height:100%;overflow-x:hidden;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;padding:88px 0;overscroll-behavior:contain;contain:content}",
      ".fxset .e-wheel::-webkit-scrollbar{display:none}",
      ".fxset .e-wi{height:44px;width:100%;display:flex;align-items:center;justify-content:center;gap:10px;scroll-snap-align:center;font-size:19px;font-weight:650;color:var(--s-muted);font-variant-numeric:tabular-nums;opacity:.35;transform:scale(.94);transition:opacity .12s linear,transform .12s linear;cursor:pointer}",
      ".fxset .e-wi .sp,.fxset .e-wi .age{min-width:56px}",
      ".fxset .e-wi .age{font-size:12px;font-weight:600;text-align:start;color:var(--s-faint)}",
      ".fxset .e-wi.near{opacity:.65;transform:scale(.98)}",
      ".fxset .e-wi.sel{color:var(--s-text);font-weight:800;opacity:1;transform:scale(1.12)}",
      ".fxset .e-wi.sel .age{color:var(--accent)}",
      ".fxset .e-wband{position:absolute;left:12px;right:12px;top:88px;height:44px;border-radius:12px;background:rgba(139,92,246,.14);box-shadow:inset 0 0 0 1px rgba(139,92,246,.45);pointer-events:none}",
      ".fxset .e-flag{display:inline-grid;place-items:center;width:28px;flex:none;font-size:20px;line-height:1}",
      ".fxset .e-flag svg{width:28px;height:19px;display:block}",
      ".fxset .e-flag.sm{width:22px;font-size:16px}",
      ".fxset .e-flag.sm svg{width:22px;height:15px}",
      "@media (prefers-reduced-motion:reduce){.fxset .e-wi{transition:none}}"
    ].join("\n");
    var tag = document.createElement("style");
    tag.textContent = css;
    document.head.appendChild(tag);
  })();

  // Flags: the flag emoji for every country, and the Lion and Sun for Iran.
  function ensureFlagSprite() {
    if (document.getElementById("fx-flag-sprite")) return;
    var d = document.createElement("div");
    d.id = "fx-flag-sprite";
    d.setAttribute("aria-hidden", "true");
    d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = '<svg width="0" height="0"><symbol id="fx-flag-ir" viewBox="0 0 60 40"><defs><clipPath id="fxir-c"><rect width="60" height="40" rx="4"/></clipPath><path id="fxir-r" d="M33 6.4l1.15 2.9h-2.3z"/></defs> <g clip-path="url(#fxir-c)"> <rect width="60" height="13.4" fill="#239f40"/> <rect y="13.3" width="60" height="13.4" fill="#fff"/> <rect y="26.6" width="60" height="13.4" fill="#da0000"/> <g fill="#f6c445"><circle cx="33" cy="16" r="6"/><use href="#fxir-r"/><use href="#fxir-r" transform="rotate(30 33 16)"/><use href="#fxir-r" transform="rotate(60 33 16)"/><use href="#fxir-r" transform="rotate(90 33 16)"/><use href="#fxir-r" transform="rotate(120 33 16)"/><use href="#fxir-r" transform="rotate(150 33 16)"/><use href="#fxir-r" transform="rotate(180 33 16)"/><use href="#fxir-r" transform="rotate(210 33 16)"/><use href="#fxir-r" transform="rotate(240 33 16)"/><use href="#fxir-r" transform="rotate(270 33 16)"/><use href="#fxir-r" transform="rotate(300 33 16)"/><use href="#fxir-r" transform="rotate(330 33 16)"/></g> <g fill="none" stroke="#c07d12" stroke-linecap="round"> <path d="M41 23.2c3.6-.2 5.3-3 4.6-6.2" stroke-width="1.7"/> <path d="M37.4 26.4l.9 6M33.4 27.2l.2 5.6M26 26.4l-.7 6" stroke-width="2.4"/> <path d="M25.6 23.2L17 21.4" stroke-width="2.7"/> </g> <circle cx="45.6" cy="16.2" r="1.5" fill="#c07d12"/> <ellipse cx="32.6" cy="24.4" rx="9.6" ry="4.1" fill="#c07d12"/> <circle cx="22.4" cy="20.2" r="5.3" fill="#9c5f0c"/> <circle cx="21.7" cy="21" r="3.3" fill="#eab04a"/> <circle cx="20.6" cy="20" r=".6" fill="#3f2504"/> <path d="M18.6 22.6q1.2.9 2.4.3" fill="none" stroke="#3f2504" stroke-width=".55" stroke-linecap="round"/> <path d="M16.6 21.6L13.6 7.4" stroke="#eef1f6" stroke-width="1.5" stroke-linecap="round"/> <path d="M14.4 19.6l4.4.9" stroke="#c07d12" stroke-width="1.3" stroke-linecap="round"/> <circle cx="16.8" cy="21.6" r="1.7" fill="#c07d12"/> <rect x=".5" y=".5" width="59" height="39" rx="3.5" fill="none" stroke="rgba(0,0,0,.1)"/> </g></symbol></svg>';
    document.body.appendChild(d);
  }
  function flagEl(code, small) {
    var f = el("span", "e-flag" + (small ? " sm" : ""));
    f.setAttribute("aria-hidden", "true");
    if (code === "IR") {
      ensureFlagSprite();
      f.innerHTML = '<svg viewBox="0 0 60 40"><use href="#fx-flag-ir"/></svg>';
    } else if (/^[A-Z]{2}$/.test(code)) {
      f.textContent = String.fromCodePoint(0x1F1E6 + code.charCodeAt(0) - 65, 0x1F1E6 + code.charCodeAt(1) - 65);
    }
    return f;
  }

  // Telegram on Android sometimes keeps the window short after the keyboard closes (the empty strip at the bottom).
  // So: let go of the focused field before a page is removed, and ask Telegram to re-expand once the keyboard is gone.
  function blurActive() {
    try { var a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); } catch (e) {}
  }
  function refit() {
    setTimeout(function () {
      try { if (window.Telegram && Telegram.WebApp && Telegram.WebApp.expand) Telegram.WebApp.expand(); } catch (e) {}
    }, 250);
  }
  function isField(n) { return !!n && (n.tagName === "INPUT" || n.tagName === "TEXTAREA"); }
  document.addEventListener("focusout", function (e) {
    if (!isField(e.target)) return;
    setTimeout(function () { if (!isField(document.activeElement)) refit(); }, 350);
  }, true);
  document.addEventListener("pointerdown", function (e) {
    var b = e.target && e.target.closest && e.target.closest(".fxset .round-btn");
    if (b) blurActive();
  }, true);

  // The "Clear" button of the pickers: the same red pill as "Delete account".
  function clearButton(onTap) {
    var b = FX.button("e-danger", null, onTap);
    b.textContent = st("ac_clear");
    centered(b);
    b.style.marginBottom = "18px";
    return b;
  }

  function centered(b) { b.style.justifyContent = "center"; b.style.textAlign = "center"; return b; }

  function textInputBox(iconSvg, type, placeholder, label) {
    var box = el("label", "e-box e-social");
    var brand = el("span", "e-brand");
    brand.innerHTML = iconSvg;
    var input = document.createElement("input");
    input.type = type;
    input.placeholder = placeholder;
    input.setAttribute("aria-label", label);
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocapitalize", "none");
    input.setAttribute("spellcheck", "false");
    box.appendChild(brand);
    box.appendChild(input);
    return { box: box, input: input };
  }

  // Three-way choice (gender).
  function seg(options, active, onChange) {
    var box = el("div", "e-seg");
    box.setAttribute("role", "group");
    options.forEach(function (o) {
      var b = FX.button(o.key === active ? "active" : "", null, function () {
        if (b.classList.contains("active")) return;
        FX.haptic();
        Array.prototype.forEach.call(box.children, function (c) { c.classList.remove("active"); c.setAttribute("aria-pressed", "false"); });
        b.classList.add("active");
        b.setAttribute("aria-pressed", "true");
        if (onChange) onChange(o.key);
      });
      b.textContent = o.label;
      b.setAttribute("aria-pressed", o.key === active ? "true" : "false");
      box.appendChild(b);
    });
    return box;
  }

  // Delete account: three taps. First a normal confirm, then "really sure?", then "at least take a backup".
  function confirmDelete() {
    var step = 1;
    var busy = false;
    var ov = el("div", "fxset e-modal");
    var card = el("div", "e-modal-card");
    var h = el("h3", "");
    var p = el("p", "");
    var btns = el("div", "e-modal-btns");
    card.appendChild(h);
    card.appendChild(p);
    card.appendChild(btns);
    ov.appendChild(card);
    function close() { if (busy) return; ov.remove(); FX.popBack(close); }

    function btn(cls, label, fn) {
      var b = FX.button(cls, null, fn);
      b.textContent = label;
      centered(b);
      btns.appendChild(b);
      return b;
    }

    function doDelete() {
      if (busy) return;
      busy = true;
      Array.prototype.forEach.call(btns.children, function (b) { b.disabled = true; b.style.opacity = ".6"; });
      FX.api("/api/account", { method: "DELETE", body: { confirm: "DELETE" } }).then(function (res) {
        if (res.status === 200 && res.data && res.data.ok) {
          h.textContent = st("dl_done_title");
          p.textContent = st("dl_done_body");
          p.style.marginBottom = "0";
          while (btns.firstChild) btns.removeChild(btns.firstChild);
          setTimeout(function () {
            try { if (window.Telegram && Telegram.WebApp && Telegram.WebApp.close) { Telegram.WebApp.close(); return; } } catch (e) {}
            location.reload();
          }, 1800);
          return;
        }
        busy = false;
        Array.prototype.forEach.call(btns.children, function (b) { b.disabled = false; b.style.opacity = ""; });
        FX.toast(FX.problem(res, "err_generic"), true);
      }).catch(function () {
        busy = false;
        Array.prototype.forEach.call(btns.children, function (b) { b.disabled = false; b.style.opacity = ""; });
        FX.toast(I18N.t("err_generic"), true);
      });
    }

    function show() {
      while (btns.firstChild) btns.removeChild(btns.firstChild);
      if (step === 1) {
        h.textContent = st("ac_deltitle");
        p.textContent = st("ac_delbody");
        btn("e-cancel", st("ac_cancel"), close);
        btn("e-del", st("ac_delbtn"), function () { step = 2; show(); });
      } else if (step === 2) {
        h.textContent = st("dl2_title");
        p.textContent = st("dl2_body");
        btn("e-cancel", st("dl2_no"), close);
        btn("e-del", st("dl2_yes"), function () { step = 3; show(); });
      } else {
        h.textContent = st("dl3_title");
        p.textContent = st("dl3_body");
        var bk = btn("e-cancel", st("dl3_backup"), function () {
          close();
          // the Export page (settings-data.js) sends the files to the chat
          if (FX.settingsItems && FX.settingsItems["export"]) FX.settingsItems["export"].open(FX.me ? FX.me() : null);
        });
        bk.style.background = "var(--accent)";
        bk.style.color = "#fff";
        btn("e-del", st("dl3_del"), doDelete);
      }
    }

    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    show();
    document.body.appendChild(ov);
    FX.pushBack(close);
  }

  // ---------- Email: type it, get a code, enter the code ----------
  function openEmail(acc, onChange) {
    S.page(st("em_title"), function (body, close) {
      var box = el("div");
      body.appendChild(box);
      var timer = null;
      function stop() { if (timer) { clearInterval(timer); timer = null; } }

      function stepEmail(prefill) {
        stop();
        blurActive();
        FX.clear(box);
        box.appendChild(S.note(acc.email ? st("em_current").replace("{e}", "\u2066" + acc.email + "\u2069") : st("em_intro")));
        var f = textInputBox(I.mail, "email", st("em_ph"), st("em_title"));
        f.input.setAttribute("inputmode", "email");
        f.input.maxLength = 254;
        f.input.value = prefill || "";
        box.appendChild(f.box);
        var busy = false;
        var send = FX.button("e-pill", null, function () {
          var email = f.input.value.trim();
          if (!email || busy) return;
          busy = true;
          send.disabled = true;
          FX.api("/api/account/email-code", { method: "POST", body: { email: email } }).then(function (res) {
            busy = false;
            send.disabled = false;
            if (res.status === 200) { stepCode(email, 60); return; }
            FX.toast(errText(res), true);
          }).catch(function () { busy = false; send.disabled = false; FX.toast(I18N.t("err_generic"), true); });
        });
        send.textContent = st("em_send");
        centered(send);
        box.appendChild(send);
        f.input.addEventListener("keydown", function (e) { if (e.key === "Enter") send.click(); });
        setTimeout(function () { try { f.input.focus(); } catch (e) {} }, 80);
      }

      function stepCode(email, wait) {
        stop();
        blurActive();
        FX.clear(box);
        box.appendChild(S.note(st("em_sent").replace("{e}", "\u2066" + email + "\u2069")));
        var f = textInputBox(I.lock, "text", "000000", st("em_verify"));
        f.input.setAttribute("inputmode", "numeric");
        f.input.setAttribute("autocomplete", "one-time-code");
        f.input.maxLength = 6;
        f.box.firstChild.style.display = "none";
        f.input.style.textAlign = "center";
        f.input.style.letterSpacing = ".4em";
        f.input.style.fontSize = "20px";
        f.input.style.fontWeight = "700";
        box.appendChild(f.box);

        var busy = false;
        function doVerify() {
          var code = f.input.value.replace(/\D/g, "");
          if (code.length !== 6 || busy) return;
          busy = true;
          f.box.style.opacity = ".6";
          FX.api("/api/account/email-verify", { method: "POST", body: { code: code } }).then(function (res) {
            busy = false;
            f.box.style.opacity = "";
            if (res.status === 200 && res.data && res.data.ok) {
              acc.email = res.data.email;
              acc.email_verified = true;
              onChange(acc);
              FX.toast(st("em_done"));
              stop();
              blurActive();
              refit();
              close();
              return;
            }
            f.input.value = "";
            FX.toast(errText(res), true);
            var e = res.data && res.data.error;
            if (e === "expired" || e === "too_many_attempts" || e === "no_code") stepEmail(email);
          }).catch(function () { busy = false; f.box.style.opacity = ""; f.input.value = ""; FX.toast(I18N.t("err_generic"), true); });
        }
        f.input.addEventListener("input", function () {
          f.input.value = f.input.value.replace(/\D/g, "").slice(0, 6);
          if (f.input.value.length === 6) doVerify();
        });

        var again = FX.button("e-box e-addlink", null, function () {
          if (again.disabled) return;
          again.disabled = true;
          FX.api("/api/account/email-code", { method: "POST", body: { email: email } }).then(function (res) {
            if (res.status === 200) { startCountdown(60); return; }
            FX.toast(errText(res), true);
            startCountdown(res.data && res.data.retry_after ? res.data.retry_after : 0);
          }).catch(function () { again.disabled = false; FX.toast(I18N.t("err_generic"), true); });
        });
        var againLabel = el("span", "e-val", "");
        againLabel.style.textAlign = "center";
        again.appendChild(againLabel);
        again.style.width = "100%";
        again.style.marginTop = "10px";
        again.style.border = "0";
        again.style.font = "inherit";
        again.style.justifyContent = "center";
        box.appendChild(again);

        function startCountdown(sec) {
          stop();
          var left = sec;
          function tick() {
            if (!document.body.contains(box)) { stop(); return; }
            if (left > 0) {
              again.disabled = true;
              againLabel.textContent = st("em_resend_in").replace("{s}", left);
              left--;
            } else {
              stop();
              again.disabled = false;
              againLabel.textContent = st("em_resend");
            }
          }
          tick();
          if (left > 0) timer = setInterval(tick, 1000);
        }
        startCountdown(wait || 0);

        var other = FX.button("e-box e-addlink", null, function () { stepEmail(email); });
        var otherLabel = el("span", "e-val", st("em_change"));
        otherLabel.style.textAlign = "center";
        other.appendChild(otherLabel);
        other.style.width = "100%";
        other.style.marginTop = "10px";
        other.style.border = "0";
        other.style.font = "inherit";
        other.style.justifyContent = "center";
        box.appendChild(other);
        setTimeout(function () { try { f.input.focus(); } catch (e) {} }, 80);
      }

      stepEmail("");
    });
  }

  // ---------- Birth year: a scroll wheel ----------
  function openBirth(acc, onChange) {
    S.page(st("by_title"), function (body, close) {
      body.appendChild(S.note(st("by_note")));
      var NOW = new Date().getFullYear();
      var MAX = NOW - 13, MIN = NOW - 86, ITEM = 44;
      var sel = acc.birth_year && acc.birth_year >= MIN && acc.birth_year <= MAX ? acc.birth_year : NOW - 25;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      var box = el("div", "e-wheel-box");
      box.appendChild(el("div", "e-wband"));
      var wheel = el("div", "e-wheel");
      wheel.setAttribute("role", "listbox");
      wheel.setAttribute("dir", "ltr");
      wheel.tabIndex = 0;
      var items = [];
      var frag = document.createDocumentFragment();
      for (var y = MIN; y <= MAX; y++) {
        (function (yy) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "e-wi";
          b.setAttribute("role", "option");
          b.appendChild(el("span", "sp"));
          b.appendChild(el("span", "", String(yy)));
          var age = el("span", "age", st("by_age").replace("{n}", NOW - yy));
          age.setAttribute("dir", "auto");
          b.appendChild(age);
          b.addEventListener("click", function () { goTo(yy); });
          frag.appendChild(b);
          items.push(b);
        })(y);
      }
      wheel.appendChild(frag);
      box.appendChild(wheel);
      body.appendChild(box);
      var hint = S.note(st("by_hint"));
      hint.style.marginTop = "8px";
      body.appendChild(hint);

      function goTo(year) {
        wheel.scrollTo({ top: (year - MIN) * ITEM, behavior: reduce ? "auto" : "smooth" });
      }
      // only the 5 rows around the middle are touched while scrolling
      var centred = -1, ticking = false;
      function paint() {
        ticking = false;
        var idx = Math.round(wheel.scrollTop / ITEM);
        idx = Math.max(0, Math.min(items.length - 1, idx));
        if (idx === centred) return;
        var i, n;
        if (centred > -1) {
          for (i = centred - 2; i <= centred + 2; i++) {
            n = items[i];
            if (n) { n.classList.remove("sel", "near"); n.setAttribute("aria-selected", "false"); }
          }
        }
        centred = idx;
        for (i = idx - 2; i <= idx + 2; i++) {
          n = items[i];
          if (!n) continue;
          if (i === idx) { n.classList.add("sel"); n.setAttribute("aria-selected", "true"); }
          else if (Math.abs(i - idx) === 1) n.classList.add("near");
        }
        sel = MIN + idx;
      }
      wheel.addEventListener("scroll", function () {
        if (!ticking) { ticking = true; requestAnimationFrame(paint); }
      }, { passive: true });
      function place() { wheel.scrollTop = (sel - MIN) * ITEM; paint(); }
      requestAnimationFrame(function () { place(); requestAnimationFrame(place); });
      setTimeout(place, 120);

      var busy = false;
      function commit(year) {
        if (busy) return;
        busy = true;
        save({ birth_year: year }, function (a) { onChange(a); close(); }, function () { busy = false; });
      }
      var ok = FX.button("e-pill", null, function () { commit(sel); });
      ok.textContent = st("ac_save");
      centered(ok);
      body.appendChild(ok);
      if (acc.birth_year) {
        var clr = clearButton(function () { commit(null); });
        clr.style.marginTop = "12px";
        clr.style.marginBottom = "0";
        body.appendChild(clr);
      }
    });
  }

  // ---------- Country ----------
  function openCountry(acc, onChange) {
    S.page(st("co_title"), function (body, close) {
      body.appendChild(S.note(st("co_note")));
      var s = textInputBox(I.pin, "text", st("co_search"), st("co_search"));
      s.box.style.marginBottom = "12px";
      body.appendChild(s.box);
      var busy = false;
      function pick(code) {
        if (busy) return;
        busy = true;
        blurActive();
        save({ country: code }, function (a) { onChange(a); close(); }, function () { busy = false; });
      }
      if (acc.country) body.appendChild(clearButton(function () { pick(null); }));
      var items = COUNTRY_CODES.map(function (c) {
        var name = countryName(c);
        return { code: c, name: name, key: (name + " " + countryName(c, "en") + " " + c).toLowerCase() };
      }).sort(function (a, b) { return a.name.localeCompare(b.name, I18N.lang); });
      var g = S.group();
      items.forEach(function (it) {
        it.row = S.row({ label: it.name, value: acc.country === it.code ? "\u2713" : "", noChev: true, onTap: function () { pick(it.code); } });
        var fl = flagEl(it.code, false);
        fl.style.marginInlineEnd = "12px";
        it.row.insertBefore(fl, it.row.firstChild);
        g.appendChild(it.row);
      });
      body.appendChild(g);
      s.input.addEventListener("input", function () {
        var q = s.input.value.trim().toLowerCase();
        while (g.firstChild) g.removeChild(g.firstChild);
        items.forEach(function (it) { if (!q || it.key.indexOf(q) !== -1) g.appendChild(it.row); });
      });
    });
  }

  // ---------- Account ----------
  function openAccount(me) {
    S.page(st("ac_title"), function (body) {
      var box = el("div");
      body.appendChild(box);
      box.appendChild(FX.msg(I18N.t("loading")));
      var acc = null;

      function onChange(a) { acc = a; render(); }

      function render() {
        FX.clear(box);
        var card = S.group("e-card");
        var prof = FX.button("row e-profile", null, function () { FX.haptic(); openEditProfile(me, acc, onChange); });
        prof.appendChild(avatar(me, "e-av"));
        var tx = el("span", "tx");
        tx.appendChild(el("span", "tt", (me && me.display_name) || "Flicksy"));
        tx.appendChild(el("span", "sub", st("ac_connected")));
        prof.appendChild(tx);
        var chev = el("span", "chev go");
        chev.innerHTML = S.CHEV;
        prof.appendChild(chev);
        card.appendChild(prof);
        box.appendChild(card);

        var info = S.group();
        info.appendChild(S.row({ label: st("ac_email"), value: acc.email || st("ac_unset"), ltr: !!acc.email, icon: I.mail, color: COLORS.mail, onTap: function () { openEmail(acc, onChange); } }));
        info.appendChild(S.row({ label: st("ac_birth"), value: acc.birth_year ? String(acc.birth_year) : st("ac_unset"), icon: I.cake, color: COLORS.cake, onTap: function () { openBirth(acc, onChange); } }));
        var cRow = S.row({ label: st("ac_country"), value: acc.country ? countryName(acc.country) : st("ac_unset"), icon: I.pin, color: COLORS.pin, onTap: function () { openCountry(acc, onChange); } });
        if (acc.country) {
          var cVal = cRow.querySelector(".val");
          if (cVal) {
            cVal.style.display = "inline-flex";
            cVal.style.alignItems = "center";
            cVal.style.gap = "8px";
            cVal.insertBefore(flagEl(acc.country, true), cVal.firstChild);
          }
        }
        info.appendChild(cRow);
        box.appendChild(info);

        box.appendChild(S.label(st("ac_gender")));
        box.appendChild(seg([{ key: "woman", label: st("ac_woman") }, { key: "man", label: st("ac_man") }, { key: "other", label: st("ac_other") }], acc.gender || "", function (key) {
          save({ gender: key }, function (a) { acc = a; }, function () { render(); });
        }));
        box.appendChild(S.note(st("ac_private")));

        box.appendChild(S.label(st("ac_identity")));
        var idg = S.group();
        var fid = flicksyId(me);
        idg.appendChild(S.row({
          label: st("ac_fid"), value: fid, ltr: true, noChev: true, icon: I.hash, color: COLORS.hash,
          onTap: function () { if (!fid) return; copyText(fid.replace(/\s/g, "")); FX.toast(st("ac_copied") + ": \u2066" + fid + "\u2069"); }
        }));
        idg.appendChild(S.row({ label: st("ac_tg"), value: st("ac_conn"), icon: I.tg, color: COLORS.tg }));
        box.appendChild(idg);
        box.appendChild(S.note(st("ac_idnote")));

        var del = FX.button("e-danger", null, confirmDelete);
        del.textContent = st("ac_delete");
        centered(del);
        del.style.marginTop = "18px";
        box.appendChild(del);
        box.appendChild(S.note(st("ac_delnote")));
      }

      FX.api("/api/account").then(function (res) {
        if (res.status !== 200 || !res.data || !res.data.account) {
          FX.clear(box);
          box.appendChild(FX.msg(FX.problem(res, "err_generic"), true));
          return;
        }
        acc = res.data.account;
        render();
      }).catch(function () { FX.clear(box); box.appendChild(FX.msg(I18N.t("err_generic"), true)); });
    });
  }

  // ---------- Edit profile ----------
  function lockedBox(text, ltr) {
    var b = el("div", "e-box locked");
    if (ltr) b.setAttribute("dir", "ltr");
    b.appendChild(el("span", "e-val", text));
    var lk = el("span", "e-lock");
    lk.innerHTML = I.lock;
    b.appendChild(lk);
    return b;
  }

  function openEditProfile(me, acc, onChange) {
    S.page(st("ep_title"), function (body) {
      var dirty = false;
      var saving = false;
      var save1 = FX.button("e-pill", null, function () {
        if (!dirty || saving) return;
        var socials = {};
        NET_ORDER.forEach(function (k) {
          var f = fields[k];
          if (f && f.box.parentNode) { var v = cleanNet(k, f.input.value); if (v) socials[k] = v; }
        });
        saving = true;
        save1.disabled = true;
        save({ bio: ta.value, socials: socials, socials_visible: showOn ? 1 : 0 }, function (a) {
          saving = false;
          dirty = false;
          NET_ORDER.forEach(function (k) { if (fields[k] && a.socials[k] !== undefined) fields[k].input.value = a.socials[k]; });
          onChange(a);
          FX.toast(st("ac_saved"));
        }, function () { saving = false; save1.disabled = false; });
      });
      save1.textContent = st("ep_save");
      centered(save1);
      save1.disabled = true;
      function markDirty() { if (!dirty) dirty = true; save1.disabled = false; }

      // the real profile header; tap it to change it
      var cover = el("div", "e-cover");
      var coverBanner = null;
      function drawCover(header) {
        if (coverBanner && coverBanner.parentNode) coverBanner.remove();
        coverBanner = FX.profileBanner ? FX.profileBanner(header, me && me.public_id) : el("div", "sp-banner sp-g1");
        cover.insertBefore(coverBanner, cover.firstChild);
      }
      drawCover(me && me.header);
      var chg = FX.button("e-chg", null, null);
      var chgIc = el("span", "e-chgic");
      chgIc.innerHTML = I.pen;
      chg.appendChild(chgIc);
      chg.appendChild(el("span", "", st("ep_chghead")));
      cover.appendChild(chg);
      cover.addEventListener("click", function () {
        if (!FX.openHeaderPicker) { S.soonToast(); return; }
        FX.openHeaderPicker(me, drawCover);
      });
      body.appendChild(cover);

      var row = el("div", "e-avrow");
      var wrap = el("span", "e-avwrap");
      wrap.appendChild(avatar(me, "e-av big"));
      var cam = FX.button("e-cam", null, S.soonToast);
      cam.innerHTML = I.cam;
      cam.setAttribute("aria-label", st("ep_fromtg"));
      wrap.appendChild(cam);
      row.appendChild(wrap);
      var from = el("span", "e-fromtg");
      from.innerHTML = I.tg;
      from.appendChild(el("span", "", st("ep_fromtg")));
      row.appendChild(from);
      body.appendChild(row);

      body.appendChild(S.label(st("ep_name")));
      body.appendChild(lockedBox((me && me.display_name) || "\u2014"));
      body.appendChild(S.label(st("ep_handle")));
      body.appendChild(lockedBox(me && me.username ? "@" + me.username : "\u2014", true));
      body.appendChild(S.note(st("ep_lock")));

      // bio
      body.appendChild(S.label(st("ep_bio")));
      var bioBox = el("label", "e-box e-bio");
      var ta = document.createElement("textarea");
      ta.rows = 3;
      ta.maxLength = 160;
      ta.placeholder = st("ep_bioph");
      ta.value = acc.bio || "";
      var count = el("span", "e-count", ta.value.length + "/160");
      ta.addEventListener("input", function () { count.textContent = ta.value.length + "/160"; markDirty(); });
      bioBox.appendChild(ta);
      bioBox.appendChild(count);
      body.appendChild(bioBox);

      // social links (only the username is saved)
      body.appendChild(S.label(st("ep_social")));
      var list = el("div", "e-stack");
      body.appendChild(list);
      var fields = {};
      var pool = NET_ORDER.slice();
      var selKey = null;

      var addBtn = FX.button("e-dashed", null, null);
      body.appendChild(addBtn);

      // the panel that opens under the dashed button: pick a place, type the name, see where it goes
      var panel = el("div", "e-addpanel");
      panel.style.display = "none";
      var plats = el("div", "e-plats");
      panel.appendChild(plats);
      var fld = el("div", "e-addfield");
      fld.setAttribute("dir", "ltr");
      var atMark = el("span", "e-at", "@");
      var addInput = document.createElement("input");
      addInput.type = "text";
      addInput.maxLength = 120;
      addInput.setAttribute("autocomplete", "off");
      addInput.setAttribute("autocapitalize", "none");
      addInput.setAttribute("spellcheck", "false");
      fld.appendChild(atMark);
      fld.appendChild(addInput);
      panel.appendChild(fld);
      var prev = el("div", "e-prev");
      panel.appendChild(prev);
      var acts = el("div", "e-acts");
      var cancelBtn = FX.button("e-sm", st("ac_cancel"), function () { closePanel(); });
      var okBtn = FX.button("e-sm main", st("ep_addlink"), function () { confirmAdd(); });
      okBtn.disabled = true;
      acts.appendChild(cancelBtn);
      acts.appendChild(okBtn);
      panel.appendChild(acts);
      body.appendChild(panel);

      function panelOpen() { return panel.style.display !== "none"; }
      function renderPlats() {
        FX.clear(plats);
        pool.forEach(function (k) {
          var net = NETS[k];
          var b = FX.button("e-pl" + (selKey === k ? " sel" : ""), null, function () { pick(k); });
          var ib = el("span", "e-brand");
          ib.innerHTML = ic(net.icon);
          b.appendChild(ib);
          b.appendChild(document.createTextNode(net.name));
          plats.appendChild(b);
        });
      }
      function updPreview() {
        FX.clear(prev);
        if (!selKey) { okBtn.disabled = true; return; }
        var net = NETS[selKey];
        var h = cleanNet(selKey, addInput.value);
        okBtn.disabled = !h;
        prev.appendChild(document.createTextNode(st(h ? "ep_linksto" : "ep_example") + " "));
        var u = el("b", "", net.url(h || net.sample));
        u.setAttribute("dir", "ltr");
        prev.appendChild(u);
      }
      // choosing a place never opens the keyboard: the person taps the field when ready
      function pick(k) {
        selKey = k;
        atMark.style.display = NETS[k].at ? "" : "none";
        addInput.placeholder = NETS[k].ph;
        renderPlats();
        updPreview();
      }
      function refreshAdd() {
        var done = pool.length === 0;
        addBtn.disabled = done;
        FX.clear(addBtn);
        var pl = el("span", "e-plus");
        pl.innerHTML = I.plus;
        addBtn.appendChild(pl);
        addBtn.appendChild(el("span", "", st(done ? "ep_alllinks" : "ep_addlink")));
        if (panelOpen()) {
          if (selKey && pool.indexOf(selKey) === -1) selKey = null;
          renderPlats();
          updPreview();
        }
      }
      function openPanel() {
        if (!pool.length) return;
        addBtn.style.display = "none";
        panel.style.display = "";
        addInput.value = "";
        pick(pool[0]);
        setTimeout(function () { if (panel.scrollIntoView) panel.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, 60);
      }
      function closePanel() {
        panel.style.display = "none";
        addBtn.style.display = "";
        addInput.value = "";
        selKey = null;
        refreshAdd();
      }
      function confirmAdd() {
        var k = selKey;
        var h = k ? cleanNet(k, addInput.value) : "";
        if (!k || !h) return;
        list.appendChild(netBox(k, h).box);
        pool.splice(pool.indexOf(k), 1);
        closePanel();
        markDirty();
      }
      addInput.addEventListener("input", updPreview);
      addInput.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); confirmAdd(); } });
      addBtn.addEventListener("click", openPanel);

      function netBox(key, value) {
        var net = NETS[key];
        var box = el("label", "e-box e-social");
        var brand = el("span", "e-brand");
        brand.innerHTML = ic(net.icon);
        var input = document.createElement("input");
        input.type = "text";
        input.placeholder = net.at ? "@" + net.ph : net.ph;
        input.maxLength = 120;
        input.value = value || "";
        input.setAttribute("aria-label", net.name);
        input.setAttribute("autocomplete", "off");
        input.setAttribute("autocapitalize", "none");
        input.addEventListener("input", markDirty);
        var rm = FX.button("e-rm", null, function (e) {
          if (e && e.preventDefault) e.preventDefault();
          box.remove();
          delete fields[key];
          if (pool.indexOf(key) === -1) { pool.push(key); pool.sort(function (a, b) { return NET_ORDER.indexOf(a) - NET_ORDER.indexOf(b); }); }
          refreshAdd();
          markDirty();
        });
        rm.innerHTML = I.x;
        rm.setAttribute("aria-label", net.name);
        box.appendChild(brand);
        box.appendChild(input);
        box.appendChild(rm);
        fields[key] = { box: box, input: input };
        return fields[key];
      }
      NET_ORDER.forEach(function (k) {
        if (acc.socials && acc.socials[k]) {
          list.appendChild(netBox(k, acc.socials[k]).box);
          pool.splice(pool.indexOf(k), 1);
        }
      });
      refreshAdd();
      body.appendChild(S.note(st("ep_socialnote")));

      var showOn = acc.socials_visible !== 0;
      var showBox = el("div", "e-box");
      showBox.style.marginTop = "14px";
      showBox.style.cursor = "default";
      showBox.appendChild(el("span", "e-val", st("ep_showsoc")));
      showBox.appendChild(S.sw(showOn, function (next) { showOn = next; markDirty(); }, st("ep_showsoc")));
      body.appendChild(showBox);

      // characters (picker comes later)
      body.appendChild(S.label(st("ep_chars")));
      var cn = S.note(st("ep_charsnote"));
      cn.style.margin = "0 4px 8px";
      body.appendChild(cn);
      var chars = el("div", "e-chars");
      var add = FX.button("e-char e-char-add", null, S.soonToast);
      var face = el("span", "e-face");
      face.innerHTML = I.plus;
      add.appendChild(face);
      add.appendChild(el("span", "e-charname", st("ep_add")));
      chars.appendChild(add);
      body.appendChild(chars);

      body.appendChild(save1);
      body.appendChild(el("p", "e-pillnote", st("ep_savenote")));
    });
  }

  FX.settingsItems.account = { label: function () { return st("ac_title"); }, open: openAccount };
})();
