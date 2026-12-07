const express = require('express');
const { Telegraf, Markup } = require('telegraf');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const BOT_TOKEN = process.env.BOT_TOKEN;
const WEBAPP_URL = process.env.WEBAPP_URL || 'https://defektolog-sayt-production.up.railway.app';

app.get('/health', (_req, res) => res.status(200).send('Nutq-Bot server ishlayapti'));
app.use(express.static(path.join(__dirname, 'logoped')));
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'logoped', 'index.html')));

if (!BOT_TOKEN) {
  console.error('BOT_TOKEN environment variable topilmadi. Railway Variables bo‘limiga qo‘shing.');
} else {
  const bot = new Telegraf(BOT_TOKEN);

  bot.start(async (ctx) => {
    await ctx.reply(
      `Assalomu alaykum, ${ctx.from.first_name || 'do‘stim'}! 🦉\n\nNutq-Botga xush kelibsiz. Bolalar uchun logopedik mashqlarni ochish uchun quyidagi tugmani bosing.`,
      Markup.inlineKeyboard([
        Markup.button.webApp('🚀 Saytni ochish', WEBAPP_URL)
      ])
    );
  });

  bot.help((ctx) => ctx.reply('Saytni ochish uchun /start buyrug‘ini yuboring.'));

  bot.launch().then(() => console.log('Telegram bot ishga tushdi'))
    .catch((err) => console.error('Telegram botni ishga tushirib bo‘lmadi:', err));

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

app.listen(PORT, '0.0.0.0', () => console.log(`Web server ${PORT}-portda ishga tushdi`));
