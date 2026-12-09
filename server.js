'use strict';
const crypto = require('crypto');
const path = require('path');
const express = require('express');
const { Telegraf, Markup } = require('telegraf');
const { Pool } = require('pg');
const { verifyInitData } = require('./lib/telegramAuth');
const { createLimiter } = require('./lib/rateLimit');
const ACT = require('./lib/activity');
const { SECTIONS: TEACHER_SECTIONS } = require('./lib/teacherContent');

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
const REFERRAL_BONUS_RAW = Number(env.REFERRAL_BONUS_STARS || 20);
const REFERRAL_BONUS_STARS = Number.isFinite(REFERRAL_BONUS_RAW) ? Math.max(1, Math.min(1000, Math.floor(REFERRAL_BONUS_RAW))) : 20;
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
    CREATE TABLE IF NOT EXISTS teachers (
      telegram_id BIGINT PRIMARY KEY,
      specialty TEXT NOT NULL,
      info TEXT,
      username TEXT,
      first_name TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ,
      reviewed_by BIGINT
    );
    CREATE TABLE IF NOT EXISTS children (
      telegram_id BIGINT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      age SMALLINT NOT NULL,
      avatar TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS activity (
      id BIGSERIAL PRIMARY KEY,
      telegram_id BIGINT NOT NULL,
      key TEXT NOT NULL,
      correct INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL DEFAULT 1,
      stars INTEGER NOT NULL DEFAULT 0,
      secs INTEGER NOT NULL DEFAULT 0,
      detail TEXT,
      day DATE NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS activity_user_idx ON activity (telegram_id, day);
    CREATE INDEX IF NOT EXISTS activity_day_idx ON activity (day, created_at DESC);
    CREATE UNIQUE INDEX IF NOT EXISTS activity_goal_once ON activity (telegram_id, day) WHERE key = 'goal';
    CREATE TABLE IF NOT EXISTS app_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS free_usage (
      telegram_id BIGINT PRIMARY KEY,
      used_seconds INTEGER NOT NULL DEFAULT 0,
      last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS referrals (
      referred_id BIGINT PRIMARY KEY,
      referrer_id BIGINT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','credited')),
      bonus_stars INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      credited_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS referrals_referrer_idx ON referrals (referrer_id, status);
  `);
}

async function getPremiumUntil(id) {
  const r = await pool.query('SELECT premium_until FROM premium_users WHERE telegram_id = $1', [String(id)]);
  return r.rowCount ? new Date(r.rows[0].premium_until) : null;
}
const isActive = (d) => !!d && d.getTime() > Date.now();
const fmtDate = (d) => d.toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' });

/* ---------- O'qituvchilar (Defektolog / Maxsus pedagog) ---------- */
const SPECIALTIES = { defektolog: 'Defektolog', maxsus: 'Maxsus pedagog' };
async function getTeacher(id) {
  if (Number(id) === ADMIN_TELEGRAM_ID) return { status: 'approved', specialty: 'Administrator' };   // admin sinab ko'rishi uchun
  const r = await pool.query('SELECT status, specialty FROM teachers WHERE telegram_id = $1', [String(id)]);
  if (!r.rowCount) return null;
  return { status: r.rows[0].status, specialty: SPECIALTIES[r.rows[0].specialty] || r.rows[0].specialty };
}


/* ---------- Bola profili, mashq natijalari, botga avtomatik yuborish ---------- */
const TODAY_SQL = `(NOW() AT TIME ZONE 'Asia/Tashkent')::date`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const noteLimit = createLimiter({ windowMs: 60_000, max: 40 });   // bitta foydalanuvchi: daqiqasiga 40 natija
let liveOn = true;   // admin har bir mashq xabarini oladimi (/live on|off)

// Telegram chekloviga mos navbat: har bir chatga ~1 xabar/soniya, navbat to'lsa eskirgan xabarlar tashlanadi
const chains = new Map();
function notify(chatId, text) {
  const k = String(chatId);
  const st = chains.get(k) || { p: Promise.resolve(), n: 0 };
  if (st.n >= 25) return;
  st.n++;
  st.p = st.p
    .then(() => bot.telegram.sendMessage(chatId, text))
    .catch((e) => console.error('Xabar yuborilmadi (' + k + '):', e.message))
    .then(() => sleep(1100))
    .then(() => { st.n--; });
  chains.set(k, st);
}
async function getChild(id) {
  const r = await pool.query('SELECT first_name, last_name, age, avatar FROM children WHERE telegram_id = $1', [String(id)]);
  return r.rowCount ? r.rows[0] : null;
}
async function todayStars(id) {
  const r = await pool.query(`SELECT COALESCE(SUM(stars),0)::int AS n FROM activity WHERE telegram_id=$1 AND day=${TODAY_SQL} AND key<>'goal'`, [String(id)]);
  return r.rows[0].n;
}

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
const teacherLimit = createLimiter({ windowMs: 10 * 60_000, max: 3 });
const awaitingTeacher = new Map();   // telegram_id -> { specialty, ts } (xotirada; 30 daqiqadan keyin eskiradi)
const AWAIT_MS = 30 * 60_000;

async function sendSiteButton(ctx) {
  if (!isPrivate(ctx)) return;
  return ctx.reply(
    '🚀 Nutq-Bot saytiga kirish uchun quyidagi tugmani bosing. Sayt istalgan payt Telegram menyusidagi «🚀 Sayt» tugmasi orqali ham ochiladi.',
    Markup.inlineKeyboard([[Markup.button.webApp('🚀 SAYTNI OCHISH', WEBAPP_URL)]])
  );
}
bot.start(async (ctx) => {
  if (!isPrivate(ctx)) return;
  // Telegram deep-link: /start ref_<telegram_id>. Bitta foydalanuvchi faqat bir marta taklif bonusi keltiradi.
  const payload = String(ctx.startPayload || '');
  const refMatch = /^ref_(\d{5,20})$/.exec(payload);
  if (refMatch && refMatch[1] !== String(ctx.from.id)) {
    await pool.query(
      `INSERT INTO referrals (referred_id, referrer_id)
       SELECT $1, $2 WHERE NOT EXISTS (SELECT 1 FROM children WHERE telegram_id=$1)
       ON CONFLICT (referred_id) DO NOTHING`,
      [String(ctx.from.id), refMatch[1]]
    ).catch((e) => console.error('Referral saqlanmadi:', e.message));
  }
  await ctx.reply(
    `Assalomu alaykum, ${ctx.from.first_name || 'do‘stim'}! 🦉\n\nNutq-Botga xush kelibsiz! Saytga kirish uchun pastdagi katta tugmani bosing. Keyingi safar ham Telegram menyusidagi «🚀 Sayt» tugmasidan foydalanishingiz mumkin.\n\n👨‍👩‍👧 Bola va ota-ona — barcha mashqlar ochiq.\n👩‍🏫 O‘qituvchi — admin ruxsati bilan.`,
    Markup.inlineKeyboard([
      [Markup.button.webApp('🚀 SAYTNI OCHISH', WEBAPP_URL)],
      [Markup.button.callback('👩‍🏫 O‘qituvchi sifatida ariza', 'teacher_apply')],
      [Markup.button.callback('👑 Premium olish', 'show_premium')],
      [Markup.button.callback('📅 Premium holati', 'my_status')]
    ])
  );
});
bot.command(['sayt', 'site'], sendSiteButton);
bot.help((ctx) => ctx.reply('Buyruqlar:\n/start yoki /sayt — Saytni ochish\n/teacher — O‘qituvchi (Defektolog / Maxsus pedagog) arizasi\n/natija — bugungi natijam\n/premium — Premium to‘lovi\n/status — Premium holati'));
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
const isAwaitingTeacher = (ctx) => {
  const a = ctx.from && awaitingTeacher.get(String(ctx.from.id));
  if (a && Date.now() - a.ts > AWAIT_MS) { awaitingTeacher.delete(String(ctx.from.id)); return false; }
  return !!a;
};
bot.on('photo', async (ctx) => {
  if (isPrivate(ctx) && isAwaitingTeacher(ctx)) return ctx.reply('Hozir o‘qituvchi arizasi uchun matn yozing (ism-familiya, ish joyi). Chek yuborish uchun avval /cancel ni bosing.');
  const p = ctx.message.photo || [];
  const best = p[p.length - 1];
  if (best) await saveReceipt(ctx, best.file_id, best.file_unique_id, 'photo');
});
bot.on('document', async (ctx) => {
  if (isPrivate(ctx) && isAwaitingTeacher(ctx)) return ctx.reply('Hozir o‘qituvchi arizasi uchun matn yozing (ism-familiya, ish joyi). Chek yuborish uchun avval /cancel ni bosing.');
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


/* ---------- O'qituvchi arizasi va admin tasdiqlashi ---------- */
async function startTeacherApplication(ctx) {
  if (!isPrivate(ctx)) return;
  const t = await getTeacher(ctx.from.id);
  if (t && t.status === 'approved') {
    return ctx.reply(`✅ Siz tasdiqlangansiz (${t.specialty}). Saytni ochib, «O‘qituvchi» yo‘nalishini tanlang.`,
      Markup.inlineKeyboard([[Markup.button.webApp('🚀 Saytni ochish', WEBAPP_URL)]]));
  }
  if (t && t.status === 'pending') return ctx.reply('⏳ Arizangiz admin tomonidan ko‘rib chiqilmoqda. Natija shu yerga yuboriladi.');
  await ctx.reply('Mutaxassisligingizni tanlang:', Markup.inlineKeyboard([
    [Markup.button.callback('🧩 Defektolog', 'tspec:defektolog')],
    [Markup.button.callback('🎓 Maxsus pedagog', 'tspec:maxsus')]
  ]));
}
bot.command('teacher', startTeacherApplication);
bot.action('teacher_apply', async (ctx) => { await ctx.answerCbQuery(); await startTeacherApplication(ctx); });
bot.command('cancel', (ctx) => { if (ctx.from) awaitingTeacher.delete(String(ctx.from.id)); return isPrivate(ctx) && ctx.reply('Bekor qilindi.'); });

bot.action(/^tspec:(defektolog|maxsus)$/, async (ctx) => {
  await ctx.answerCbQuery();
  if (!isPrivate(ctx)) return;
  const t = await getTeacher(ctx.from.id);
  if (t && (t.status === 'approved' || t.status === 'pending')) return startTeacherApplication(ctx);
  awaitingTeacher.set(String(ctx.from.id), { specialty: ctx.match[1], ts: Date.now() });
  await ctx.reply(`Tanlandi: ${SPECIALTIES[ctx.match[1]]}.\n\nEndi bitta xabarda yozing:\n• Ism-familiyangiz\n• Ish joyingiz (maktab / markaz / bog‘cha)\n• Diplom yoki malaka haqida qisqacha\n\nBekor qilish: /cancel`);
});

bot.on('text', async (ctx, next) => {
  if (!isPrivate(ctx) || !isAwaitingTeacher(ctx)) return next();
  const text = (ctx.message.text || '').trim();
  if (text.startsWith('/')) return next();
  if (text.length < 8 || text.length > 600) return ctx.reply('Iltimos, 8 dan 600 gacha belgi yozing: ism-familiya, ish joyi, diplom/malaka.');
  if (!teacherLimit(String(ctx.from.id))) return ctx.reply('Juda ko‘p urinish. Birozdan so‘ng qayta urinib ko‘ring.');
  const u = ctx.from;
  const { specialty } = awaitingTeacher.get(String(u.id));
  awaitingTeacher.delete(String(u.id));
  const r = await pool.query(
    `INSERT INTO teachers (telegram_id, specialty, info, username, first_name, status)
     VALUES ($1,$2,$3,$4,$5,'pending')
     ON CONFLICT (telegram_id) DO UPDATE SET specialty=EXCLUDED.specialty, info=EXCLUDED.info, username=EXCLUDED.username,
       first_name=EXCLUDED.first_name, status='pending', created_at=NOW(), reviewed_at=NULL, reviewed_by=NULL
       WHERE teachers.status IN ('rejected','revoked')
     RETURNING telegram_id`,
    [String(u.id), specialty, text, u.username || null, u.first_name || null]);
  if (!r.rowCount) return ctx.reply('Sizning arizangiz allaqachon mavjud (kutilmoqda yoki tasdiqlangan).');
  const caption = `👩‍🏫 Yangi o‘qituvchi arizasi\nMutaxassislik: ${SPECIALTIES[specialty]}\nTelegram: ${u.first_name || ''} ${u.username ? '@' + u.username : '(username yo‘q)'}\nTelegram ID: ${u.id}\n\n${text}`;
  await bot.telegram.sendMessage(ADMIN_TELEGRAM_ID, caption, Markup.inlineKeyboard([[
    Markup.button.callback('✅ Ruxsat berish', `tapprove:${u.id}`),
    Markup.button.callback('❌ Rad etish', `treject:${u.id}`)
  ]]));
  await ctx.reply('Arizangiz adminga yuborildi. Ruxsat berilgach, shu yerga xabar keladi. Rahmat!');
});

bot.action(/^tapprove:(\d+)$/, async (ctx) => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo‘q.', { show_alert: true });
  const r = await pool.query(
    `UPDATE teachers SET status='approved', reviewed_at=NOW(), reviewed_by=$2 WHERE telegram_id=$1 AND status='pending' RETURNING telegram_id, specialty`,
    [ctx.match[1], String(ctx.from.id)]);
  if (!r.rowCount) return ctx.answerCbQuery('Ariza topilmadi yoki avval ko‘rilgan.', { show_alert: true });
  await bot.telegram.sendMessage(r.rows[0].telegram_id,
    `🎉 Arizangiz tasdiqlandi! Siz endi ${SPECIALTIES[r.rows[0].specialty]} sifatida saytga kira olasiz.\n\nSaytni oching va «O‘qituvchi» yo‘nalishini tanlang.`,
    Markup.inlineKeyboard([[Markup.button.webApp('🚀 Saytni ochish', WEBAPP_URL)]])).catch((e) => console.error('O‘qituvchiga xabar yuborilmadi:', e.message));
  await ctx.editMessageText(`${ctx.callbackQuery.message.text || ''}\n\n✅ RUXSAT BERILDI`, { reply_markup: { inline_keyboard: [] } }).catch(() => {});
  await ctx.answerCbQuery('Ruxsat berildi.');
});
bot.action(/^treject:(\d+)$/, async (ctx) => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo‘q.', { show_alert: true });
  const r = await pool.query(
    `UPDATE teachers SET status='rejected', reviewed_at=NOW(), reviewed_by=$2 WHERE telegram_id=$1 AND status='pending' RETURNING telegram_id`,
    [ctx.match[1], String(ctx.from.id)]);
  if (!r.rowCount) return ctx.answerCbQuery('Ariza topilmadi yoki avval ko‘rilgan.', { show_alert: true });
  await bot.telegram.sendMessage(r.rows[0].telegram_id, '❌ Arizangiz tasdiqlanmadi. Ma’lumotlaringizni to‘liqroq yozib, /teacher orqali qayta yuborishingiz mumkin.').catch(() => {});
  await ctx.editMessageText(`${ctx.callbackQuery.message.text || ''}\n\n❌ RAD ETILDI`, { reply_markup: { inline_keyboard: [] } }).catch(() => {});
  await ctx.answerCbQuery('Ariza rad etildi.');
});

// Admin: /teachers — ro'yxat, /addteacher <id> <defektolog|maxsus>, /removeteacher <id>
bot.command('teachers', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const r = await pool.query(`SELECT telegram_id, specialty, first_name, username, status FROM teachers WHERE status IN ('approved','pending') ORDER BY status, created_at LIMIT 100`);
  if (!r.rowCount) return ctx.reply('Hozircha o‘qituvchilar yo‘q.');
  await ctx.reply(r.rows.map((t) => `${t.status === 'approved' ? '✅' : '⏳'} ${t.first_name || ''} ${t.username ? '@' + t.username : ''} — ${SPECIALTIES[t.specialty] || t.specialty} — ID ${t.telegram_id}`).join('\n'));
});
bot.command('addteacher', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const [, idStr, spec] = ctx.message.text.trim().split(/\s+/);
  const uid = Number(idStr);
  if (!Number.isSafeInteger(uid) || !SPECIALTIES[spec]) return ctx.reply('Foydalanish: /addteacher <telegram_id> <defektolog|maxsus>');
  await pool.query(
    `INSERT INTO teachers (telegram_id, specialty, status, reviewed_at, reviewed_by) VALUES ($1,$2,'approved',NOW(),$3)
     ON CONFLICT (telegram_id) DO UPDATE SET specialty=EXCLUDED.specialty, status='approved', reviewed_at=NOW(), reviewed_by=EXCLUDED.reviewed_by`,
    [String(uid), spec, String(ctx.from.id)]);
  await ctx.reply(`✅ ${uid} — ${SPECIALTIES[spec]} sifatida tasdiqlandi.`);
});
bot.command('removeteacher', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const uid = Number(ctx.message.text.trim().split(/\s+/)[1]);
  if (!Number.isSafeInteger(uid)) return ctx.reply('Foydalanish: /removeteacher <telegram_id>');
  const r = await pool.query(`UPDATE teachers SET status='revoked', reviewed_at=NOW(), reviewed_by=$2 WHERE telegram_id=$1 RETURNING telegram_id`, [String(uid), String(ctx.from.id)]);
  await ctx.reply(r.rowCount ? `🗑 ${uid} ruxsati bekor qilindi.` : 'Bunday o‘qituvchi topilmadi.');
});


/* ---------- Ota-ona va admin buyruqlari (natijalar) ---------- */
const dayLine = (r) => `${r.first_name ? r.first_name + ' ' + r.last_name + ' (' + r.age + ')' : 'ID ' + r.telegram_id} — ⭐ ${r.stars}/${ACT.DAILY_GOAL} · ${r.n} ta mashq · ${r.total ? Math.round(r.correct / r.total * 100) : 0}%`;
bot.command('natija', async (ctx) => {
  if (!isPrivate(ctx)) return;
  const id = String(ctx.from.id);
  const [child, r] = await Promise.all([getChild(id), pool.query(
    `SELECT key, correct, total, stars FROM activity WHERE telegram_id=$1 AND day=${TODAY_SQL} AND key<>'goal' ORDER BY created_at`, [id])]);
  if (!r.rowCount) return ctx.reply('Bugun hali mashq bajarilmadi. Saytni ochib boshlang! 🚀');
  const stars = r.rows.reduce((a, x) => a + x.stars, 0);
  const lines = r.rows.map((x) => `${ACT.KEYS[x.key][0]} ${ACT.KEYS[x.key][1]}: ${x.correct}/${x.total} · ⭐${x.stars}`);
  await ctx.reply(`📅 Bugungi natija — ${ACT.childLabel(child)}\n\n${lines.slice(-25).join('\n')}\n\n⭐ ${stars}/${ACT.DAILY_GOAL}  ${ACT.bar(stars)}`);
});
bot.command('live', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const arg = (ctx.message.text.trim().split(/\s+/)[1] || '').toLowerCase();
  if (arg !== 'on' && arg !== 'off') return ctx.reply(`Jonli kuzatuv: ${liveOn ? 'YOQILGAN ✅' : 'O‘CHIRILGAN ⏸'}\nFoydalanish: /live on | /live off`);
  liveOn = arg === 'on';
  await pool.query(`INSERT INTO app_settings (key, value) VALUES ('live',$1) ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value`, [liveOn ? '1' : '0']);
  await ctx.reply(liveOn ? '✅ Har bir bajarilgan mashq sizga yuboriladi.' : '⏸ Jonli xabarlar o‘chirildi. /report orqali kunlik hisobotni ko‘rishingiz mumkin.');
});
bot.command('report', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const r = await pool.query(`SELECT a.telegram_id, c.first_name, c.last_name, c.age, COUNT(*)::int AS n, COALESCE(SUM(a.stars),0)::int AS stars,
      COALESCE(SUM(a.correct),0)::int AS correct, COALESCE(SUM(a.total),0)::int AS total
    FROM activity a LEFT JOIN children c USING (telegram_id) WHERE a.day=${TODAY_SQL} AND a.key<>'goal'
    GROUP BY a.telegram_id, c.first_name, c.last_name, c.age ORDER BY stars DESC LIMIT 40`);
  if (!r.rowCount) return ctx.reply('Bugun hali hech kim mashq bajarmadi.');
  const goals = r.rows.filter((x) => x.stars >= ACT.DAILY_GOAL).length;
  await ctx.reply(`📊 Bugungi hisobot (${r.rowCount} bola, ${goals} tasi ${ACT.DAILY_GOAL} ⭐ ga yetdi)\n\n${r.rows.map(dayLine).join('\n')}`.slice(0, 4000));
});
bot.command('children', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const r = await pool.query(`SELECT c.telegram_id, c.first_name, c.last_name, c.age, c.updated_at,
      COALESCE((SELECT SUM(stars) FROM activity a WHERE a.telegram_id=c.telegram_id AND a.key<>'goal'),0)::int AS stars
    FROM children c ORDER BY c.updated_at DESC LIMIT 40`);
  if (!r.rowCount) return ctx.reply('Hali bola profillari yo‘q.');
  await ctx.reply(`👧👦 Bolalar (${r.rowCount}):\n\n${r.rows.map((x) => `${x.first_name} ${x.last_name} (${x.age}) · ⭐ ${x.stars} · ID ${x.telegram_id}`).join('\n')}\n\nBatafsil: /child <id>`.slice(0, 4000));
});
bot.command('child', async (ctx) => {
  if (!isAdmin(ctx) || !isPrivate(ctx)) return;
  const uid = Number(ctx.message.text.trim().split(/\s+/)[1]);
  if (!Number.isSafeInteger(uid)) return ctx.reply('Foydalanish: /child <telegram_id>');
  const [child, last, per] = await Promise.all([
    getChild(uid),
    pool.query(`SELECT key, correct, total, stars, secs, detail, created_at FROM activity WHERE telegram_id=$1 AND key<>'goal' ORDER BY created_at DESC LIMIT 15`, [String(uid)]),
    pool.query(`SELECT key, COUNT(*)::int AS n, SUM(correct)::int AS c, SUM(total)::int AS t FROM activity WHERE telegram_id=$1 AND key<>'goal' GROUP BY key ORDER BY n DESC`, [String(uid)])
  ]);
  if (!child && !last.rowCount) return ctx.reply('Bunday foydalanuvchi topilmadi.');
  const acc = per.rows.map((x) => `${ACT.KEYS[x.key][0]} ${ACT.KEYS[x.key][1]}: ${x.n} marta · ${x.t ? Math.round(x.c / x.t * 100) : 0}%`);
  const ev = last.rows.map((x) => `${fmtDate(new Date(x.created_at))} — ${ACT.KEYS[x.key][1]} ${x.correct}/${x.total} ⭐${x.stars}${x.detail ? ' · ' + x.detail : ''}`);
  await ctx.reply(`👤 ${ACT.childLabel(child)} · ID ${uid}\n\n📈 Mashqlar bo‘yicha:\n${acc.join('\n') || '—'}\n\n🕘 So‘nggi 15 ta:\n${ev.join('\n') || '—'}`.slice(0, 4000));
});

bot.catch((err) => console.error('Telegram bot xatosi:', err));
process.on('unhandledRejection', (e) => console.error('Kutilmagan xato (promise):', e && e.message ? e.message : e));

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
// IP bo'yicha cheklov faqat suiiste'moldan himoya (keng): maktab/markaz Wi-Fi'sida ko'p bola bitta IP dan kiradi.
const ipLimit = createLimiter({ windowMs: 60_000, max: 600 });
// Asosiy cheklov — tasdiqlangan foydalanuvchi bo'yicha
const userLimit = createLimiter({ windowMs: 60_000, max: 90 });
api.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });   // bolalar ma'lumoti keshlanmasin
api.use(express.json({ limit: '4kb' }));
api.use((req, res, next) => {
  if (!ipLimit(req.ip)) return res.status(429).json({ error: 'rate_limited' });
  next();
});

api.get('/config', (_req, res) => {
  res.json({ botUsername: BOT_USERNAME, guestsAllowed: ALLOW_GUESTS, freeSeconds: FREE_SECONDS, price: PREMIUM_PRICE, days: PREMIUM_DAYS, dailyGoal: ACT.DAILY_GOAL });
});

api.use((req, res, next) => {
  const m = /^tma (.+)$/.exec(req.get('authorization') || '');
  const user = m && verifyInitData(m[1], BOT_TOKEN);
  if (!user) return res.status(401).json({ error: 'unauthorized' });
  req.tgUser = user;
  if (!userLimit(String(user.id))) return res.status(429).json({ error: 'rate_limited' });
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

// --- O'qituvchi bo'limi: FAQAT admin tasdiqlagan foydalanuvchiga (kontent serverda saqlanadi) ---
api.get('/teacher/status', async (req, res, next) => {
  try {
    const t = await getTeacher(req.tgUser.id);
    res.json({ status: t ? t.status : 'none', specialty: t ? t.specialty : '', admin: Number(req.tgUser.id) === ADMIN_TELEGRAM_ID });
  } catch (e) { next(e); }
});
api.get('/teacher/methods', async (req, res, next) => {
  try {
    const t = await getTeacher(req.tgUser.id);
    if (!t || t.status !== 'approved') return res.status(403).json({ error: 'teacher_not_approved' });
    res.json({ specialty: t.specialty, sections: TEACHER_SECTIONS });
  } catch (e) { next(e); }
});

// --- Bola profili (ism, familiya, yosh) va kunlik progress ---
api.get('/progress', async (req, res, next) => {
  try {
    const id = req.tgUser.id;
    const [child, today, tot, bonus] = await Promise.all([
      getChild(id), todayStars(id),
      pool.query(`SELECT COALESCE(SUM(stars),0)::int AS n FROM activity WHERE telegram_id=$1 AND key<>'goal'`, [String(id)]),
      pool.query(`SELECT COALESCE(SUM(bonus_stars),0)::int AS n FROM referrals WHERE referrer_id=$1 AND status='credited'`, [String(id)])
    ]);
    res.json({
      profile: child ? { name: child.first_name, surname: child.last_name, age: child.age, av: child.avatar || '🙂' } : null,
      todayStars: today, totalStars: tot.rows[0].n, bonusStars: bonus.rows[0].n, goal: ACT.DAILY_GOAL
    });
  } catch (e) { next(e); }
});
api.post('/profile', async (req, res, next) => {
  try {
    const p = ACT.validateProfile(req.body);
    if (!p) return res.status(400).json({ error: 'bad_profile' });
    const client = await pool.connect();
    let referralBonus = 0;
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO children (telegram_id, first_name, last_name, age, avatar) VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (telegram_id) DO UPDATE SET first_name=EXCLUDED.first_name, last_name=EXCLUDED.last_name,
           age=EXCLUDED.age, avatar=EXCLUDED.avatar, updated_at=NOW()`,
        [String(req.tgUser.id), p.name, p.surname, p.age, p.av]);
      const credited = await client.query(
        `UPDATE referrals SET status='credited', bonus_stars=$2, credited_at=NOW()
         WHERE referred_id=$1 AND status='pending' RETURNING referrer_id`,
        [String(req.tgUser.id), REFERRAL_BONUS_STARS]);
      referralBonus = credited.rowCount ? REFERRAL_BONUS_STARS : 0;
      await client.query('COMMIT');
    } catch (e) { await client.query('ROLLBACK'); throw e; }
    finally { client.release(); }
    res.json({ ok: true, referralBonus });
  } catch (e) { next(e); }
});

