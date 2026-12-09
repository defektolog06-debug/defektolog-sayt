/* Til tizimi: O‘zbekcha (uz) va Русский (ru).
   - DICT    — interfeys matnlari
   - CONTENT — mashq kontenti (so‘zlar, bo‘g‘inlar, topishmoqlar...) har til uchun alohida
   Metodika («kitob», lib/teacherContent.js) bu yerda YO‘Q: u serverdan keladi va faqat o‘zbekcha qoladi. */
var LANG = (function () {
  try { const v = JSON.parse(localStorage.getItem('nb_lang')); if (v === 'uz' || v === 'ru') return v; } catch (e) {}
  return 'uz';
})();

const DICT = {
  uz: {
    docTitle: 'Nutq-Bot — bolalar uchun defektologiya mashqlari',
    streakTitle: 'Ketma-ket kunlar', goalTitle: 'Kunlik maqsad: 50 yulduz', sndTitle: 'Ovoz', roleTitle: 'Rolni almashtirish', langTitle: 'Til / Язык',
    footer: 'Nutq-Bot · defektologiya va logopediya mashqlari · 3–12 yosh',
    meet: 'Tanishamiz!', phName: 'Ism', phSurname: 'Familiya', ageSel: 'Yoshingiz', pickAvatar: 'O‘zingizga rasm tanlang:', letsGo: 'Boshlaymiz! 🚀',
    payTitleDef: 'Premium obuna', som: 'so\'m', dayWord: 'kun',
    payStep1: 'Kartaga to\'lov qiling:', payStep2: 'Chek rasmini (yoki PDF) Telegramdagi botga yuboring.',
    payStep3: 'Admin to\'lovni tekshiradi va Premium <b>avtomatik</b> yoqiladi. Keyin pastdagi tugmani bosing.',
    checkStatus: '✅ Holatni tekshirish', toBot: '💬 Botga o\'tish', close: 'Yopish',
    gateTitle: 'Nutq-Botni Telegram orqali oching', gateText: 'Bu sayt Telegram Mini App sifatida ishlaydi. Botga kirib, «🚀 Saytni ochish» tugmasini bosing.',
    roleWho: 'Kim sifatida kirasiz?',
    roleTeacher: '1️⃣ 👩‍🏫 O‘qituvchi<br><small>Defektolog / Maxsus pedagog · faqat bot ruxsati bilan</small>',
    roleChild: '2️⃣ 👨‍👩‍👧 Bola va ota-ona<br><small>Saytdagi hamma mashqlar ochiq</small>',
    tdTitleDef: 'O‘qituvchi bo‘limi yopiq', otherRole: 'Boshqa yo‘nalishni tanlash',

    /* navigatsiya, bosh sahifa */
    navMethod: '📚 Metodika', navExercises: '🏠 Mashqlar', navAdmin: '🛡 Admin', navResults: '📊 Natijalar', navHome: '🏠 Bosh', navStickers: '🎁 Stikerlar', navAds: '📢 Reklama', navParent: '👨‍👩‍👧 Ota-ona',
    hello: 'Salom, {0}!', friend: 'do‘stim',
    dailyGoalLbl: '🎯 Kunlik maqsad: {0} / {1} ⭐', goalReached: '🏆 Bugungi maqsad bajarildi! Barakalla!', goalLeft: '{0} ⭐ qoldi — mashq qilib yulduz yig‘ing!',
    levelLbl: '🏆 {0}-daraja', starsLeft: '{0} ⭐ qoldi',
    dailyTasks: '🎯 Bugungi {0} topshiriq (bajarsangiz +5 ⭐):', ageTag: '{0}+ yosh',
    pcs: 'ta', nSyl: '{0} ta bo‘g‘in', listening: 'Eshiting...', soundIn: '«{0}» tovushi: {1}',
    pos0: 'boshida', pos1: 'o‘rtasida', pos2: 'oxirida',

    /* mashqlar nomi va tavsifi */
    'ex.speech.t': 'Nutq mashqlari', 'ex.speech.d': 'Artikulyatsion gimnastika, tovushlar, tez aytish',
    'ex.breath.t': 'Nafas mashqi', 'ex.breath.d': 'Nafasni to‘g‘ri olish va chiqarish',
    'ex.record.t': 'Ayt va tekshir', 'ex.record.d': 'Ovozingni yoz — dastur tahlil qiladi',
    'ex.listen.t': 'Eshitib top', 'ex.listen.d': 'So‘zni eshitib rasmni toping',
    'ex.animal.t': 'Kim qanday ovoz chiqaradi?', 'ex.animal.d': 'Hayvon ovozini eshitib toping',
    'ex.riddle.t': 'Topishmoq', 'ex.riddle.d': 'Topishmoqni tinglang va javobini toping',
    'ex.letter.t': 'Harfni top', 'ex.letter.d': 'Rasm qaysi harf bilan boshlanadi?',
    'ex.sndpos.t': 'Tovush qayerda?', 'ex.sndpos.d': 'Tovush so‘zning boshida, o‘rtasida yoki oxirida',
    'ex.clap.t': 'Bo‘g‘inni chapak qil', 'ex.clap.d': 'So‘zda nechta bo‘g‘in bor?',
    'ex.syll.t': 'Bo‘g‘in terish', 'ex.syll.d': 'Bo‘g‘inlardan so‘z tuzish',
    'ex.anagram.t': 'So‘z tuz', 'ex.anagram.d': 'Aralashgan harflardan so‘z tuzing',
    'ex.missing.t': 'Harfni to‘ldir', 'ex.missing.d': 'So‘zdagi tushib qolgan harf',
    'ex.readword.t': 'So‘zni o‘qi', 'ex.readword.d': 'Rasmga mos so‘zni toping',
    'ex.spell.t': 'To‘g‘ri yoz', 'ex.spell.d': 'Imloni tanlab o‘rganish',
    'ex.trace.t': 'Harf yozish', 'ex.trace.d': 'Barmoq bilan harfni chizish',
    'ex.odd.t': 'Ortiqchasini top', 'ex.odd.d': 'Mantiqiy fikrlash',
    'ex.pattern.t': 'Qatorni davom ettir', 'ex.pattern.d': 'Qonuniyatni topib davom ettiring',
    'ex.opp.t': 'Qarama-qarshi so‘z', 'ex.opp.d': 'Katta – kichik, issiq – sovuq...',
    'ex.count.t': 'Sanash', 'ex.count.d': 'Nechta ekanini sanang',
    'ex.add.t': 'Qo‘shish', 'ex.add.d': 'Rasmlarni qo‘shib sanang',
    'ex.color.t': 'Ranglar', 'ex.color.d': 'Ranglarning nomini o‘rganing',
    'ex.shape.t': 'Shakllar', 'ex.shape.d': 'Doira, kvadrat, uchburchak...',
    'ex.memory.t': 'Xotira o‘yini', 'ex.memory.d': 'Bir xil rasmlarni toping',

    /* savol sarlavhalari */
    'qz.letter': 'Rasm qaysi harf bilan boshlanadi?', 'qz.missing': 'Yetishmayotgan harfni toping', 'qz.spell': 'Qaysi so‘z to‘g‘ri yozilgan?',
    'qz.listen': 'Eshiting va rasmni toping', 'qz.readword': 'Rasmga mos so‘zni toping', 'qz.odd': 'Qaysi biri ortiqcha?',
    'qz.opp': 'Qarama-qarshi so‘zni toping', 'qz.count': 'Nechta? Sanang!', 'qz.color': 'Bu qanday rang?', 'qz.animal': 'Kim bunday ovoz chiqaradi?',
    'qz.shape': 'Bu qanday shakl?', 'qz.sndpos': 'Tovush so‘zning qayerida?', 'qz.pattern': 'Qatorni davom ettiring', 'qz.add': 'Qo‘shing!', 'qz.riddle': 'Topishmoqni toping!',

    /* umumiy o'yin matnlari */
    listenBtn: '🔊 Tinglash', tryAgain: 'Yana urinib ko‘ring 🙂', tryAgainClap: 'Yana urinib ko‘ring 🙂 So‘zni tinglab, bo‘g‘inlarni sanang.',
    bravo: '🎉 Barakalla!', great: '🎉 Zo‘r!', correctOf: '{0} / {1} to‘g‘ri', perfect: '🌟 Mukammal! +3 ⭐', sentToBot: '📨 Natija botga yuborildi',
    playAgain: 'Yana o‘ynash', again: 'Yana', homePage: 'Bosh sahifa', wordsOk: '{0} / {1} so‘z xatosiz tuzildi',
    toastSticker: '🎁 Yangi stiker: ', toastLevel: '🏆 Yangi daraja: {0}!', toastGoal: '🏆 Kunlik maqsad: {0} ⭐ bajarildi! +10 ⭐ sovg‘a',
    toastDaily: '🎁 Kunlik topshiriq bajarildi! +5 ⭐', toastCombo: '🔥 {0} ta ketma-ket! +1 ⭐', toastFast: '⚡ Tezkor javob! +1 ⭐',
    sylTitle: 'Bo‘g‘inlarni tartib bilan bosing', anaTitle: 'Harflarni to‘g‘ri tartibda bosing',

    /* nutq mashqlari */
    speechH1: '🗣 Nutq mashqlari', speechP: 'Kattalar bilan birga, ko‘zgu oldida bajaring. Har bir mashq 5–10 soniya.',
    speechH2a: '1. Artikulyatsion gimnastika', gymDone: 'Bajardim', gymDoneOk: '✔ Bajarildi',
    speechH2b: '2. Tovushni mashq qilish', speechPickSound: 'Tovushni tanlang, so‘zni bosib eshiting va takrorlang:', pickSoundHint: 'Tovushni tanlang 👆',
    speechH2c: '3. Tez aytishlar', speechNote: 'Eslatma: bola nutqida jiddiy kamchilik bo‘lsa, logoped-defektolog ko‘rigidan o‘tkazing.',

    /* nafas */
    breathH1: '🎈 Nafas mashqi', breathP: 'To‘g‘ri nafas olish va chiqarish tovushlarni aniq aytishga yordam beradi.', breathReady: 'Tayyormisiz?', breathStart: 'Boshlash',
    breathDone: '🎉 Barakalla! 3 marta bajardingiz', breathIn: '{0}/3 · Burun orqali chuqur nafas oling 🌬', breathHold: 'Ushlab turing ✋', breathOut: 'Og\'iz orqali sekin puflang 💨',

    /* ayt va tekshir */
    'v.silent': 'Ovoz eshitilmadi', 'v.correct': 'To‘g‘ri aytildi!', 'v.close': 'Deyarli to‘g‘ri', 'v.different': 'Boshqacha eshitildi',
    'v.good': 'Juda yaxshi!', 'v.ok': 'Yomon emas', 'v.weak': 'Yana bir urinib ko‘ring',
    recH1: '🎙 Ayt va tekshir', recP: 'Namunani tinglang, so‘ng so‘zni baland va aniq ayting. Dastur ovozingizni tahlil qiladi.',
    recSylHint: '{0} ta bo‘g‘in', recSample: '🔊 Namuna', recSpeak: '🎙 Gapiring', recStop: '⏹ Tugatish',
    recNoteSTT: '🧠 So‘z tanish: brauzer ruxsat bersa ishlaydi.', recNoteNoSTT: '📊 Bu qurilmada so‘z tanish yo‘q — ovoz kuchi, davomiyligi va bo‘g‘in ritmi tahlil qilinadi.',
    recDisclaimer: ' Bu taxminiy tahlil bo‘lib, logoped ko‘rigi o‘rnini bosmaydi.',
    recNoMic: 'Brauzeringiz mikrofondan foydalanishni qo‘llamaydi.', recMicDenied: 'Mikrofonga ruxsat bering (Telegram yoki brauzer sozlamalarida).',
    recFail: 'Ovozni tahlil qilib bo‘lmadi.', recListening: '🎤 Eshitilmoqda… so‘zni ayting', recAnalyzing: '⏳ Tahlil qilinmoqda…',
    lvGood: 'yaxshi', lvLow: 'past', lvVeryLow: 'juda past', recVol: '🔈 Ovoz kuchi: {0}', recDur: '⏱ Davomiylik: {0} s', recSyl: '🧩 Bo‘g‘in: {0} / {1}',
    recHeard: '🧠 Eshitilgan: «{0}» ({1}% o‘xshash)', recPlay: '▶ Eshitish', recRetry: '🔁 Qayta', recFinish: 'Tugatish', recNext: 'Keyingi ➜',
    recAvg: 'O‘rtacha natija: {0}%', recGoodWords: '{0} / {1} so‘z yaxshi aytildi',

    /* chapak, chizish, xotira */
    clapTitle: 'Har bir bo‘g‘inda 👏 ni bosing', clapReady: '✅ Tayyor', clapReset: '↺ Qaytadan',
    traceH1: '🖍 Harfni barmoq bilan chizing', traceClear: '🧽 Tozalash', traceNext: 'Keyingi harf ➜',
    memH1: '🧠 Xotira o‘yini', memPairs: '{0} juft', memMoves: 'Yurishlar: {0}', memWin: '🎉 Barakalla! {0} yurishda topdingiz',
    stickersH1: '🎁 Stikerlarim', stickersP: 'Har 10 ⭐ uchun yangi stiker ochiladi. Ochilgan: <b>{0} / {1}</b>',

    /* reklama */
    loading: 'Yuklanmoqda…', refH1a: '📢 Nutq-Botni tavsiya qiling', refH1b: '📢 Reklama va takliflar', refH2: '🎁 Do‘stingizni taklif qiling!',
    refP: 'Shaxsiy havolangizni Telegram, Instagram yoki boshqa joylarda ulashing. Yangi foydalanuvchi havolangiz orqali kirib, profilini to‘ldirsa, sizga <b>+{0} ⭐</b> beriladi.',
    refNoBot: 'Bot username sozlanmagan. Railway Variables ichida BOT_USERNAME ni kiriting.', refCopy: '🔗 Havolani nusxalash', refShare: '📤 Ulashish',
    refJoined: 'Taklifingiz orqali qo‘shilganlar', refBonus: 'Jami bonus yulduzlar', refHow: 'Qanday bonus olasiz?',
    refS1: '1. Havolani ulashing.', refS2: '2. Do‘stingiz havola orqali botga kirsin.', refS3: '3. Profilini to‘ldirsin.', refS4: '4. Sizga {0} ⭐ avtomatik qo‘shiladi.',
    refOnce: 'Har bir yangi foydalanuvchi uchun bonus faqat bir marta beriladi.', refErrH1: '📢 Reklama', refErr: 'Ma’lumotlarni yuklab bo‘lmadi. Telegram ichidan qayta urinib ko‘ring.',
    refShareText: 'Nutq-Bot — bolalar uchun qiziqarli nutq va logopediya mashqlari! Saytga mening havolam orqali kiring:',
    refCopied: 'Havola nusxalandi!', refSelect: 'Havolani belgilang va nusxalang.',

    /* ota-ona paneli */
    parH1: '👨‍👩‍👧 Ota-ona va o‘qituvchi paneli', parYears: '{0} yosh',
    parLine: '🔥 {0} kun ketma-ket · ⭐ {1} · 🏆 {2}-daraja · ⏱ {3} daqiqa o‘ynadi', parToday: '🎯 Bugun: <b>{0} / {1} ⭐</b>',
    parEditProfile: 'Profilni o‘zgartirish', parSent: '📨 Har bir bajarilgan mashq natijasi Telegramdagi botga avtomatik yuboriladi. Bugungi hisobot: botda /natija',
    parResults: '📊 Natijalar (birinchi urinishda to‘g‘ri)', parWeak: 'Eng ko‘p xato: <b>{0}</b>. Shu mashqni ko‘proq takrorlang.',
    parNoData: 'Tavsiya berish uchun hali yetarli ma’lumot yo‘q. Bolaga mashqlarni o‘ynatib ko‘ring.',
    parSettings: '⚙️ Sozlamalar', parSound: 'Ovoz va tovush effektlari', parVoice: 'Ovoz (nutq):', parAuto: 'Avtomatik', parTest: '🔊 Sinash',
    parNoTTS: '⚠️ Bu qurilmada nutq ovozi (TTS) topilmadi. Telefon sozlamalaridan «Matndan nutq» ovozini yoqing.',
    parVoiceOk: '✅ Ovoz: {0}', parVoiceFallback: 'ℹ️ O‘zbek ovozi topilmadi — o‘xshash ovoz ishlatiladi: {0}',
    parOpts: 'Javob variantlari:', parByAge: 'Yoshga qarab (tavsiya)', parNOpts: '{0} ta', parTotal: 'Har mashqda savollar soni:', parReset: 'Natijalarni tozalash',
    parLang: 'Til:', testPhrase: 'Salom! Men Nutq-Bot. Olma, uzum, non.',
    resetConfirm: 'Barcha yulduz va natijalar o‘chadi. Davom etasizmi?',
    noVoice: '🔇 Bu qurilmada nutq ovozi topilmadi. Telefon sozlamalaridan «Matndan nutq» (TTS) ovozini yoqing.',

    /* profil */
    errName: 'Ismingizni yozing.', errSurname: 'Familiyangizni yozing.', errAge: 'Yoshingizni tanlang (3–12).',

    /* premium, vaqt */
    payTimeUpTitle: 'Tekin vaqt tugadi ⏰', payTimeUpText: 'Tekin vaqt tugadi. Davom etish uchun Premium oling.', payAllText: 'Barcha mashqlardan cheksiz foydalaning.',
    notSet: 'sozlanmagan', cantLoad: 'yuklab bo‘lmadi', viaTelegram: 'Telegram orqali ko‘rinadi', checking: 'Tekshirilmoqda…', premActive: '✅ Premium faol!',
    premNot: 'Premium hali faol emas. Chek yuborilganini va admin tasdiqlashini kuting.', noServer: 'Server bilan aloqa yo‘q. Keyinroq urinib ko‘ring.',
    premDays: '👑 Premium: {0} kun', freeLeft: '⏱ Tekin: {0}', serverWarn: '⚠️ Server',

    /* o'qituvchi, admin (interfeys matni; metodika matni o'zgarmaydi) */
    tmH1: '📚 Defektolog metodikasi', tmFail: 'Yuklab bo‘lmadi. Ruxsatingiz bekor qilingan bo‘lishi yoki server bilan aloqa yo‘qligi mumkin.', tmRetry: 'Qayta urinish',
    tmH1s: '📚 Metodika', tmIntro: '{0} uchun metodik materiallar: diagnostika, korreksiya bosqichlari, mashqlar, hujjatlar.',
    tmSearch: '🔎 Qidirish (masalan: dizartriya, tovush, reja)', tmNote: 'Materiallar metodik yo‘riqnoma bo‘lib, tibbiy tashxis o‘rnini bosmaydi. Bolaning individual holatiga qarab moslang va kerak bo‘lsa shifokorga yo‘naltiring.',
    tmEmpty: 'Hech narsa topilmadi.', tmUzOnly: '',
    'spec.Defektolog': 'Defektolog', 'spec.Maxsus pedagog': 'Maxsus pedagog',
    admH1: '🛡 Admin kuzatuvi', admFail: 'Yuklab bo‘lmadi (ruxsat yo‘q yoki server bilan aloqa yo‘q).', admH1s: '🛡 Admin',
    admTotals: '👧👦 Bolalar: <b>{0}</b> · 👩‍🏫 O‘qituvchilar: <b>{1}</b> · 🏆 Bugun {2} ⭐ ga yetdi: <b>{3}</b>', admLive: '📡 Jonli xabarlar: <b>{0}</b> <small>(botda /live on | /live off)</small>',
    admOn: 'yoqilgan', admOff: 'o‘chirilgan', admToday: '📅 Bugun kim nima qildi', thChild: 'Bola', thEx: 'Mashq', thRight: 'To‘g‘ri', thLast: 'So‘nggi',
    admNoToday: 'Bugun hali mashq bajarilmadi.', admRecent: '🕘 So‘nggi mashqlar', admNoRecent: 'Hali yozuv yo‘q.',
    admNote: 'Sahifa har 15 soniyada yangilanadi. Batafsil: botda /report, /children, /child &lt;id&gt;.',
    'den.none.t': 'O‘qituvchi bo‘limi yopiq', 'den.none.x': 'Bu bo‘limga faqat admin ruxsat bergan Defektolog va Maxsus pedagoglar kira oladi. Botga o‘tib, /teacher orqali ariza yuboring.',
    'den.pending.t': 'Ariza ko‘rib chiqilmoqda ⏳', 'den.pending.x': 'Arizangiz adminga yuborilgan. Ruxsat berilgach, botdan xabar keladi — keyin «Holatni tekshirish» tugmasini bosing.',
    'den.rejected.t': 'Ariza tasdiqlanmadi', 'den.rejected.x': 'Ma’lumotlarni to‘liqroq yozib, botda /teacher orqali qayta ariza yuborishingiz mumkin.',
    'den.revoked.t': 'Ruxsat bekor qilingan', 'den.revoked.x': 'Ruxsat bekor qilingan. Savollar bo‘lsa, admin bilan bog‘laning yoki botda /teacher orqali qayta ariza yuboring.',
    'den.error.t': 'Server bilan aloqa yo‘q', 'den.error.x': 'Holatni tekshirib bo‘lmadi. Birozdan so‘ng qayta urinib ko‘ring.'
  },

  ru: {
    docTitle: 'Nutq-Bot — дефектологические упражнения для детей',
    streakTitle: 'Дней подряд', goalTitle: 'Дневная цель: 50 звёзд', sndTitle: 'Звук', roleTitle: 'Сменить роль', langTitle: 'Til / Язык',
    footer: 'Nutq-Bot · дефектологические и логопедические упражнения · 3–12 лет',
    meet: 'Давайте познакомимся!', phName: 'Имя', phSurname: 'Фамилия', ageSel: 'Ваш возраст', pickAvatar: 'Выберите себе картинку:', letsGo: 'Начинаем! 🚀',
    payTitleDef: 'Premium-подписка', som: 'сум', dayWord: 'дней',
    payStep1: 'Переведите оплату на карту:', payStep2: 'Отправьте фото чека (или PDF) боту в Telegram.',
    payStep3: 'Админ проверит оплату, и Premium включится <b>автоматически</b>. Затем нажмите кнопку ниже.',
    checkStatus: '✅ Проверить статус', toBot: '💬 Перейти к боту', close: 'Закрыть',
    gateTitle: 'Откройте Nutq-Bot через Telegram', gateText: 'Этот сайт работает как мини-приложение Telegram. Зайдите в бота и нажмите кнопку «🚀 Saytni ochish».',
    roleWho: 'В какой роли вы входите?',
    roleTeacher: '1️⃣ 👩‍🏫 Педагог<br><small>Дефектолог / Специальный педагог · только с разрешения через бота</small>',
    roleChild: '2️⃣ 👨‍👩‍👧 Ребёнок и родитель<br><small>Все упражнения на сайте открыты</small>',
    tdTitleDef: 'Раздел для педагогов закрыт', otherRole: 'Выбрать другой раздел',

    navMethod: '📚 Методика', navExercises: '🏠 Упражнения', navAdmin: '🛡 Админ', navResults: '📊 Результаты', navHome: '🏠 Главная', navStickers: '🎁 Стикеры', navAds: '📢 Реклама', navParent: '👨‍👩‍👧 Родителям',
    hello: 'Привет, {0}!', friend: 'друг',
    dailyGoalLbl: '🎯 Дневная цель: {0} / {1} ⭐', goalReached: '🏆 Сегодняшняя цель выполнена! Молодец!', goalLeft: 'Осталось {0} ⭐ — занимайтесь и собирайте звёзды!',
    levelLbl: '🏆 {0}-й уровень', starsLeft: 'Осталось {0} ⭐',
    dailyTasks: '🎯 Задания на сегодня: {0} (выполните — получите +5 ⭐):', ageTag: 'от {0} лет',
    pcs: 'шт.', nSyl: '{0} сл.', listening: 'Слушайте...', soundIn: 'Звук «{0}»: {1}',
    pos0: 'в начале', pos1: 'в середине', pos2: 'в конце',

    'ex.speech.t': 'Речевые упражнения', 'ex.speech.d': 'Артикуляционная гимнастика, звуки, скороговорки',
    'ex.breath.t': 'Дыхательное упражнение', 'ex.breath.d': 'Правильный вдох и выдох',
    'ex.record.t': 'Скажи и проверь', 'ex.record.d': 'Запиши голос — программа его проанализирует',
    'ex.listen.t': 'Послушай и найди', 'ex.listen.d': 'Послушайте слово и найдите картинку',
    'ex.animal.t': 'Кто как говорит?', 'ex.animal.d': 'Послушайте звук и найдите животное',
    'ex.riddle.t': 'Загадка', 'ex.riddle.d': 'Послушайте загадку и найдите отгадку',
    'ex.letter.t': 'Найди букву', 'ex.letter.d': 'С какой буквы начинается слово?',
    'ex.sndpos.t': 'Где звук?', 'ex.sndpos.d': 'Звук в начале, в середине или в конце слова',
    'ex.clap.t': 'Хлопни слоги', 'ex.clap.d': 'Сколько слогов в слове?',
    'ex.syll.t': 'Собери из слогов', 'ex.syll.d': 'Составьте слово из слогов',
    'ex.anagram.t': 'Составь слово', 'ex.anagram.d': 'Составьте слово из перемешанных букв',
    'ex.missing.t': 'Вставь букву', 'ex.missing.d': 'Пропущенная буква в слове',
    'ex.readword.t': 'Прочитай слово', 'ex.readword.d': 'Найдите слово, подходящее к картинке',
    'ex.spell.t': 'Пиши правильно', 'ex.spell.d': 'Учимся выбирать верное написание',
    'ex.trace.t': 'Пишем буквы', 'ex.trace.d': 'Рисуем букву пальцем',
    'ex.odd.t': 'Найди лишнее', 'ex.odd.d': 'Логическое мышление',
    'ex.pattern.t': 'Продолжи ряд', 'ex.pattern.d': 'Найдите закономерность и продолжите',
    'ex.opp.t': 'Противоположные слова', 'ex.opp.d': 'Большой – маленький, горячий – холодный...',
    'ex.count.t': 'Счёт', 'ex.count.d': 'Посчитайте, сколько предметов',
    'ex.add.t': 'Сложение', 'ex.add.d': 'Сложите картинки и посчитайте',
    'ex.color.t': 'Цвета', 'ex.color.d': 'Учим названия цветов',
    'ex.shape.t': 'Фигуры', 'ex.shape.d': 'Круг, квадрат, треугольник...',
    'ex.memory.t': 'Игра на память', 'ex.memory.d': 'Найдите одинаковые картинки',

    'qz.letter': 'С какой буквы начинается слово?', 'qz.missing': 'Найдите пропущенную букву', 'qz.spell': 'Какое слово написано правильно?',
    'qz.listen': 'Послушайте и найдите картинку', 'qz.readword': 'Найдите слово к картинке', 'qz.odd': 'Что здесь лишнее?',
    'qz.opp': 'Найдите противоположное слово', 'qz.count': 'Сколько? Посчитайте!', 'qz.color': 'Какого это цвета?', 'qz.animal': 'Кто так говорит?',
    'qz.shape': 'Какая это фигура?', 'qz.sndpos': 'Где в слове этот звук?', 'qz.pattern': 'Продолжите ряд', 'qz.add': 'Сложите!', 'qz.riddle': 'Отгадайте загадку!',

    listenBtn: '🔊 Послушать', tryAgain: 'Попробуйте ещё раз 🙂', tryAgainClap: 'Попробуйте ещё раз 🙂 Послушайте слово и посчитайте слоги.',
    bravo: '🎉 Молодец!', great: '🎉 Здорово!', correctOf: '{0} / {1} верно', perfect: '🌟 Отлично! +3 ⭐', sentToBot: '📨 Результат отправлен боту',
    playAgain: 'Играть ещё', again: 'Ещё', homePage: 'На главную', wordsOk: '{0} / {1} слов составлено без ошибок',
    toastSticker: '🎁 Новый стикер: ', toastLevel: '🏆 Новый уровень: {0}!', toastGoal: '🏆 Дневная цель: {0} ⭐ выполнена! Подарок +10 ⭐',
    toastDaily: '🎁 Задания дня выполнены! +5 ⭐', toastCombo: '🔥 {0} подряд! +1 ⭐', toastFast: '⚡ Быстрый ответ! +1 ⭐',
    sylTitle: 'Нажимайте слоги по порядку', anaTitle: 'Нажимайте буквы в правильном порядке',

    speechH1: '🗣 Речевые упражнения', speechP: 'Выполняйте вместе со взрослыми, перед зеркалом. Каждое упражнение — 5–10 секунд.',
    speechH2a: '1. Артикуляционная гимнастика', gymDone: 'Готово', gymDoneOk: '✔ Выполнено',
    speechH2b: '2. Тренируем звук', speechPickSound: 'Выберите звук, нажмите на слово, послушайте и повторите:', pickSoundHint: 'Выберите звук 👆',
    speechH2c: '3. Скороговорки', speechNote: 'Примечание: если в речи ребёнка есть серьёзные нарушения, обратитесь к логопеду-дефектологу.',

    breathH1: '🎈 Дыхательное упражнение', breathP: 'Правильный вдох и выдох помогают чётко произносить звуки.', breathReady: 'Готовы?', breathStart: 'Начать',
    breathDone: '🎉 Молодец! Вы выполнили 3 раза', breathIn: '{0}/3 · Глубоко вдохните носом 🌬', breathHold: 'Задержите дыхание ✋', breathOut: 'Медленно выдохните ртом 💨',

    'v.silent': 'Голос не слышно', 'v.correct': 'Сказано верно!', 'v.close': 'Почти верно', 'v.different': 'Прозвучало иначе',
    'v.good': 'Очень хорошо!', 'v.ok': 'Неплохо', 'v.weak': 'Попробуйте ещё раз',
    recH1: '🎙 Скажи и проверь', recP: 'Послушайте образец, затем скажите слово громко и чётко. Программа проанализирует ваш голос.',
    recSylHint: 'слогов: {0}', recSample: '🔊 Образец', recSpeak: '🎙 Говорите', recStop: '⏹ Завершить',
    recNoteSTT: '🧠 Распознавание слов: работает, если браузер разрешит.', recNoteNoSTT: '📊 На этом устройстве нет распознавания слов — анализируются громкость, длительность и ритм слогов.',
    recDisclaimer: ' Это приблизительный анализ, он не заменяет осмотр логопеда.',
    recNoMic: 'Ваш браузер не поддерживает использование микрофона.', recMicDenied: 'Разрешите доступ к микрофону (в настройках Telegram или браузера).',
    recFail: 'Не удалось проанализировать голос.', recListening: '🎤 Слушаю… скажите слово', recAnalyzing: '⏳ Идёт анализ…',
    lvGood: 'хорошая', lvLow: 'низкая', lvVeryLow: 'очень низкая', recVol: '🔈 Громкость: {0}', recDur: '⏱ Длительность: {0} с', recSyl: '🧩 Слоги: {0} / {1}',
    recHeard: '🧠 Распознано: «{0}» (сходство {1}%)', recPlay: '▶ Прослушать', recRetry: '🔁 Ещё раз', recFinish: 'Завершить', recNext: 'Дальше ➜',
    recAvg: 'Средний результат: {0}%', recGoodWords: '{0} / {1} слов сказано хорошо',

    clapTitle: 'Нажимайте 👏 на каждый слог', clapReady: '✅ Готово', clapReset: '↺ Заново',
    traceH1: '🖍 Рисуйте букву пальцем', traceClear: '🧽 Стереть', traceNext: 'Следующая буква ➜',
    memH1: '🧠 Игра на память', memPairs: '{0} пар', memMoves: 'Ходов: {0}', memWin: '🎉 Молодец! Вы нашли все пары за {0} ходов',
    stickersH1: '🎁 Мои стикеры', stickersP: 'За каждые 10 ⭐ открывается новый стикер. Открыто: <b>{0} / {1}</b>',

    loading: 'Загрузка…', refH1a: '📢 Расскажите о Nutq-Bot', refH1b: '📢 Реклама и приглашения', refH2: '🎁 Пригласите друга!',
    refP: 'Поделитесь личной ссылкой в Telegram, Instagram или в других местах. Когда новый пользователь зайдёт по вашей ссылке и заполнит профиль, вы получите <b>+{0} ⭐</b>.',
    refNoBot: 'Имя бота (username) не настроено. Укажите BOT_USERNAME в Railway Variables.', refCopy: '🔗 Скопировать ссылку', refShare: '📤 Поделиться',
    refJoined: 'Пришли по вашему приглашению', refBonus: 'Всего бонусных звёзд', refHow: 'Как получить бонус?',
    refS1: '1. Поделитесь ссылкой.', refS2: '2. Друг заходит в бота по ссылке.', refS3: '3. Друг заполняет профиль.', refS4: '4. Вам автоматически добавляется {0} ⭐.',
    refOnce: 'За каждого нового пользователя бонус начисляется только один раз.', refErrH1: '📢 Реклама', refErr: 'Не удалось загрузить данные. Попробуйте ещё раз из Telegram.',
    refShareText: 'Nutq-Bot — интересные речевые и логопедические упражнения для детей! Заходите на сайт по моей ссылке:',
    refCopied: 'Ссылка скопирована!', refSelect: 'Выделите ссылку и скопируйте её.',

    parH1: '👨‍👩‍👧 Панель родителя и педагога', parYears: '{0} лет',
    parLine: '🔥 {0} дн. подряд · ⭐ {1} · 🏆 {2}-й уровень · ⏱ играл(а) {3} мин.', parToday: '🎯 Сегодня: <b>{0} / {1} ⭐</b>',
    parEditProfile: 'Изменить профиль', parSent: '📨 Результат каждого выполненного упражнения автоматически отправляется боту в Telegram. Отчёт за сегодня: в боте /natija',
    parResults: '📊 Результаты (верно с первой попытки)', parWeak: 'Больше всего ошибок: <b>{0}</b>. Повторяйте это упражнение чаще.',
    parNoData: 'Пока недостаточно данных для рекомендации. Дайте ребёнку позаниматься.',
    parSettings: '⚙️ Настройки', parSound: 'Озвучка и звуковые эффекты', parVoice: 'Голос (речь):', parAuto: 'Автоматически', parTest: '🔊 Проверить',
    parNoTTS: '⚠️ На этом устройстве нет голоса озвучки (TTS). Включите русский голос «Синтез речи» в настройках телефона.',
    parVoiceOk: '✅ Голос: {0}', parVoiceFallback: '',
    parOpts: 'Варианты ответа:', parByAge: 'По возрасту (рекомендуется)', parNOpts: '{0} шт.', parTotal: 'Вопросов в каждом упражнении:', parReset: 'Очистить результаты',
    parLang: 'Язык:', testPhrase: 'Привет! Я Нутк-Бот. Яблоко, виноград, хлеб.',
    resetConfirm: 'Все звёзды и результаты будут удалены. Продолжить?',
    noVoice: '🔇 На этом устройстве нет русского голоса озвучки. Включите русский голос «Синтез речи» (TTS) в настройках телефона, иначе слова не будут произноситься по-русски.',

    errName: 'Напишите своё имя.', errSurname: 'Напишите свою фамилию.', errAge: 'Выберите возраст (3–12).',

    payTimeUpTitle: 'Бесплатное время закончилось ⏰', payTimeUpText: 'Бесплатное время закончилось. Оформите Premium, чтобы продолжить.', payAllText: 'Пользуйтесь всеми упражнениями без ограничений.',
    notSet: 'не настроено', cantLoad: 'не удалось загрузить', viaTelegram: 'Отображается в Telegram', checking: 'Проверяем…', premActive: '✅ Premium активен!',
    premNot: 'Premium пока не активен. Дождитесь, пока вы отправите чек и админ подтвердит оплату.', noServer: 'Нет связи с сервером. Попробуйте позже.',
    premDays: '👑 Premium: {0} дн.', freeLeft: '⏱ Бесплатно: {0}', serverWarn: '⚠️ Сервер',

    tmH1: '📚 Методика дефектолога', tmFail: 'Не удалось загрузить. Возможно, ваше разрешение отозвано или нет связи с сервером.', tmRetry: 'Повторить',
    tmH1s: '📚 Методика', tmIntro: 'Методические материалы для специальности «{0}»: диагностика, этапы коррекции, упражнения, документы.',
    tmSearch: '🔎 Поиск (например: дизартрия, звук, план)', tmNote: 'Материалы являются методическими рекомендациями и не заменяют медицинский диагноз. Адаптируйте их под конкретного ребёнка и при необходимости направляйте к врачу.',
    tmEmpty: 'Ничего не найдено.', tmUzOnly: 'ℹ️ Методические материалы («книга») доступны только на узбекском языке.',
    'spec.Defektolog': 'Дефектолог', 'spec.Maxsus pedagog': 'Специальный педагог',
    admH1: '🛡 Наблюдение администратора', admFail: 'Не удалось загрузить (нет доступа или нет связи с сервером).', admH1s: '🛡 Админ',
    admTotals: '👧👦 Детей: <b>{0}</b> · 👩‍🏫 Педагогов: <b>{1}</b> · 🏆 Достигли {2} ⭐ сегодня: <b>{3}</b>', admLive: '📡 Живые сообщения: <b>{0}</b> <small>(в боте /live on | /live off)</small>',
    admOn: 'включены', admOff: 'выключены', admToday: '📅 Кто что делал сегодня', thChild: 'Ребёнок', thEx: 'Упр.', thRight: 'Верно', thLast: 'Последнее',
    admNoToday: 'Сегодня ещё не выполнено ни одного упражнения.', admRecent: '🕘 Последние упражнения', admNoRecent: 'Записей пока нет.',
    admNote: 'Страница обновляется каждые 15 секунд. Подробнее: в боте /report, /children, /child &lt;id&gt;.',
    'den.none.t': 'Раздел для педагогов закрыт', 'den.none.x': 'В этот раздел могут войти только дефектологи и специальные педагоги, которым админ дал разрешение. Перейдите в бота и отправьте заявку через /teacher.',
    'den.pending.t': 'Заявка на рассмотрении ⏳', 'den.pending.x': 'Ваша заявка отправлена админу. Когда разрешение будет выдано, бот пришлёт сообщение — затем нажмите «Проверить статус».',
    'den.rejected.t': 'Заявка не одобрена', 'den.rejected.x': 'Вы можете заполнить данные подробнее и снова подать заявку в боте через /teacher.',
    'den.revoked.t': 'Разрешение отозвано', 'den.revoked.x': 'Разрешение отозвано. Если есть вопросы, свяжитесь с админом или снова подайте заявку в боте через /teacher.',
    'den.error.t': 'Нет связи с сервером', 'den.error.x': 'Не удалось проверить статус. Попробуйте чуть позже.'
  }
};

