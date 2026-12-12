# Nutq-Bot (v2.5)

Uchta arxiv (sayt, miniapp, premium-ready) bitta loyihaga birlashtirildi.

## Yangiliklar (v2.6) — tarjimon (UZ / RU)
- Tepada 🇺🇿 UZ tugmasi: bosilganda til O‘zbekcha ⇄ Русский bo‘lib almashadi (tanlov saqlanadi; birinchi kirishda Telegram tili rus bo‘lsa shu til tanlanadi).
- Matn va **ovoz** birga o‘zgaradi: «🔊 Tinglash» so‘zni tanlangan tilda (rus TTS ovozida) o‘qiydi, so‘z o‘zi ham tarjima qilinadi.
- `logoped/i18n.js` — lug‘at va tarjima mexanizmi. Yangi so‘z qo‘shish: `RAW` ichiga `o‘zbekcha|русский|english` (3-ustun ishlatilmaydi) qatori.
- O‘zbek imlosiga bog‘liq mashqlar (Nutq, Ayt va tekshir, Harfni top, Tovush qayerda, Bo‘g‘in, So‘z tuz, Harfni to‘ldir, To‘g‘ri yoz, Harf yozish, Topishmoq) RU da yashiriladi.
- Hali tarjima qilinmagan: Ota-ona, Stikerlar, Reklama, O‘qituvchi/Admin bo‘limlari va nafas mashqi ichki matnlari (o‘zbekcha qoladi).

## Tuzilma
- `server.js` — Express + Telegram bot (webhook) + PostgreSQL
- `lib/` — Telegram imzo tekshiruvi, tezlik cheklovchi
- `logoped/` — sayt (index.html, app.js, style.css, tg-init.js)
- `test-auth.js` — `npm test`

## Kirish yo'nalishlari (v2.1)
Saytga kirganda ikki yo'nalish tanlanadi:
1. **O'qituvchi (Defektolog / Maxsus pedagog)** — faqat admin ruxsati bilan. Defektolog metodikasi (diagnostika, nutq buzilishlari, tovush ustida ishlash bosqichlari, artikulyatsion gimnastika, fonematik eshitish, lug'at-grammatika, bog'lanishli nutq, yozma nutq, individual reja, ota-onalar bilan ishlash va h.k.) `lib/teacherContent.js` da, **serverda** saqlanadi va faqat tasdiqlangan o'qituvchiga `/api/teacher/methods` orqali beriladi. Statik fayl sifatida ochiq emas.
2. **Bola va ota-ona** — saytdagi hamma mashqlar ochiq (bepul vaqt / Premium qoidasi avvalgidek).

