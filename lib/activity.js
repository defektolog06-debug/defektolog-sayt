'use strict';
/**
 * Mashq natijalari: tekshirish (validatsiya) va botga yuboriladigan matnlar.
 * Mijozdan kelgan hamma narsa ishonchsiz deb hisoblanadi: kalit ro'yxati, son oraliqlari, matn tozalash.
 */
const DAILY_GOAL = 50;

const KEYS = {
  speech: ['🗣', 'Nutq mashqlari'], breath: ['🎈', 'Nafas mashqi'], record: ['🎙', 'Ayt va tekshir'],
  listen: ['👂', 'Eshitib top'], letter: ['🔤', 'Harfni top'], syll: ['🧩', 'Bo‘g‘in terish'],
  missing: ['✍️', 'Harfni to‘ldir'], readword: ['📖', 'So‘zni o‘qi'], spell: ['✅', 'To‘g‘ri yoz'],
  trace: ['🖍', 'Harf yozish'], odd: ['🧐', 'Ortiqchasini top'], opp: ['↔️', 'Qarama-qarshi so‘z'],
  count: ['🔢', 'Sanash'], color: ['🎨', 'Ranglar'], memory: ['🧠', 'Xotira o‘yini'],
  sndpos: ['📍', 'Tovush qayerda?'], clap: ['👏', 'Bo‘g‘inni chapak qil'], pattern: ['🔁', 'Qatorni davom ettir'],
  shape: ['🔷', 'Shakllar'], add: ['➕', 'Qo‘shish'], animal: ['🐾', 'Kim qanday ovoz chiqaradi?'],
  riddle: ['🕵️', 'Topishmoq'], anagram: ['🔀', 'So‘z tuz']
};

function cleanText(s, max = 30) {
  if (typeof s !== 'string') return '';
  return s.normalize('NFC')
    .replace(/[^\p{L}\p{M}\s'‘’ʻʼ`-]/gu, '')
    .replace(/\s+/g, ' ').trim().slice(0, max);
}
function cleanDetail(s, max = 140) {
  if (typeof s !== 'string') return '';
  return s.normalize('NFC').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}
/** Bitta mashqda mumkin bo'lgan eng ko'p yulduz (haqiqiy o'yin bundan oshmaydi; soxta so'rovni cheklaydi). */
const maxStarsFor = (total) => Math.min(40, total * 2 + 25);
const int = (v, lo, hi) => (Number.isFinite(v) && Number.isInteger(v) && v >= lo && v <= hi ? v : null);

/** Mashq natijasi. Yaroqsiz bo'lsa null. */
function validateActivity(b) {
  if (!b || typeof b !== 'object' || !Object.prototype.hasOwnProperty.call(KEYS, b.key)) return null;
  const total = int(b.total, 1, 30), stars = int(b.stars, 0, 40), secs = int(b.secs, 0, 3600);
  if (total === null || stars === null || secs === null) return null;
  const correct = int(b.correct, 0, total);
  if (correct === null) return null;
  return { key: b.key, correct, total, stars: Math.min(stars, maxStarsFor(total)), secs, detail: cleanDetail(b.detail) };
}
/** Bola profili. Yaroqsiz bo'lsa null. */
function validateProfile(b) {
  if (!b || typeof b !== 'object') return null;
  const name = cleanText(b.name), surname = cleanText(b.surname), age = int(b.age, 3, 12);
  const av = typeof b.av === 'string' && [...b.av].length <= 4 ? b.av.replace(/[<>&"'\u0000-\u001f]/g, '') : '🙂';
  if (!name || !surname || age === null) return null;
  return { name, surname, age, av };
}

const fmtSecs = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const bar = (n, goal = DAILY_GOAL) => {
  const f = Math.max(0, Math.min(10, Math.round((n / goal) * 10)));
  return '🟩'.repeat(f) + '⬜'.repeat(10 - f);
};
function childLabel(c) {
  if (!c) return 'Noma’lum bola';
  return `${c.first_name} ${c.last_name} (${c.age} yosh)`;
}
/** Botga yuboriladigan matn (oddiy matn, parse_mode yo'q — shuning uchun HTML/Markdown in'ektsiyasi yo'q). */
function formatActivity({ child, tg, act, todayStars, forAdmin }) {
  const [icon, title] = KEYS[act.key];
  const pct = Math.round((act.correct / act.total) * 100);
  const lines = [
    `${icon} ${title}`,
    `👤 ${childLabel(child)}`,
    `🎯 Natija: ${act.correct}/${act.total} (${pct}%) · ⭐ +${act.stars} · ⏱ ${fmtSecs(act.secs)}`
  ];
  if (act.detail) lines.push(`🔎 ${act.detail}`);
  lines.push(`📅 Bugun: ${todayStars}/${DAILY_GOAL} ⭐  ${bar(todayStars)}`);
  if (forAdmin && tg) lines.push(`🆔 ${tg.id}${tg.username ? ' · @' + tg.username : ''}`);
  return lines.join('\n');
}
function formatGoal({ child, forAdmin, tg }) {
  return `🏆 Kunlik maqsad bajarildi: ${DAILY_GOAL} ⭐!\n👤 ${childLabel(child)}${forAdmin && tg ? `\n🆔 ${tg.id}` : ''}\nBarakalla! Ertaga yana urinib ko‘ring 🎉`;
}

module.exports = { DAILY_GOAL, KEYS, maxStarsFor, cleanText, validateActivity, validateProfile, formatActivity, formatGoal, fmtSecs, bar, childLabel };
