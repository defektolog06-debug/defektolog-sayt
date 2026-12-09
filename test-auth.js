// node test-auth.js  — imzo tekshiruvini sinaydi (tashqi paket kerak emas)
const crypto = require('crypto');
const assert = require('assert');
const { verifyInitData } = require('./lib/telegramAuth');
const { createLimiter } = require('./lib/rateLimit');
const TOKEN = '123456:TEST-TOKEN';
function sign(fields, token = TOKEN) {
  const dcs = Object.entries(fields).sort(([a],[b])=>a<b?-1:1).map(([k,v])=>`${k}=${v}`).join('\n');
  const secret = crypto.createHmac('sha256','WebAppData').update(token).digest();
  const hash = crypto.createHmac('sha256', secret).update(dcs).digest('hex');
  return new URLSearchParams({ ...fields, hash }).toString();
}
const nowSec = Math.floor(Date.now()/1000);
const user = JSON.stringify({ id: 42, first_name: 'Ali', username: 'ali' });
const good = sign({ auth_date: nowSec, query_id: 'AAA', user });
assert.deepStrictEqual(verifyInitData(good, TOKEN), { id: 42, first_name: 'Ali', username: 'ali' });
assert.strictEqual(verifyInitData(good, 'boshqa:token'), null, 'noto\'g\'ri token');
assert.strictEqual(verifyInitData(good.replace('Ali','Vali'), TOKEN), null, 'o\'zgartirilgan ma\'lumot');
assert.strictEqual(verifyInitData(sign({ auth_date: nowSec - 90000, user }), TOKEN), null, 'eskirgan');
assert.strictEqual(verifyInitData('', TOKEN), null);
assert.strictEqual(verifyInitData('hash=abc&user={}', TOKEN), null);
const lim = createLimiter({ windowMs: 1000, max: 3 });
assert.ok(lim('a') && lim('a') && lim('a')); assert.ok(!lim('a')); assert.ok(lim('b'));

/* ---- Mashq natijalari (lib/activity.js) ---- */
const ACT = require('./lib/activity');
assert.strictEqual(ACT.DAILY_GOAL, 50);
assert.strictEqual(ACT.validateActivity({ key:'letter', correct:7, total:8, stars:9, secs:80, detail:'<b>x</b>' }).detail, 'b x /b');
for (const bad of [null, {}, { key:'goal', correct:1, total:1, stars:0, secs:0 }, { key:'letter', correct:9, total:8, stars:1, secs:1 },
  { key:'letter', correct:1, total:8, stars:999, secs:1 }, { key:'letter', correct:1.5, total:8, stars:1, secs:1 }, { key:'__proto__', correct:1, total:1, stars:0, secs:0 },
  { key:'letter', correct:'1', total:8, stars:1, secs:1 }]) assert.strictEqual(ACT.validateActivity(bad), null, JSON.stringify(bad));
assert.strictEqual(ACT.validateProfile({ name:'Ali', surname:'Valiyev', age:2 }), null, 'yosh juda kichik');
assert.strictEqual(ACT.validateProfile({ name:'Ali', surname:'', age:5 }), null, 'familiya bo\'sh');
assert.strictEqual(ACT.validateProfile({ name:'Ali<script>', surname:"O'rinov", age:5 }).name, 'Aliscript');
const msg = ACT.formatActivity({ child:{ first_name:'Ali', last_name:'Valiyev', age:5 }, tg:{ id:1, username:'ali' }, act:{ key:'letter', correct:7, total:8, stars:9, secs:80, detail:'' }, todayStars:34, forAdmin:true });
assert.ok(msg.includes('Ali Valiyev (5 yosh)') && msg.includes('7/8') && msg.includes('34/50') && msg.includes('@ali'));

/* ---- v2.3: yangi mashqlar va yulduz cheklovi ---- */
assert.ok(ACT.KEYS.riddle && ACT.KEYS.anagram, 'yangi mashq kalitlari');
assert.strictEqual(ACT.validateActivity({ key:'riddle', correct:3, total:5, stars:40, secs:30 }).stars, ACT.maxStarsFor(5), 'soxta ko\'p yulduz cheklanadi');
assert.strictEqual(ACT.validateActivity({ key:'anagram', correct:3, total:5, stars:12, secs:30 }).stars, 12, 'haqiqiy natija o\'zgarmaydi');
assert.ok(ACT.maxStarsFor(10) >= 10 * 2 + 3 + 2 + 5 + 10 - 10, 'cheklov haqiqiy maksimumdan past emas');

/* ---- Ovoz tahlili (logoped/analysis.js) ---- */
const A = require('./logoped/analysis');
const mk = (bumps, len = 60, noise = 0.004) => { const e = Array(len).fill(noise); for (const [c, h, w] of bumps) for (let i = 0; i < len; i++) e[i] += h * Math.exp(-((i - c) ** 2) / (2 * w * w)); return e; };
assert.deepStrictEqual(['olma','non','mashina','avtobus',"o'rdak"].map(A.syllableCount), [2, 1, 3, 3, 2]);
assert.strictEqual(A.analyzeEnvelope(mk([[15, .2, 2], [28, .22, 2]])).syllables, 2);
assert.strictEqual(A.analyzeEnvelope(mk([[20, .2, 6]])).syllables, 1);
assert.strictEqual(A.analyzeEnvelope(mk([])).voiced, false, 'jimlik');
assert.strictEqual(A.scoreVoice({ analysis: A.analyzeEnvelope(mk([])), expectedSyl: 2, recognizer: 'unavailable' }).score, 0);
assert.ok(A.scoreVoice({ analysis: A.analyzeEnvelope(mk([[15, .2, 2], [28, .22, 2]])), expectedSyl: 2, recognizer: 'unavailable' }).score >= 80, 'to\'g\'ri ritm');
assert.ok(A.scoreVoice({ analysis: A.analyzeEnvelope(mk([[20, .2, 6]])), expectedSyl: 3, recognizer: 'unavailable' }).score < 80, 'ritm mos emas');
assert.ok(A.scoreVoice({ analysis: A.analyzeEnvelope(mk([[20, .01, 6]])), expectedSyl: 1, recognizer: 'unavailable' }).score === 0, 'juda past ovoz = eshitilmadi');
assert.ok(A.similarity('olma', 'olma') === 1 && A.similarity('olma', 'alma') === 0.75 && A.similarity('olma', 'stol') < 0.3);
assert.strictEqual(A.bestMatch(['bu olma edi'], 'olma').sim, 1);
const wrong = A.scoreVoice({ analysis: A.analyzeEnvelope(mk([[15, .2, 2], [28, .22, 2]])), expectedSyl: 2, heard: A.bestMatch(['stol'], 'olma'), recognizer: 'ok' });
assert.ok(wrong.verdict === 'different' && wrong.score < 60, 'noto\'g\'ri so\'z past baho olishi kerak');
console.log('OK: barcha sinovlar o\'tdi');