### O'qituvchi ruxsati qanday ishlaydi
- Botda `/start` → «👩‍🏫 O'qituvchi sifatida ariza» (yoki `/teacher`) → mutaxassislik (Defektolog / Maxsus pedagog) → ism-familiya, ish joyi, diplom haqida matn.
- Admin (ADMIN_TELEGRAM_ID) arizani botda ko'radi: **✅ Ruxsat berish / ❌ Rad etish**. Ruxsatdan so'ng o'qituvchiga xabar boradi.
- Admin buyruqlari: `/teachers` (ro'yxat), `/addteacher <id> <defektolog|maxsus>`, `/removeteacher <id>`.
- Admin o'zi ham o'qituvchi bo'limini sinab ko'ra oladi.
- Himoya serverda: rolni brauzerda o'zgartirish yordam bermaydi, chunki `/api/teacher/*` har so'rovda Telegram imzosi va bazadagi `teachers` jadvalini tekshiradi.
- O'qituvchi rejimida bepul vaqt taymeri va Premium talab qilinmaydi.

## Yangiliklar (v2.5) — reklama va taklif bonusi
- Bola/ota-ona menyusida **📢 Reklama** bo‘limi qo‘shildi.
- Har bir foydalanuvchiga `https://t.me/<BOT_USERNAME>?start=ref_<telegram_id>` ko‘rinishidagi shaxsiy taklif havolasi beriladi.
- Yangi foydalanuvchi havola orqali botga kirib, profilini to‘ldirganda taklif qilgan odamga standart **20 ⭐** bonus beriladi.
- Takliflar soni va jami bonus yulduzlar alohida ko‘rsatiladi; havolani nusxalash va Telegram orqali ulashish mumkin.
- Taklif va bonuslar PostgreSQL'da saqlanadi; har bir Telegram foydalanuvchisi uchun faqat bir marta hisoblanadi.
- Bonus miqdorini Railway Variables'dagi `REFERRAL_BONUS_STARS` orqali o‘zgartirish mumkin (standart 20).
- Taklif havolasi to‘g‘ri ishlashi uchun `BOT_USERNAME` ni username sifatida, `@` belgisiz kiriting.

## Yangiliklar (v2.3)
**Yoshga qarab yanada qiziqarli**
- 3–4 yosh: katta tugmalar, qisqa so‘zlar, har to‘g‘ri javobda ekranda katta stiker «sakraydi», qisqa maqtovlar («Ura!», «Qoyil!»).
- 5–6 yosh: maqtov ba’zan bola ismi bilan; yangi **🕵️ Topishmoq** (5+): topishmoq ovoz bilan o‘qiladi, bola javobini so‘z ko‘rinishida tanlaydi.
- 7–12 yosh: yangi **🔀 So‘z tuz** (6+): aralashgan harflardan so‘z; **⚡ Tezkor javob** — savolga birinchi urinishda 4 soniyada to‘g‘ri javob bersa +1 ⭐; uzunroq so‘zlar, 4 ta variant, 10 ta savol.
- So‘z banki 22 tadan **42 taga** kengaydi (meva-sabzavot, hayvon, tabiat, buyum), shuning uchun mashqlar tez takrorlanmaydi.
- Mashqlar soni 21 → **23**. Ikkala yangi mashq ham natijasi botga avtomatik yuboriladi.

**Kuzatuv va xavfsizlik (mustahkamlandi)**
- Profil (ism, familiya, yosh) bo‘lmasa server mashq natijasini qabul qilmaydi (`428 profile_required`) — admin «Noma’lum bola» ko‘rmaydi. Sayt profilni avtomatik qayta yuborib, natijani yo‘qotmaydi (sinovdan o‘tgan: profil yuborilmay qolganda ham natija yetib boradi).
- Tezlik cheklovi endi **foydalanuvchi bo‘yicha** (daqiqasiga 90 so‘rov). Avval IP bo‘yicha 60 edi: maktab yoki markaz Wi‑Fi’sida bir nechta bola bir vaqtda ishlasa, ba’zilarining natijasi yo‘qolishi mumkin edi. IP bo‘yicha endi faqat keng himoya (600/daq).
- Bitta mashq uchun yulduz soni serverda haqiqiy maksimumga cheklanadi (`2×savol+25`, eng ko‘pi 40): soxta «+40 ⭐» yuborib bo‘lmaydi.
- API javoblari keshlanmaydi (`Cache-Control: no-store`) — bolalar ma’lumoti va admin paneli brauzer keshiga tushmaydi.
- Kutilmagan promise xatolari jurnalga yoziladi.

## Yangiliklar (v2.2)
**Ovoz va tahlil — «🎙 Ayt va tekshir»**
- Bola so‘zni eshitadi (namuna), keyin o‘zi aytadi. Mikrofon signali brauzerning o‘zida tahlil qilinadi: ovoz kuchi, davomiylik, **bo‘g‘in ritmi** (nechta bo‘g‘in aytilgani). Brauzer ruxsat bersa, **so‘z tanish** ham qo‘shiladi (aytilgan so‘z kutilgan so‘zga qanchalik o‘xshashi).
- Natija: foiz, izoh va aniq maslahatlar («balandroq ayting», «bo‘g‘inlarni ajratib ayting»). Jim yoki juda past ovoz — 0 yulduz; noto‘g‘ri so‘z past baho oladi.
- ⚠️ Halol eslatma: bu **taxminiy** tahlil. Telegram ichidagi brauzerlarning ko‘pida so‘z tanish (SpeechRecognition) yo‘q — u holda faqat ovoz tahlili ishlaydi (sayt buni ekranda yozib turadi). Logoped ko‘rigi va tibbiy tashxis o‘rnini bosmaydi.
- «🔊 Tinglash» ovozi: qurilmadagi nutq sintezatori ishlatiladi. O‘zbek ovozi bo‘lmasa turk/rus ovozi tanlanadi (talaffuz biroz farq qilishi mumkin). Ota-ona panelida ovozni qo‘lda tanlash va «Sinash» tugmasi bor. Qurilmada umuman ovoz bo‘lmasa, sayt ogohlantiradi.

**Har bir mashq botga avtomatik yuboriladi**
- Mashq tugagach natija serverga (`POST /api/activity`) boradi, bazaga yoziladi va bot **bolaning o‘z chatiga** hamda **adminga** xabar yuboradi: bola ismi-familiyasi-yoshi, mashq, natija, ⭐, vaqt, bugungi ⭐ progressi.
- Internet uzilsa natija qurilmada saqlanib, keyin qayta yuboriladi (6 soatgacha).
- Bola: `/natija` — bugungi natijalar. Admin: `/live on|off` (har bir mashq xabari), `/report` (bugungi hisobot), `/children`, `/child <id>`.
- Saytda admin uchun **🛡 Admin** bo‘limi (O‘qituvchi yo‘nalishida): bugun kim nima qildi, so‘nggi mashqlar, har 15 soniyada yangilanadi. Server uni faqat `ADMIN_TELEGRAM_ID` ga beradi.

**Kunlik 50 ⭐ maqsad**
- Bosh sahifada va tepada `🎯 n/50`. 50 ga yetganda +10 ⭐ sovg‘a, konfeti, va botga «Kunlik maqsad bajarildi» xabari (kuniga bir marta; kun Toshkent vaqti bo‘yicha).
- Bu yetarlicha erishiladigan: 21 ta mashq, har to‘g‘ri javob 1 ⭐, mukammal natija +3, 5 ta ketma-ket to‘g‘ri +1, kunlik 3 topshiriq +5.

**Mashqlar (v2.2 da 21 ta, v2.3 da 23 ta):** Tovush qayerda?, Bo‘g‘inni chapak qil, Qatorni davom ettir, Shakllar, Qo‘shish, Hayvon ovozi, yangilangan «Ayt va tekshir». Yangi stikerlar (30 ta), 🔥 ketma-ket javoblar.

**Ism, familiya, yosh va yoshga moslash**
- Bola/ota-ona yo‘nalishida birinchi kirishda ism, familiya, yosh (3–12) so‘raladi, serverda saqlanadi (boshqa qurilmada ham tiklanadi).
- Yoshga qarab: variantlar soni (3 yosh — 2 ta, 4–6 — 3 ta, 7+ — 4 ta), savollar soni (5/8/10), so‘zlar murakkabligi (kichiklarga 1–2 bo‘g‘inli so‘zlar), qator mashqlari qiyinligi, qo‘shish sonlari, mashqlar tartibi va kunlik topshiriqlar. Kichik bolalar uchun katta tugmalar. Ota-ona panelida qo‘lda o‘zgartirish mumkin.

### Xavfsizlik (v2.2 qo‘shimchalari)
- Barcha yangi so‘rovlar Telegram imzosi bilan tasdiqlanadi; kalitlar ro‘yxati, son oraliqlari va matn tozalash serverda (`lib/activity.js`, `npm test` da sinaladi).
- Foydalanuvchi matni botga oddiy matn sifatida boradi (HTML/Markdown in’ektsiyasi yo‘q); SQL so‘rovlar parametrlangan.
- Tezlik cheklovi: bir foydalanuvchiga daqiqasiga 40 natija; bot navbati Telegram limitiga mos (chatga ~1 xabar/soniya).
- Admin API faqat admin ID ga; o‘qituvchilar bolalar natijasini ko‘ra olmaydi.
- «100% xavfsiz» deb va’da bermaymiz: bunday narsa bo‘lmaydi. Eslatma: yulduzlarni brauzer hisoblaydi, texnik bilimli foydalanuvchi soxta natija yuborishi mumkin (server faqat chegaralarni tekshiradi). Mashq kontenti ham brauzerda ishlaydi (yuqoridagi «Cheklov»ga qarang).
- Yangi: `children`, `activity`, `app_settings` jadvallari (avtomatik yaratiladi). Yangi environment o‘zgaruvchi kerak emas. BotFather `/setcommands` ga `natija` ni qo‘shing (admin buyruqlari ro‘yxatda ko‘rinmasligi mumkin).

## Railway sozlash
1. GitHub repozitoriy **ildiziga** shu papka ichidagini yuklang (eski `server.js`, `package.json`, `logoped/` o'rniga).
2. Railway'da PostgreSQL qo'shing, `DATABASE_URL` ni servisga ulang.
3. Variables: `.env.example` dagi hammasini kiriting (BOT_TOKEN, BOT_USERNAME, WEBAPP_URL, ADMIN_TELEGRAM_ID, CARD_NUMBER, CARD_OWNER ...).
4. Deploy. `/health` ochilishini tekshiring, botda `/start` yuboring.
5. BotFather: `/setcommands` → start, premium, status, help.

## Nima o'zgardi (xavfsizlik)
- Faollashtirish kodlari va karta ma'lumoti `config.js` dan olib tashlandi (u hamma uchun ochiq edi). `config.js` endi yo'q.
- Premium va bepul vaqt **serverda** (PostgreSQL) saqlanadi; brauzer localStorage'ni o'zgartirib aylanib o'tib bo'lmaydi.
- Har bir API so'rovi Telegram `initData` HMAC imzosi bilan tekshiriladi (soxta ID yuborib bo'lmaydi).
- Karta rekvizitlari faqat tasdiqlangan Telegram foydalanuvchiga beriladi.
- Bepul vaqt server soati bo'yicha (heartbeat) hisoblanadi.
- Chek: bir xil chek ikki marta qabul qilinmaydi, spam cheklangan, faqat rasm/PDF (10 MB gacha), faqat shaxsiy chat.
- Xavfsizlik sarlavhalari: CSP, HSTS, nosniff, Permissions-Policy, frame-ancestors (faqat Telegram).
- Bot webhook secret-token bilan; tasodifiy kishi soxta update yubora olmaydi.
- Xatolar tuzatildi: `await bot.launch()` serverni bloklab qo'yardi (Railway healthcheck yiqilishi mumkin edi); tasdiqlashdan keyingi xabar xatosi "Xatolik" ko'rsatardi.
- Admin buyruqlari: `/grant <id> [kun]`, `/revoke <id>`, `/stats`.

## Cheklov (halol eslatma)
Mashqlar brauzerda ishlaydi, shuning uchun texnik bilimli kishi qulf oynasini devtools bilan yashirishi mumkin.
Serverdagi holat uni o'zini "Premium" qila olmasligini ta'minlaydi, lekin mashq kontentini 100% yopmaydi.
To'liq himoya kerak bo'lsa, mashq savollarini serverdan faqat Premium/bepul vaqt bor foydalanuvchiga berish kerak.

## Eslatma
- Narx: eski `config.js` da 10 000, premium serverda 15 000 edi. Endi bitta joy: `PREMIUM_PRICE` (standart 15000).
- Yulduz/statistika brauzerda saqlanadi; serverga esa har bir mashq natijasi, bugungi yulduzlar va profil yoziladi (bugungi ⭐ qurilmalar o‘rtasida sinxronlanadi).
- Telegram va PostgreSQL bilan jonli sinov o‘tkazilmagan (sandboxda internet yo‘q): imzo tekshiruvi, natijalarni tekshirish, ovoz tahlili va mashq generatorlari sinovdan o‘tgan, server sintaksisi tekshirilgan. Mikrofon/ovoz qismini Telegram ilovasida (Android va iPhone) albatta sinab ko‘ring.
