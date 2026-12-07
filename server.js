const express = require('express');
const { Telegraf, Markup } = require('telegraf');
const { Pool } = require('pg');
const path = require('path');

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL || 'https://defektolog-sayt-production.up.railway.app';
const ADMIN_TELEGRAM_ID = Number(process.env.ADMIN_TELEGRAM_ID || 0);
const CARD_NUMBER = process.env.CARD_NUMBER || '';
const CARD_OWNER = process.env.CARD_OWNER || '';
const PREMIUM_PRICE = Number(process.env.PREMIUM_PRICE || 15000);
const PREMIUM_DAYS = Number(process.env.PREMIUM_DAYS || 30);
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL topilmadi. Railway PostgreSQL ulanishini qo‘shing.');
  process.exit(1);
}
if (!BOT_TOKEN) {
  console.error('BOT_TOKEN topilmadi.');
  process.exit(1);
}
if (!ADMIN_TELEGRAM_ID) {
  console.error('ADMIN_TELEGRAM_ID topilmadi yoki noto‘g‘ri.');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

const bot = new Telegraf(BOT_TOKEN);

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
      receipt_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ,
      reviewed_by BIGINT
    );
  `);
}

function isAdmin(ctx) {
  return Number(ctx.from && ctx.from.id) === ADMIN_TELEGRAM_ID;
}

function paymentText() {
  const card = CARD_NUMBER ? CARD_NUMBER.replace(/(\d{4})(?=\d)/g, '$1 ') : 'Karta ma’lumoti sozlanmagan';
  return `👑 Nutq-Bot Premium\n\n💳 Karta: ${card}\n👤 Karta egasi: ${CARD_OWNER || 'Sozlanmagan'}\n💰 To‘lov: ${PREMIUM_PRICE.toLocaleString('uz-UZ')} so‘m\n⏳ Muddat: ${PREMIUM_DAYS} kun\n\nTo‘lovni amalga oshirgach, chek rasmini yoki PDF faylini shu chatga yuboring. Admin pul tushganini tekshiradi va Premiumni faollashtiradi.`;
}

bot.start(async (ctx) => {
  await ctx.reply(
    `Assalomu alaykum, ${ctx.from.first_name || 'do‘stim'}! 🦉\n\nNutq-Botga xush kelibsiz.`,
    Markup.inlineKeyboard([
      [Markup.button.webApp('🚀 Saytni ochish', WEBAPP_URL)],
      [Markup.button.callback('👑 Premium olish', 'show_premium')],
      [Markup.button.callback('📅 Premium holati', 'my_status')]
    ])
  );
});

bot.help((ctx) => ctx.reply('Buyruqlar:\n/premium — Premium to‘lovi\n/status — Premium holati'));

bot.command('premium', async (ctx) => ctx.reply(paymentText()));
bot.action('show_premium', async (ctx) => {
  await ctx.answerCbQuery();
  await ctx.reply(paymentText());
});

bot.command('status', async (ctx) => {
  const result = await pool.query(
    'SELECT premium_until FROM premium_users WHERE telegram_id = $1',
    [String(ctx.from.id)]
  );
  if (!result.rowCount || new Date(result.rows[0].premium_until) <= new Date()) {
    return ctx.reply('Sizda hozir faol Premium yo‘q. /premium buyrug‘i orqali ulanish mumkin.');
  }
  return ctx.reply(`✅ Premium faol!\nAmal qilish muddati: ${new Date(result.rows[0].premium_until).toLocaleString('uz-UZ')}`);
});

bot.action('my_status', async (ctx) => {
  await ctx.answerCbQuery();
  const result = await pool.query(
    'SELECT premium_until FROM premium_users WHERE telegram_id = $1',
    [String(ctx.from.id)]
  );
  if (!result.rowCount || new Date(result.rows[0].premium_until) <= new Date()) {
    return ctx.reply('Sizda hozir faol Premium yo‘q. 👑 Premium olish uchun /premium yuboring.');
  }
  return ctx.reply(`✅ Premium faol!\nAmal qilish muddati: ${new Date(result.rows[0].premium_until).toLocaleString('uz-UZ')}`);
});

// User sends receipt photo or document. Admin verifies actual bank receipt before approval.
async function saveReceipt(ctx, fileId, type) {
  const u = ctx.from;
  const result = await pool.query(
    `INSERT INTO payment_requests (telegram_id, username, first_name, receipt_file_id, receipt_type)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [String(u.id), u.username || null, u.first_name || null, fileId, type]
  );
  const id = result.rows[0].id;
  const label = `🧾 Yangi to‘lov cheki\nID: ${id}\nFoydalanuvchi: ${u.first_name || ''}\nUsername: ${u.username ? '@' + u.username : 'yo‘q'}\nTelegram ID: ${u.id}\n\nPul bank hisobiga tushganini tekshirib, keyin qaror qiling.`;
  const keyboard = Markup.inlineKeyboard([[
    Markup.button.callback('✅ Tasdiqlash', `approve:${id}`),
    Markup.button.callback('❌ Rad etish', `reject:${id}`)
  ]]);
  if (type === 'photo') {
    await bot.telegram.sendPhoto(ADMIN_TELEGRAM_ID, fileId, { caption: label, ...keyboard });
  } else {
    await bot.telegram.sendDocument(ADMIN_TELEGRAM_ID, fileId, { caption: label, ...keyboard });
  }
  await ctx.reply('Chekingiz adminga yuborildi. To‘lov bankdan tekshirilgach, Premium faollashtiriladi. Rahmat!');
}

