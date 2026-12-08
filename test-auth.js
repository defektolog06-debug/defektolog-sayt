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
console.log('OK: barcha sinovlar o\'tdi');
