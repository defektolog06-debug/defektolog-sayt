# Planshetdan GitHub'ga yuklash

Bu versiyada papkalar yo'q: hamma fayl bitta joyda (planshetda papka yuklab bo'lmaydi).
Kod avvalgi v2.5 bilan bir xil, faqat fayl joylashuvi o'zgargan.

## Yuklash
1. Zip'ni planshetda oching (iPad: Files'da zip ustiga bosing; Android: "Files by Google").
2. github.com ga brauzerdan kiring -> repozitoriyingizni oching.
3. **Add file -> Upload files** -> ochilgan papkadagi **hamma fayllarni** belgilang -> **Commit changes**.
4. Eski `logoped/` va `lib/` papkalari repozitoriyda qolgan bo'lsa, ular endi kerak emas (ichidagi fayllarni
   bittalab ochib, **...** -> **Delete file** qiling). Ildizdagi eski `server.js`, `package.json` ni yangisi almashtiradi.
5. Railway avtomatik qayta deploy qiladi.

## Muhim
- `env-example.txt` faqat namuna. Haqiqiy kalitlarni GitHub'ga YOZMANG, Railway -> Variables'ga kiriting.
- Fayllar: server.js, package.json, telegramAuth.js, rateLimit.js, activity.js, teacherContent.js,
  index.html, app.js, style.css, tg-init.js, analysis.js, test-auth.js.
