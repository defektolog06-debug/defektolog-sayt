# Nutq-Bot (birlashtirilgan v2)

Uchta arxiv (sayt, miniapp, premium-ready) bitta loyihaga birlashtirildi.

## Tuzilma
- `server.js` — Express + Telegram bot (webhook) + PostgreSQL
- `lib/` — Telegram imzo tekshiruvi, tezlik cheklovchi
- `logoped/` — sayt (index.html, app.js, style.css, tg-init.js)
- `test-auth.js` — `npm test`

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
- Natijalar (yulduz, statistika) hali brauzerda saqlanadi, qurilmalar o'rtasida sinxronlanmaydi.
- Telegram bilan jonli sinov o'tkazilmagan (sandboxda internet yo'q): imzo tekshiruvi sinovdan o'tgan, server sintaksisi tekshirilgan.