/* ---------- Mashq kontenti (har til uchun) ---------- */
const CONTENT = {
  uz: {
    tts: 'uz-UZ', stt: 'uz-UZ', tokRe: /sh|ch|ng|o'|g'|./g,
    WORDS: [
      {w:'olma',e:'🍎'},{w:'uzum',e:'🍇'},{w:'non',e:'🍞'},{w:'sut',e:'🥛'},{w:'baliq',e:'🐟'},
      {w:'mushuk',e:'🐱'},{w:'kitob',e:'📖'},{w:'qalam',e:'✏️'},{w:'quyosh',e:'☀️'},{w:'gul',e:'🌸'},
      {w:'uy',e:'🏠'},{w:'mashina',e:'🚗'},{w:'banan',e:'🍌'},{w:'tarvuz',e:'🍉'},{w:'soat',e:'⏰'},{w:'tuxum',e:'🥚'},
      {w:'it',e:'🐶'},{w:'ot',e:'🐴'},{w:'sigir',e:'🐮'},{w:'qush',e:'🐦'},{w:'avtobus',e:'🚌'},{w:'samolyot',e:'✈️'},
      {w:'limon',e:'🍋'},{w:'nok',e:'🍐'},{w:'gilos',e:'🍒'},{w:'sabzi',e:'🥕'},{w:'pomidor',e:'🍅'},{w:'quyon',e:'🐰'},{w:'tulki',e:'🦊'},
      {w:'ayiq',e:'🐻'},{w:'kapalak',e:'🦋'},{w:'sichqon',e:'🐭'},{w:'baqa',e:'🐸'},{w:'ari',e:'🐝'},{w:'daraxt',e:'🌳'},{w:'yulduz',e:'🌟'},
      {w:'qor',e:'❄️'},{w:'oy',e:'🌙'},{w:'velosiped',e:'🚲'},{w:'telefon',e:'📱'},{w:'soyabon',e:'☂️'},{w:'qovun',e:'🍈'}
    ],
    SYL: {olma:['ol','ma'],uzum:['u','zum'],baliq:['ba','liq'],mushuk:['mu','shuk'],kitob:['ki','tob'],qalam:['qa','lam'],
      quyosh:['qu','yosh'],mashina:['ma','shi','na'],banan:['ba','nan'],tarvuz:['tar','vuz'],soat:['so','at'],tuxum:['tu','xum'],
      sigir:['si','gir'],avtobus:['av','to','bus'],samolyot:['sa','mo','lyot'],
      limon:['li','mon'],gilos:['gi','los'],sabzi:['sab','zi'],pomidor:['po','mi','dor'],quyon:['qu','yon'],tulki:['tul','ki'],ayiq:['a','yiq'],
      kapalak:['ka','pa','lak'],sichqon:['sich','qon'],daraxt:['da','raxt'],yulduz:['yul','duz'],velosiped:['ve','lo','si','ped'],
      telefon:['te','le','fon'],soyabon:['so','ya','bon'],qovun:['qo','vun']},
    SPELL: [['maktab','maktap'],['kitob','kitop'],['qalam','kalam'],['baliq','balik'],['quyosh','kuyosh'],['mushuk','mushuq'],
      ['olma','alma'],['tarvuz','tarbuz'],['non','nan'],['mashina','mashena'],['daftar','daftor'],['bola','bula'],['oila','oyla'],['maktab','maxtab']],
    ALPHA: 'abdefghijklmnopqrstuvxyz'.split(''),
    LETTERS: ['A','B','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','X','Y','Z','Sh','Ch'],
    OPP: [['katta','kichik'],['issiq','sovuq'],['uzun','qisqa'],['tez','sekin'],['kun','tun'],['ochiq','yopiq'],['baland','past'],
      ['yaxshi','yomon'],['semiz','oriq'],['toza','iflos'],["yengil","og'ir"],['quruq',"ho'l"]],
    COLORS: {qizil:'#e53935',sariq:'#fdd835',"ko'k":'#1e88e5',yashil:'#43a047',oq:'#ffffff',qora:'#212121',pushti:'#f48fb1',binafsha:'#8e24aa'},
    GYM: [
      {e:'😁',n:'Tabassum',t:'Lablaringizni cho‘zib tabassum qiling, tishlar ko‘rinsin. 10 soniya ushlang.'},
      {e:'🐘',n:'Fil xartumi',t:'Lablaringizni oldinga naycha qilib cho‘zing. 10 soniya ushlang, so‘ng dam oling.'},
      {e:'🐴',n:'Ot',t:'Tilingizni tanglayga "chiqq-chiqq" qilib uring, otning tuyoq ovozi kabi. 10 marta.'},
      {e:'⏰',n:'Soat mayatnigi',t:'Tilingizni o‘ng va chap lab burchagiga navbat bilan tekkizing. 10 marta.'},
      {e:'🍯',n:'Mazali murabbo',t:'Tilingiz uchi bilan yuqori labingizni yalang, go‘yo murabbo surtilgan. 8 marta.'},
      {e:'🏔️',n:'Gorka',t:'Til uchini pastki tishlarga tirab, tilning orqasini "tepalik" qilib ko‘taring. 8 marta.'},
      {e:'🎈',n:'Sharcha',t:'Yonoqlaringizni havo bilan shishiring, so‘ng sekin chiqaring. 5 marta.'},
      {e:'🏍️',n:'Motor',t:'Tilingizni tebratib "rrrr" deng, motorning ovozi kabi. 5 marta.'}
    ],
    SOUNDS: { 'S':['sut','soat','sichqon','sabzi'], 'Sh':['shar','mushuk','shirin','shapaloq'], 'R':['ruchka','rasm','non','robot'],
      'L':['lola','lampa','qalam','laylak'], 'Q':['qalam','qush','quyosh','qizil'], 'Ch':['choy','chiroq','chumchuq','choynak'] },
    TWISTERS: ['Sariq sichqon sut ichdi.','Qizil qalam qutida.','Shirin shakar shoshmay shirin.','Lola lolani lola deydi.','Chiroyli chumchuq choy ichdi.'],
    PRAISE: ['Ajoyib!','Barakalla!','Zo‘r!','Juda yaxshi!','Mukammal!','Aqlli bola!'],
    PRAISE_MINI: ['Ura!','Barakalla!','Ajoyib!','Qoyil!','Juda zo‘r!'],
    PRAISE_BIG: ['Chakki!','A’lo!','Qoyil!','Daho ekansan!','Mukammal!','Ustasan!'],
    ANIMALS: [{e:'🐶',n:'it',s:'vov-vov'},{e:'🐱',n:'mushuk',s:'miyov'},{e:'🐮',n:'sigir',s:'mo‘o'},{e:'🐴',n:'ot',s:'ihaha'},
      {e:'🐦',n:'qush',s:'chirq-chirq'},{e:'🐑',n:'qo‘y',s:'me-e'},{e:'🐸',n:'baqa',s:'qurq-qurq'},{e:'🐔',n:'tovuq',s:'qo‘q-qo‘q'}],
    SHAPES: [{e:'🔴',n:'doira'},{e:'🟦',n:'kvadrat'},{e:'🔺',n:'uchburchak'},{e:'⭐',n:'yulduz'},{e:'❤️',n:'yurak'},{e:'🔶',n:'romb'}],
    RIDDLES: [
      {t:'Sariq va issiq, kunduzi osmonda porlaydi. Bu nima?',a:'quyosh',e:'☀️'},
      {t:'Oppoq va sovuq, qishda yog‘adi. Bu nima?',a:'qor',e:'❄️'},
      {t:'Kechasi osmonda ko‘rinadi, ba’zan yarim, ba’zan to‘lin. Bu nima?',a:'oy',e:'🌙'},
      {t:'Dumaloq, shirin, daraxtda pishadi, qizil yoki yashil. Bu nima?',a:'olma',e:'🍎'},
      {t:'Sariq, uzun, po‘chog‘ini archib yeyiladi. Bu nima?',a:'banan',e:'🍌'},
      {t:'Katta, yo‘l-yo‘l, ichi qizil va shirin, yozda pishadi. Bu nima?',a:'tarvuz',e:'🍉'},
      {t:'Uyda yashaydi, «miyov» deydi, sutni yaxshi ko‘radi. Bu kim?',a:'mushuk',e:'🐱'},
      {t:'«Vov-vov» deydi, uyni qo‘riqlaydi. Bu kim?',a:'it',e:'🐶'},
      {t:'Suvda yashaydi, suzadi, qanoti emas, suzgichi bor. Bu kim?',a:'baliq',e:'🐟'},
      {t:'Uzun quloqli, sabzini yaxshi ko‘radi, sakrab yuradi. Bu kim?',a:'quyon',e:'🐰'},
      {t:'Gullardan asal yig‘adi, «z-z-z» deb uchadi. Bu kim?',a:'ari',e:'🐝'},
      {t:'Qanoti bor, osmonda uchadi, ichida yo‘lovchilar o‘tiradi. Bu nima?',a:'samolyot',e:'✈️'},
      {t:'Ikki g‘ildirakli, pedal bosib yuriladi. Bu nima?',a:'velosiped',e:'🚲'},
      {t:'Ichida rasm va harflar bor, uni o‘qiymiz. Bu nima?',a:'kitob',e:'📖'},
      {t:'«Tik-tak» qiladi, vaqtni ko‘rsatadi. Bu nima?',a:'soat',e:'⏰'},
      {t:'Yomg‘ir yog‘ganda uni ochib, boshimiz ustida tutamiz. Bu nima?',a:'soyabon',e:'☂️'}
    ]
  },

  ru: {
    tts: 'ru-RU', stt: 'ru-RU', tokRe: /./gu,
    WORDS: [
      {w:'яблоко',e:'🍎'},{w:'виноград',e:'🍇'},{w:'хлеб',e:'🍞'},{w:'молоко',e:'🥛'},{w:'рыба',e:'🐟'},
      {w:'кошка',e:'🐱'},{w:'книга',e:'📖'},{w:'карандаш',e:'✏️'},{w:'солнце',e:'☀️'},{w:'цветок',e:'🌸'},
      {w:'дом',e:'🏠'},{w:'машина',e:'🚗'},{w:'банан',e:'🍌'},{w:'арбуз',e:'🍉'},{w:'часы',e:'⏰'},{w:'яйцо',e:'🥚'},
      {w:'собака',e:'🐶'},{w:'лошадь',e:'🐴'},{w:'корова',e:'🐮'},{w:'птица',e:'🐦'},{w:'автобус',e:'🚌'},{w:'самолёт',e:'✈️'},
      {w:'лимон',e:'🍋'},{w:'груша',e:'🍐'},{w:'вишня',e:'🍒'},{w:'морковь',e:'🥕'},{w:'помидор',e:'🍅'},{w:'заяц',e:'🐰'},{w:'лиса',e:'🦊'},
      {w:'медведь',e:'🐻'},{w:'бабочка',e:'🦋'},{w:'мышь',e:'🐭'},{w:'лягушка',e:'🐸'},{w:'пчела',e:'🐝'},{w:'дерево',e:'🌳'},{w:'звезда',e:'🌟'},
      {w:'снег',e:'❄️'},{w:'луна',e:'🌙'},{w:'велосипед',e:'🚲'},{w:'телефон',e:'📱'},{w:'зонт',e:'☂️'},{w:'дыня',e:'🍈'}
    ],
    SYL: {яблоко:['я','бло','ко'],виноград:['ви','но','град'],молоко:['мо','ло','ко'],рыба:['ры','ба'],кошка:['кош','ка'],книга:['кни','га'],
      карандаш:['ка','ран','даш'],солнце:['солн','це'],цветок:['цве','ток'],машина:['ма','ши','на'],банан:['ба','нан'],арбуз:['ар','буз'],
      часы:['ча','сы'],яйцо:['яй','цо'],собака:['со','ба','ка'],лошадь:['ло','шадь'],корова:['ко','ро','ва'],птица:['пти','ца'],
      автобус:['ав','то','бус'],самолёт:['са','мо','лёт'],лимон:['ли','мон'],груша:['гру','ша'],вишня:['виш','ня'],морковь:['мор','ковь'],
      помидор:['по','ми','дор'],заяц:['за','яц'],лиса:['ли','са'],медведь:['мед','ведь'],бабочка:['ба','боч','ка'],лягушка:['ля','гуш','ка'],
      пчела:['пче','ла'],дерево:['де','ре','во'],звезда:['звез','да'],луна:['лу','на'],велосипед:['ве','ло','си','пед'],
      телефон:['те','ле','фон'],дыня:['ды','ня']},
    SPELL: [['молоко','малако'],['собака','сабака'],['корова','карова'],['яблоко','яблако'],['карандаш','корондаш'],['машина','машына'],
      ['лошадь','лошать'],['пчела','пщела'],['дерево','дирево'],['телефон','тилефон'],['арбуз','орбуз'],['самолёт','самалёт'],
      ['велосипед','велесипед'],['помидор','памидор'],['медведь','медвезь']],
    ALPHA: 'абвгдежзиклмнопрстуфхцчшщэюя'.split(''),
    LETTERS: ['А','Б','В','Г','Д','Е','Ж','З','И','К','Л','М','Н','О','П','Р','С','Т','У','Ф','Х','Ц','Ч','Ш','Щ','Э','Ю','Я'],
    OPP: [['большой','маленький'],['горячий','холодный'],['длинный','короткий'],['быстрый','медленный'],['день','ночь'],['открытый','закрытый'],
      ['высокий','низкий'],['хороший','плохой'],['толстый','худой'],['чистый','грязный'],['лёгкий','тяжёлый'],['сухой','мокрый']],
    COLORS: {красный:'#e53935',жёлтый:'#fdd835',синий:'#1e88e5',зелёный:'#43a047',белый:'#ffffff',чёрный:'#212121',розовый:'#f48fb1',фиолетовый:'#8e24aa'},
    GYM: [
      {e:'😁',n:'Улыбка',t:'Растяните губы в улыбке, чтобы были видны зубы. Удерживайте 10 секунд.'},
      {e:'🐘',n:'Хоботок слона',t:'Вытяните губы вперёд трубочкой. Удерживайте 10 секунд, затем отдохните.'},
      {e:'🐴',n:'Лошадка',t:'Пощёлкайте языком по нёбу — «цок-цок», как стучат копыта лошадки. 10 раз.'},
      {e:'⏰',n:'Часики',t:'Языком поочерёдно касайтесь правого и левого уголка рта. 10 раз.'},
      {e:'🍯',n:'Вкусное варенье',t:'Кончиком языка оближите верхнюю губу, как будто на ней варенье. 8 раз.'},
      {e:'🏔️',n:'Горка',t:'Упритесь кончиком языка в нижние зубы, а спинку языка поднимите «горкой». 8 раз.'},
      {e:'🎈',n:'Шарик',t:'Надуйте щёки воздухом, затем медленно выпустите его. 5 раз.'},
      {e:'🏍️',n:'Моторчик',t:'Подрожите языком и скажите «рррр», как мотор. 5 раз.'}
    ],
    SOUNDS: { 'С':['сок','сова','слон','сумка'], 'Ш':['шар','шапка','шуба','мышка'], 'Р':['рыба','ручка','рак','ракета'],
      'Л':['лиса','лампа','луна','лодка'], 'Ж':['жук','жираф','журнал','ёжик'], 'Ч':['чашка','часы','чайник','мяч'] },
    TWISTERS: ['Шесть мышат в камышах шуршат.','Карл у Клары украл кораллы.','На дворе трава, на траве дрова.','Ехал Грека через реку.','Шла Саша по шоссе и сосала сушку.'],
    PRAISE: ['Отлично!','Молодец!','Умница!','Очень хорошо!','Замечательно!','Умный малыш!'],
    PRAISE_MINI: ['Ура!','Молодец!','Отлично!','Браво!','Здорово!'],
    PRAISE_BIG: ['Класс!','Супер!','Браво!','Ты гений!','Великолепно!','Мастер!'],
    ANIMALS: [{e:'🐶',n:'собака',s:'гав-гав'},{e:'🐱',n:'кошка',s:'мяу'},{e:'🐮',n:'корова',s:'му-у'},{e:'🐴',n:'лошадь',s:'иго-го'},
      {e:'🐦',n:'птица',s:'чик-чирик'},{e:'🐑',n:'овца',s:'бе-е'},{e:'🐸',n:'лягушка',s:'ква-ква'},{e:'🐔',n:'курица',s:'ко-ко-ко'}],
    SHAPES: [{e:'🔴',n:'круг'},{e:'🟦',n:'квадрат'},{e:'🔺',n:'треугольник'},{e:'⭐',n:'звезда'},{e:'❤️',n:'сердце'},{e:'🔶',n:'ромб'}],
    RIDDLES: [
      {t:'Жёлтое и тёплое, днём светит в небе. Что это?',a:'солнце',e:'☀️'},
      {t:'Белый и холодный, зимой падает с неба. Что это?',a:'снег',e:'❄️'},
      {t:'Ночью видна на небе, то половинка, то полная. Что это?',a:'луна',e:'🌙'},
      {t:'Круглое, сладкое, растёт на дереве, красное или зелёное. Что это?',a:'яблоко',e:'🍎'},
      {t:'Жёлтый, длинный, его чистят и едят. Что это?',a:'банан',e:'🍌'},
      {t:'Большой, полосатый, внутри красный и сладкий, спеет летом. Что это?',a:'арбуз',e:'🍉'},
      {t:'Живёт дома, говорит «мяу», любит молоко. Кто это?',a:'кошка',e:'🐱'},
      {t:'Говорит «гав-гав», охраняет дом. Кто это?',a:'собака',e:'🐶'},
      {t:'Живёт в воде, плавает, у неё не крылья, а плавники. Кто это?',a:'рыба',e:'🐟'},
      {t:'Длинные уши, любит морковку, скачет. Кто это?',a:'заяц',e:'🐰'},
      {t:'Собирает мёд с цветов, летает и жужжит «ж-ж-ж». Кто это?',a:'пчела',e:'🐝'},
      {t:'У него есть крылья, он летает по небу, внутри сидят пассажиры. Что это?',a:'самолёт',e:'✈️'},
      {t:'Два колеса, едет, если крутить педали. Что это?',a:'велосипед',e:'🚲'},
      {t:'В ней есть картинки и буквы, мы её читаем. Что это?',a:'книга',e:'📖'},
      {t:'Говорят «тик-так», показывают время. Что это?',a:'часы',e:'⏰'},
      {t:'Когда идёт дождь, мы раскрываем его над головой. Что это?',a:'зонт',e:'☂️'}
    ]
  }
};

/* t('kalit', a0, a1, ...) — {0}, {1} o‘rniga qiymat qo‘yadi; ru'da topilmasa uz'dan oladi */
function t(k) {
  const d = DICT[LANG] || DICT.uz;
  let s = d[k] !== undefined ? d[k] : (DICT.uz[k] !== undefined ? DICT.uz[k] : k);
  for (let i = 1; i < arguments.length; i++) s = s.split('{' + (i - 1) + '}').join(String(arguments[i]));
  return s;
}

/* Statik HTML: data-i18n (matn/HTML), data-i18n-ph (placeholder), data-i18n-title (title) */
function applyStaticI18n() {
  document.documentElement.lang = LANG;
  document.title = t('docTitle');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.getAttribute('data-i18n')); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.getAttribute('data-i18n-ph')); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.getAttribute('data-i18n-title')); });
  document.querySelectorAll('.langrow button').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
  const lb = document.getElementById('langBtn'); if (lb) lb.textContent = LANG === 'uz' ? 'РУ' : 'UZ';
}
