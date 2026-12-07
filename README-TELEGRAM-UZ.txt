NUTQ-BOT TELEGRAM MINI APP — O‘RNATISH

1. ZIP ichidagi fayllarni GitHub repozitoriyingizning asosiy (root) papkasiga yuklang.
   Muhim: package.json va server.js root papkada, logoped papkasi esa ichida qolishi kerak.
2. Railway'da aynan shu GitHub repozitoriyga ulangan servisni tanlang.
3. Variables bo‘limida BOT_TOKEN mavjudligini tekshiring. Qiymatini hech kimga ko‘rsatmang.
4. WEBAPP_URL nomli yangi variable yarating va qiymatiga quyidagini kiriting:
   https://defektolog-sayt-production.up.railway.app
5. Railway'da Deploy qiling. Deploy tugagach /health manzilini ochib tekshiring.
6. Telegram'da @BotFather chatiga kirib /setcommands yuboring va botingizni tanlang.
   Buyruqlar sifatida quyidagini yuboring:
   start - Nutq-Botni ochish
   help - Yordam
7. Bot chatida /start yuboring. “🚀 Saytni ochish” tugmasi chiqishi kerak.

ESLATMA:
- Telegram Mini App faqat HTTPS manzilida ochiladi.
- Bot serveri Telegram bilan long polling orqali ishlaydi; Railway servisida bitta replica ishlating.
- Hozirgi mashq natijalari brauzer localStorage'ida saqlanadi. Bu hali foydalanuvchilar orasida sinxronlanmaydi.
- BOT_TOKEN hech qachon GitHub kodiga yozilmasin.
