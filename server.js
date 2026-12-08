'use strict';
const crypto = require('crypto');
const path = require('path');
const express = require('express');
const { Telegraf, Markup } = require('telegraf');
const { Pool } = require('pg');
const { verifyInitData } = require('./lib/telegramAuth');
const { createLimiter } = require('./lib/rateLimit');

/* ---------- Sozlamalar (faqat environment orqali) ---------- */
const env = process.env;
const PORT = Number(env.PORT || 3000);
const BOT_TOKEN = env.BOT_TOKEN;
const WEBAPP_URL = (env.WEBAPP_URL || '').replace(/\/+$/, '');
const BOT_USERNAME = (env.BOT_USERNAME || '').replace(/^@/, '');
const ADMIN_TELEGRAM_ID = Number(env.ADMIN_TELEGRAM_ID || 0);
const CARD_NUMBER = (env.CARD_NUMBER || '').replace(/\D/g, '');
const CARD_OWNER = env.CARD_OWNER || '';
const PREMIUM_PRICE = Number(env.PREMIUM_PRICE || 15000);
const PREMIUM_DAYS = Number(env.PREMIUM_DAYS || 30);
const FREE_SECONDS = Number(env.FREE_SECONDS || 300);
const ALLOW_GUESTS = env.ALLOW_GUESTS === '1'; // Telegramsiz brauzer uchun (faqat sinov)
const USE_POLLING = env.USE_POLLING === '1';   // webhook o'rniga long polling
const DATABASE_URL = env.DATABASE_URL;

for (const [name, val] of Object.entries({ BOT_TOKEN, WEBAPP_URL, DATABASE_URL })) {
  if (!val) { console.error(`${name} topilmadi. Railway Variables bo‘limiga qo‘shing.`); process.exit(1); }
}
if (!ADMIN_TELEGRAM_ID) { console.error('ADMIN_TELEGRAM_ID topilmadi yoki noto‘g‘ri.'); process.exit(1); }
if (!/^https:\/\//.test(WEBAPP_URL)) { console.error('WEBAPP_URL https:// bilan boshlanishi shart.'); process.exit(1); }

const dbUrl = new URL(DATABASE_URL);
const internalDb = /\.railway\.internal$/.test(dbUrl.hostname) || ['localhost', '127.0.0.1'].includes(dbUrl.hostname);
const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: env.PGSSL === '0' || internalDb ? false : { rejectUnauthorized: false },
  max: 10
});
pool.on('error', (e) => console.error('PG pool xatosi:', e.message));

const bot = new Telegraf(BOT_TOKEN);
const WEBHOOK_PATH = '/tg/' + crypto.createHash('sha256').update('hook:' + BOT_TOKEN).digest('hex').slice(0, 32);
const WEBHOOK_SECRET = crypto.createHash('sha256').update('secret:' + BOT_TOKEN).digest('hex');

