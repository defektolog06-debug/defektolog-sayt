# Nutq-Bot Premium (manual payment)

## Files
Replace the repository's `server.js` and `package.json` with the files in this package. Keep your existing `logoped/` folder unchanged.

## Railway Variables
Keep existing variables and add/check:
- `BOT_TOKEN` — Telegram bot token
- `WEBAPP_URL` — deployed website URL
- `ADMIN_TELEGRAM_ID` — your numeric Telegram user ID
- `CARD_NUMBER` — receiving card number
- `CARD_OWNER` — cardholder name
- `PREMIUM_PRICE` — e.g. `15000`
- `PREMIUM_DAYS` — e.g. `30`
- `DATABASE_URL` — provided by Railway PostgreSQL

## Railway setup
1. Add a PostgreSQL database to the same Railway project.
2. Make sure the service can access PostgreSQL's `DATABASE_URL` variable (use Railway's reference variable if needed).
3. Add the variables above to the web service.
4. Commit the replacement files to GitHub and wait for Railway deployment.
5. Test `/start`, `/premium`, send a receipt photo/document, and approve it from the admin Telegram account.

## Important
- Never share `BOT_TOKEN`, bank app passwords, CVV, or SMS codes.
- Admin must verify that money actually arrived in the bank account before pressing Approve.
- This code handles Telegram bot payments and exposes `/api/payment-info` for the site frontend. Your existing frontend must call this endpoint and display its returned fields; this package does not redesign the frontend.
- Receipt submissions and Premium expiry are stored in PostgreSQL, not temporary local files.