// --- Taklif havolasi va reklama statistikasi ---
api.get('/referrals', async (req, res, next) => {
  try {
    const id = String(req.tgUser.id);
    const r = await pool.query(
      `SELECT COUNT(*) FILTER (WHERE status='credited')::int AS joined,
              COALESCE(SUM(bonus_stars) FILTER (WHERE status='credited'),0)::int AS bonus
       FROM referrals WHERE referrer_id=$1`, [id]);
    const link = BOT_USERNAME ? `https://t.me/${BOT_USERNAME}?start=ref_${id}` : '';
    res.json({ link, joined: r.rows[0].joined, bonusStars: r.rows[0].bonus, rewardPerInvite: REFERRAL_BONUS_STARS });
  } catch (e) { next(e); }
});

// --- Har bir bajarilgan mashq: bazaga yoziladi va botga AVTOMATIK yuboriladi ---
api.post('/activity', async (req, res, next) => {
  try {
    const a = ACT.validateActivity(req.body);
    if (!a) return res.status(400).json({ error: 'bad_activity' });
    const id = req.tgUser.id;
    if (!noteLimit(String(id))) return res.status(429).json({ error: 'rate_limited' });
    const child = await getChild(id);
    // Kim bajarayotgani noma'lum bo'lmasligi uchun: profil (ism, familiya, yosh) bo'lmasa natija qabul qilinmaydi
    if (!child) return res.status(428).json({ error: 'profile_required' });
    await pool.query(
      `INSERT INTO activity (telegram_id, key, correct, total, stars, secs, detail, day) VALUES ($1,$2,$3,$4,$5,$6,$7,${TODAY_SQL})`,
      [String(id), a.key, a.correct, a.total, a.stars, a.secs, a.detail || null]);
    const stars = await todayStars(id);
    const adminSelf = Number(id) === ADMIN_TELEGRAM_ID;
    notify(id, ACT.formatActivity({ child, tg: req.tgUser, act: a, todayStars: stars, forAdmin: adminSelf }));
    if (!adminSelf && liveOn) notify(ADMIN_TELEGRAM_ID, ACT.formatActivity({ child, tg: req.tgUser, act: a, todayStars: stars, forAdmin: true }));
    let goalReached = false;
    if (stars >= ACT.DAILY_GOAL) {
      const g = await pool.query(
        `INSERT INTO activity (telegram_id, key, correct, total, stars, secs, day) VALUES ($1,'goal',1,1,0,0,${TODAY_SQL})
         ON CONFLICT (telegram_id, day) WHERE key = 'goal' DO NOTHING RETURNING id`, [String(id)]);
      if (g.rowCount) {
        goalReached = true;
        notify(id, ACT.formatGoal({ child, tg: req.tgUser, forAdmin: adminSelf }));
        if (!adminSelf) notify(ADMIN_TELEGRAM_ID, ACT.formatGoal({ child, tg: req.tgUser, forAdmin: true }));
      }
    }
    res.json({ ok: true, todayStars: stars, goal: ACT.DAILY_GOAL, goalReached });
  } catch (e) { next(e); }
});

