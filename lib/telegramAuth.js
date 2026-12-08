const crypto = require('crypto');

/**
 * Telegram Mini App initData imzosini tekshiradi.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 * Muvaffaqiyatli bo'lsa { id, first_name, username } qaytaradi, aks holda null.
 */
function verifyInitData(raw, botToken, maxAgeSec = 24 * 60 * 60, now = Date.now()) {
  if (typeof raw !== 'string' || raw.length < 20 || raw.length > 4096) return null;
  let params;
  try { params = new URLSearchParams(raw); } catch { return null; }
  const hash = params.get('hash');
  if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calc = crypto.createHmac('sha256', secret).update(dataCheckString).digest();
  const given = Buffer.from(hash, 'hex');
  if (given.length !== calc.length || !crypto.timingSafeEqual(given, calc)) return null;

  const authDate = Number(params.get('auth_date'));
  if (!Number.isFinite(authDate) || now / 1000 - authDate > maxAgeSec || authDate - now / 1000 > 300) return null;

  try {
    const user = JSON.parse(params.get('user') || '');
    if (!user || !Number.isSafeInteger(user.id)) return null;
    return { id: user.id, first_name: user.first_name || '', username: user.username || '' };
  } catch { return null; }
}

module.exports = { verifyInitData };