/* ---------- Ma'lumotlar bazasi ---------- */
async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS premium_users (
      telegram_id BIGINT PRIMARY KEY,
      premium_until TIMESTAMPTZ NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS payment_requests (
      id BIGSERIAL PRIMARY KEY,
      telegram_id BIGINT NOT NULL,
      username TEXT,
      first_name TEXT,
      receipt_file_id TEXT NOT NULL,
      receipt_unique_id TEXT,
      receipt_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ,
      reviewed_by BIGINT
    );
    ALTER TABLE payment_requests ADD COLUMN IF NOT EXISTS receipt_unique_id TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS payment_receipt_unique
      ON payment_requests (receipt_unique_id) WHERE status IN ('pending','approved');
    CREATE INDEX IF NOT EXISTS payment_user_idx ON payment_requests (telegram_id, status);
    CREATE TABLE IF NOT EXISTS free_usage (
      telegram_id BIGINT PRIMARY KEY,
      used_seconds INTEGER NOT NULL DEFAULT 0,
      last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

async function getPremiumUntil(id) {
  const r = await pool.query('SELECT premium_until FROM premium_users WHERE telegram_id = $1', [String(id)]);
  return r.rowCount ? new Date(r.rows[0].premium_until) : null;
}
const isActive = (d) => !!d && d.getTime() > Date.now();
const fmtDate = (d) => d.toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' });

/* ---------- Matnlar ---------- */
function paymentText() {
  const card = CARD_NUMBER ? CARD_NUMBER.replace(/(\d{4})(?=\d)/g, '$1 ') : 'sozlanmagan';
  return `👑 Nutq-Bot Premium\n\n💳 Karta: ${card}\n👤 Karta egasi: ${CARD_OWNER || 'sozlanmagan'}\n💰 To‘lov: ${PREMIUM_PRICE.toLocaleString('uz-UZ')} so‘m\n⏳ Muddat: ${PREMIUM_DAYS} kun\n\nTo‘lovdan so‘ng chek rasmini (yoki PDF) shu chatga yuboring. Admin pul tushganini tekshirib, Premiumni faollashtiradi.`;
}
async function statusText(id) {
  const until = await getPremiumUntil(id);
  return isActive(until)
    ? `✅ Premium faol!\nAmal qilish muddati: ${fmtDate(until)}`
    : 'Sizda hozir faol Premium yo‘q. 👑 /premium orqali ulanishingiz mumkin.';
}

/* ---------- Telegram bot ---------- */
const isAdmin = (ctx) => Number(ctx.from && ctx.from.id) === ADMIN_TELEGRAM_ID;
const isPrivate = (ctx) => ctx.chat && ctx.chat.type === 'private';
const receiptLimit = createLimiter({ windowMs: 60_000, max: 3 });

bot.start(async (ctx) => {
  if (!isPrivate(ctx)) return;
  await ctx.reply(
    `Assalomu alaykum, ${ctx.from.first_name || 'do‘stim'}! 🦉\n\nNutq-Botga xush kelibsiz. Bolalar uchun logopedik mashqlarni ochish uchun tugmani bosing.`,
    Markup.inlineKeyboard([
      [Markup.button.webApp('🚀 Saytni ochish', WEBAPP_URL)],
      [Markup.button.callback('👑 Premium olish', 'show_premium')],
      [Markup.button.callback('📅 Premium holati', 'my_status')]
    ])
  );
});
bot.help((ctx) => ctx.reply('Buyruqlar:\n/start — Saytni ochish\n/premium — Premium to‘lovi\n/status — Premium holati'));
bot.command('premium', (ctx) => isPrivate(ctx) && ctx.reply(paymentText()));
bot.action('show_premium', async (ctx) => { await ctx.answerCbQuery(); await ctx.reply(paymentText()); });
bot.command('status', async (ctx) => isPrivate(ctx) && ctx.reply(await statusText(ctx.from.id)));
bot.action('my_status', async (ctx) => { await ctx.answerCbQuery(); await ctx.reply(await statusText(ctx.from.id)); });

async function saveReceipt(ctx, fileId, uniqueId, type) {
  if (!isPrivate(ctx)) return;
  if (!receiptLimit(String(ctx.from.id))) return ctx.reply('Juda ko‘p urinish. Bir daqiqadan so‘ng qayta yuboring.');
  const u = ctx.from;
  const pending = await pool.query(`SELECT COUNT(*)::int AS n FROM payment_requests WHERE telegram_id = $1 AND status = 'pending'`, [String(u.id)]);
  if (pending.rows[0].n >= 3) return ctx.reply('Sizning kutilayotgan cheklaringiz ko‘p. Admin ko‘rib chiqishini kuting.');

  let id;
  try {
    const r = await pool.query(
      `INSERT INTO payment_requests (telegram_id, username, first_name, receipt_file_id, receipt_unique_id, receipt_type)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [String(u.id), u.username || null, u.first_name || null, fileId, uniqueId, type]
    );
    id = r.rows[0].id;
  } catch (e) {
    if (e.code === '23505') return ctx.reply('Bu chek avval yuborilgan. Iltimos, o‘zingizning yangi chekingizni yuboring.');
    throw e;
  }
  const caption = `🧾 Yangi to‘lov cheki\nID: ${id}\nFoydalanuvchi: ${u.first_name || ''}\nUsername: ${u.username ? '@' + u.username : 'yo‘q'}\nTelegram ID: ${u.id}\nKutilgan summa: ${PREMIUM_PRICE.toLocaleString('uz-UZ')} so‘m\n\nPul bank hisobiga tushganini tekshirib, keyin qaror qiling.`;
  const kb = Markup.inlineKeyboard([[
    Markup.button.callback('✅ Tasdiqlash', `approve:${id}`),
    Markup.button.callback('❌ Rad etish', `reject:${id}`)
  ]]);
  if (type === 'photo') await bot.telegram.sendPhoto(ADMIN_TELEGRAM_ID, fileId, { caption, ...kb });
  else await bot.telegram.sendDocument(ADMIN_TELEGRAM_ID, fileId, { caption, ...kb });
  await ctx.reply('Chekingiz adminga yuborildi. To‘lov bankdan tekshirilgach, Premium faollashtiriladi. Rahmat!');
}
bot.on('photo', async (ctx) => {
  const p = ctx.message.photo || [];
  const best = p[p.length - 1];
  if (best) await saveReceipt(ctx, best.file_id, best.file_unique_id, 'photo');
});
bot.on('document', async (ctx) => {
  const d = ctx.message.document;
  if (!d) return;
  const okType = d.mime_type === 'application/pdf' || (d.mime_type || '').startsWith('image/');
  if (!okType || (d.file_size || 0) > 10 * 1024 * 1024) return ctx.reply('Faqat rasm yoki PDF (10 MB gacha) yuboring.');
  await saveReceipt(ctx, d.file_id, d.file_unique_id, 'document');
});

bot.action(/^approve:(\d+)$/, async (ctx) => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo‘q.', { show_alert: true });
  const id = Number(ctx.match[1]);
  const client = await pool.connect();
  let userId, until;
  try {
    await client.query('BEGIN');
    const req = await client.query('SELECT * FROM payment_requests WHERE id = $1 FOR UPDATE', [id]);
    if (!req.rowCount || req.rows[0].status !== 'pending') {
      await client.query('ROLLBACK');
      return ctx.answerCbQuery('Bu chek allaqachon ko‘rib chiqilgan.', { show_alert: true });
    }
    userId = req.rows[0].telegram_id;
    const cur = await client.query('SELECT premium_until FROM premium_users WHERE telegram_id = $1 FOR UPDATE', [String(userId)]);
    const now = new Date();
    const old = cur.rowCount ? new Date(cur.rows[0].premium_until) : now;
    until = new Date(Math.max(old.getTime(), now.getTime()) + PREMIUM_DAYS * 86400000);
    await client.query(
      `INSERT INTO premium_users (telegram_id, premium_until) VALUES ($1,$2)
       ON CONFLICT (telegram_id) DO UPDATE SET premium_until = EXCLUDED.premium_until, updated_at = NOW()`,
      [String(userId), until]
    );
    await client.query(`UPDATE payment_requests SET status='approved', reviewed_at=NOW(), reviewed_by=$2 WHERE id=$1`, [id, String(ctx.from.id)]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Approve xatosi:', err);
    return ctx.answerCbQuery('Xatolik yuz berdi.', { show_alert: true });
  } finally { client.release(); }

  await bot.telegram.sendMessage(userId, `🎉 To‘lovingiz tasdiqlandi!\nPremium ${PREMIUM_DAYS} kunga faollashtirildi.\nAmal qilish muddati: ${fmtDate(until)}`).catch((e) => console.error('Foydalanuvchiga xabar yuborilmadi:', e.message));
  await ctx.editMessageCaption(`${ctx.callbackQuery.message.caption || ''}\n\n✅ TASDIQLANDI`, { reply_markup: { inline_keyboard: [] } }).catch(() => {});
  await ctx.answerCbQuery('Premium faollashtirildi.');
});

bot.action(/^reject:(\d+)$/, async (ctx) => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo‘q.', { show_alert: true });
  const r = await pool.query(
    `UPDATE payment_requests SET status='rejected', reviewed_at=NOW(), reviewed_by=$2 WHERE id=$1 AND status='pending' RETURNING telegram_id`,
    [Number(ctx.match[1]), String(ctx.from.id)]
  );
  if (!r.rowCount) return ctx.answerCbQuery('Chek topilmadi yoki avval ko‘rilgan.', { show_alert: true });
  await bot.telegram.sendMessage(r.rows[0].telegram_id, '❌ Chekingiz tasdiqlanmadi. To‘lov ma’lumotlarini tekshirib, qayta yuboring.').catch(() => {});
  await ctx.editMessageCaption(`${ctx.callbackQuery.message.caption || ''}\n\n❌ RAD ETILDI`, { reply_markup: { inline_keyboard: [] } }).catch(() => {});
  await ctx.answerCbQuery('Chek rad etildi.');
});

// Admin buyruqlari: /grant <id> [kun], /revoke <id>, /stats
bot.command('grant', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const [, idStr, daysStr] = ctx.message.text.trim().split(/\s+/);
  const uid = Number(idStr), days = Number(daysStr || PREMIUM_DAYS);
  if (!Number.isSafeInteger(uid) || !(days > 0 && days <= 3650)) return ctx.reply('Foydalanish: /grant <telegram_id> [kun]');
  const cur = await getPremiumUntil(uid);
  const until = new Date(Math.max(cur ? cur.getTime() : 0, Date.now()) + days * 86400000);
  await pool.query(
    `INSERT INTO premium_users (telegram_id, premium_until) VALUES ($1,$2)
     ON CONFLICT (telegram_id) DO UPDATE SET premium_until=EXCLUDED.premium_until, updated_at=NOW()`, [String(uid), until]);
  await ctx.reply(`✅ ${uid} uchun Premium ${fmtDate(until)} gacha.`);
});
bot.command('revoke', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const uid = Number(ctx.message.text.trim().split(/\s+/)[1]);
  if (!Number.isSafeInteger(uid)) return ctx.reply('Foydalanish: /revoke <telegram_id>');
  await pool.query('DELETE FROM premium_users WHERE telegram_id = $1', [String(uid)]);
  await ctx.reply(`🗑 ${uid} Premiumi bekor qilindi.`);
});
bot.command('stats', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const r = await pool.query(`SELECT
    (SELECT COUNT(*)::int FROM premium_users WHERE premium_until > NOW()) AS active,
    (SELECT COUNT(*)::int FROM free_usage) AS users,
    (SELECT COUNT(*)::int FROM payment_requests WHERE status='pending') AS pending`);
  const s = r.rows[0];
  await ctx.reply(`📊 Foydalanuvchilar: ${s.users}\n👑 Faol Premium: ${s.active}\n🧾 Kutilayotgan cheklar: ${s.pending}`);
});

bot.catch((err) => console.error('Telegram bot xatosi:', err));

/* ---------- Web server ---------- */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' https://telegram.org",
      "script-src-attr 'unsafe-inline'",   // app.js onclick="..." ishlatadi
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "media-src 'self' blob: data:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org"
    ].join('; '),
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'microphone=(self), camera=(), geolocation=(), payment=()'
  });
  next();
});

app.get('/health', (_req, res) => res.status(200).send('Nutq-Bot server ishlayapti'));

if (!USE_POLLING) {
  app.use(WEBHOOK_PATH, express.json({ limit: '1mb' }), bot.webhookCallback('/', { secretToken: WEBHOOK_SECRET }));
}

/* --- API: har bir so'rov Telegram initData imzosi bilan tasdiqlanadi --- */
const api = express.Router();
const apiLimit = createLimiter({ windowMs: 60_000, max: 60 });
api.use(express.json({ limit: '4kb' }));
api.use((req, res, next) => {
  if (!apiLimit(req.ip)) return res.status(429).json({ error: 'rate_limited' });
  next();
});

api.get('/config', (_req, res) => {
  res.json({ botUsername: BOT_USERNAME, guestsAllowed: ALLOW_GUESTS, freeSeconds: FREE_SECONDS, price: PREMIUM_PRICE, days: PREMIUM_DAYS });
});

api.use((req, res, next) => {
  const m = /^tma (.+)$/.exec(req.get('authorization') || '');
  const user = m && verifyInitData(m[1], BOT_TOKEN);
  if (!user) return res.status(401).json({ error: 'unauthorized' });
  req.tgUser = user;
  next();
});

async function state(id) {
  const [prem, usage] = await Promise.all([
    getPremiumUntil(id),
    pool.query('SELECT used_seconds FROM free_usage WHERE telegram_id = $1', [String(id)])
  ]);
  return {
    premium: isActive(prem),
    premiumUntil: isActive(prem) ? prem.getTime() : 0,
    used: usage.rowCount ? usage.rows[0].used_seconds : 0,
    freeSeconds: FREE_SECONDS
  };
}

// Sessiya boshlanishi / holatni yangilash
api.get('/me', async (req, res, next) => {
  try {
    await pool.query(
      `INSERT INTO free_usage (telegram_id) VALUES ($1) ON CONFLICT (telegram_id) DO UPDATE SET last_seen = NOW()`,
      [String(req.tgUser.id)]);
    res.json(await state(req.tgUser.id));
  } catch (e) { next(e); }
});

// Har ~10 soniyada: bepul vaqt FAQAT server soati bo'yicha hisoblanadi
api.post('/heartbeat', async (req, res, next) => {
  try {
    const id = String(req.tgUser.id);
    const prem = await getPremiumUntil(id);
    if (!isActive(prem)) {
      await pool.query(
        `INSERT INTO free_usage (telegram_id) VALUES ($1)
         ON CONFLICT (telegram_id) DO UPDATE SET
           used_seconds = LEAST($2::int, free_usage.used_seconds +
             LEAST(GREATEST(EXTRACT(EPOCH FROM (NOW() - free_usage.last_seen)), 0), 15)::int),
           last_seen = NOW()`,
        [id, FREE_SECONDS]);
    }
    res.json(await state(id));
  } catch (e) { next(e); }
});

// To'lov rekvizitlari faqat tasdiqlangan Telegram foydalanuvchiga ko'rsatiladi
api.get('/payment-info', (_req, res) => {
  res.json({ cardNumber: CARD_NUMBER.replace(/(\d{4})(?=\d)/g, '$1 '), cardOwner: CARD_OWNER, price: PREMIUM_PRICE, days: PREMIUM_DAYS });
});

api.use((err, _req, res, _next) => { console.error('API xatosi:', err); res.status(500).json({ error: 'server_error' }); });
app.use('/api', api);

app.use(express.static(path.join(__dirname, 'logoped'), { dotfiles: 'ignore', maxAge: '1h' }));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'logoped', 'index.html')));

/* ---------- Ishga tushirish ---------- */
(async () => {
  try {
    await initDb();
    const server = app.listen(PORT, '0.0.0.0', () => console.log(`Web server ${PORT}-portda ishga tushdi`));
    if (USE_POLLING) {
      await bot.telegram.deleteWebhook();
      bot.launch().catch((e) => { console.error('Bot to‘xtadi:', e); process.exit(1); }); // launch() to'xtaguncha qaytmaydi — await qilinmaydi
      console.log('Telegram bot (polling) ishga tushdi');
    } else {
      await bot.telegram.setWebhook(WEBAPP_URL + WEBHOOK_PATH, { secret_token: WEBHOOK_SECRET, allowed_updates: ['message', 'callback_query'] });
      console.log('Telegram webhook o‘rnatildi');
    }
    const stop = (sig) => { if (USE_POLLING) bot.stop(sig); server.close(() => pool.end().then(() => process.exit(0))); };
    process.once('SIGINT', () => stop('SIGINT'));
    process.once('SIGTERM', () => stop('SIGTERM'));
  } catch (err) {
    console.error('Server ishga tushmadi:', err);
    process.exit(1);
  }
})();