// --- Admin: hammasini kuzatish (server har so'rovda Telegram ID ni tekshiradi) ---
api.get('/admin/overview', async (req, res, next) => {
  try {
    if (Number(req.tgUser.id) !== ADMIN_TELEGRAM_ID) return res.status(403).json({ error: 'forbidden' });
    const [today, recent, totals] = await Promise.all([
      pool.query(`SELECT a.telegram_id, c.first_name, c.last_name, c.age, COUNT(*)::int AS n, COALESCE(SUM(a.stars),0)::int AS stars,
                    COALESCE(SUM(a.correct),0)::int AS correct, COALESCE(SUM(a.total),0)::int AS total, MAX(a.created_at) AS last
                  FROM activity a LEFT JOIN children c USING (telegram_id)
                  WHERE a.day=${TODAY_SQL} AND a.key<>'goal' GROUP BY a.telegram_id, c.first_name, c.last_name, c.age
                  ORDER BY stars DESC LIMIT 100`),
      pool.query(`SELECT a.telegram_id, a.key, a.correct, a.total, a.stars, a.secs, a.detail, a.created_at, c.first_name, c.last_name, c.age
                  FROM activity a LEFT JOIN children c USING (telegram_id) WHERE a.key<>'goal' ORDER BY a.created_at DESC LIMIT 40`),
      pool.query(`SELECT (SELECT COUNT(*)::int FROM children) AS children,
                         (SELECT COUNT(*)::int FROM teachers WHERE status='approved') AS teachers,
                         (SELECT COUNT(*)::int FROM activity WHERE key='goal' AND day=${TODAY_SQL}) AS goals`)
    ]);
    const label = (r) => (r.first_name ? `${r.first_name} ${r.last_name} (${r.age})` : 'ID ' + r.telegram_id);
    res.json({
      goal: ACT.DAILY_GOAL, liveOn, totals: totals.rows[0],
      today: today.rows.map((r) => ({ id: r.telegram_id, name: label(r), n: r.n, stars: r.stars, acc: r.total ? Math.round(r.correct / r.total * 100) : 0, last: r.last })),
      recent: recent.rows.map((r) => ({ id: r.telegram_id, name: label(r), key: r.key, title: (ACT.KEYS[r.key] || ['', r.key]).join(' '), correct: r.correct, total: r.total, stars: r.stars, secs: r.secs, detail: r.detail, at: r.created_at }))
    });
  } catch (e) { next(e); }
});

api.use((err, _req, res, _next) => { console.error('API xatosi:', err); res.status(500).json({ error: 'server_error' }); });
app.use('/api', api);

app.use(express.static(path.join(__dirname, 'logoped'), { dotfiles: 'ignore', maxAge: '1h' }));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'logoped', 'index.html')));

/* ---------- Ishga tushirish ---------- */
(async () => {
  try {
    await initDb();
    try { const lv = await pool.query(`SELECT value FROM app_settings WHERE key='live'`); if (lv.rowCount) liveOn = lv.rows[0].value === '1'; } catch (e) { console.error(e.message); }
    const server = app.listen(PORT, '0.0.0.0', () => console.log(`Web server ${PORT}-portda ishga tushdi`));
    // Telegram chatining pastki menyusida saytga doimiy kirish tugmasi.
    try {
      await bot.telegram.callApi('setChatMenuButton', {
        menu_button: { type: 'web_app', text: '🚀 Sayt', web_app: { url: WEBAPP_URL } }
      });
      console.log('Telegram menyusiga sayt tugmasi qo‘shildi');
    } catch (e) {
      console.error('Sayt menyu tugmasini o‘rnatib bo‘lmadi:', e.message);
    }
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