bot.on('photo', async (ctx) => {
  const photos = ctx.message.photo || [];
  const best = photos[photos.length - 1];
  if (best) await saveReceipt(ctx, best.file_id, 'photo');
});
bot.on('document', async (ctx) => {
  const doc = ctx.message.document;
  if (doc) await saveReceipt(ctx, doc.file_id, 'document');
});

bot.action(/^approve:(\d+)$/, async (ctx) => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo‘q.', { show_alert: true });
  const id = Number(ctx.match[1]);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const req = await client.query(
      `SELECT * FROM payment_requests WHERE id = $1 FOR UPDATE`, [id]
    );
    if (!req.rowCount || req.rows[0].status !== 'pending') {
      await client.query('ROLLBACK');
      return ctx.answerCbQuery('Bu chek allaqachon ko‘rib chiqilgan.', { show_alert: true });
    }
    const userId = req.rows[0].telegram_id;
    const current = await client.query(
      'SELECT premium_until FROM premium_users WHERE telegram_id = $1 FOR UPDATE', [String(userId)]
    );
    const now = new Date();
    const oldUntil = current.rowCount ? new Date(current.rows[0].premium_until) : now;
    const start = oldUntil > now ? oldUntil : now;
    const until = new Date(start.getTime() + PREMIUM_DAYS * 24 * 60 * 60 * 1000);
    await client.query(
      `INSERT INTO premium_users (telegram_id, premium_until)
       VALUES ($1, $2)
       ON CONFLICT (telegram_id) DO UPDATE SET premium_until = EXCLUDED.premium_until, updated_at = NOW()`,
      [String(userId), until]
    );
    await client.query(
      `UPDATE payment_requests SET status = 'approved', reviewed_at = NOW(), reviewed_by = $2 WHERE id = $1`,
      [id, String(ctx.from.id)]
    );
    await client.query('COMMIT');
    await bot.telegram.sendMessage(userId, `🎉 To‘lovingiz tasdiqlandi!\nNutq-Bot Premium ${PREMIUM_DAYS} kunga faollashtirildi.\nAmal qilish muddati: ${until.toLocaleString('uz-UZ')}`);
    await ctx.editMessageCaption(`${ctx.callbackQuery.message.caption || ''}\n\n✅ TASDIQLANDI`, { reply_markup: { inline_keyboard: [] } }).catch(() => {});
    await ctx.answerCbQuery('Premium faollashtirildi.');
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('Approve xatosi:', err);
    await ctx.answerCbQuery('Xatolik yuz berdi.', { show_alert: true });
  } finally {
    client.release();
  }
});

bot.action(/^reject:(\d+)$/, async (ctx) => {
  if (!isAdmin(ctx)) return ctx.answerCbQuery('Ruxsat yo‘q.', { show_alert: true });
  const id = Number(ctx.match[1]);
  const result = await pool.query(
    `UPDATE payment_requests SET status = 'rejected', reviewed_at = NOW(), reviewed_by = $2
     WHERE id = $1 AND status = 'pending' RETURNING telegram_id`,
    [id, String(ctx.from.id)]
  );
  if (!result.rowCount) return ctx.answerCbQuery('Chek topilmadi yoki avval ko‘rilgan.', { show_alert: true });
  await bot.telegram.sendMessage(result.rows[0].telegram_id, '❌ Chekingiz tasdiqlanmadi. Iltimos, to‘lov ma’lumotlarini tekshirib, qayta yuboring.');
  await ctx.editMessageCaption(`${ctx.callbackQuery.message.caption || ''}\n\n❌ RAD ETILDI`, { reply_markup: { inline_keyboard: [] } }).catch(() => {});
  await ctx.answerCbQuery('Chek rad etildi.');
});

bot.catch((err) => console.error('Telegram bot xatosi:', err));

app.get('/health', (_req, res) => res.status(200).send('Nutq-Bot server ishlayapti'));
app.get('/api/payment-info', (_req, res) => {
  res.json({ cardNumber: CARD_NUMBER, cardOwner: CARD_OWNER, price: PREMIUM_PRICE, days: PREMIUM_DAYS });
});
app.use(express.static(path.join(__dirname, 'logoped')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'logoped', 'index.html')));

(async () => {
  try {
    await initDb();
    await bot.launch();
    console.log('Telegram bot ishga tushdi');
    app.listen(PORT, '0.0.0.0', () => console.log(`Web server ${PORT}-portda ishga tushdi`));
  } catch (err) {
    console.error('Server ishga tushmadi:', err);
    process.exit(1);
  }
})();

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
