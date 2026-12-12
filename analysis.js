/* Ovoz tahlili — sof funksiyalar (brauzerda ham, Node'da ham sinaladi).
   Muhim: bu TAXMINIY tahlil (ovoz kuchi, davomiylik, bo'g'in ritmi, imkon bo'lsa so'z tanish).
   U logoped ko'rigi yoki tibbiy tashxis o'rnini bosmaydi. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Analysis = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', "o'", 'o‘', 'o’', 'oʻ']);
  const tokens = (w) => (String(w).toLowerCase().match(/o['‘’ʻ]|g['‘’ʻ]|sh|ch|ng|./g) || []);
  function syllableCount(word) {
    const n = tokens(word).filter((t) => VOWELS.has(t)).length;
    return Math.max(1, n);
  }
  const norm = (s) => String(s || '').toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").replace(/[^a-z' а-яё]/gi, '').replace(/\s+/g, ' ').trim();
  function levenshtein(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function similarity(a, b) {
    a = norm(a); b = norm(b); const L = Math.max(a.length, b.length);
    return L ? 1 - levenshtein(a, b) / L : 0;
  }
  /** Tanib olingan variantlardan kutilgan so'zga eng yaqinini topadi (so'z ichida ham qidiradi). */
  function bestMatch(alts, word) {
    let best = { sim: 0, text: '' };
    for (const t of alts || []) {
      const words = norm(t).split(' ').filter(Boolean);
      for (const cand of [norm(t), ...words]) {
        const s = similarity(cand, word);
        if (s > best.sim) best = { sim: s, text: t };
      }
    }
    return best;
  }

  const pct = (arr, p) => { const s = arr.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))] || 0; };
  /** env: har kadr (frameMs) uchun RMS (0..1). */
  function analyzeEnvelope(env, frameMs = 20) {
    const out = { voiced: false, peak: 0, noise: 0, durationMs: 0, syllables: 0, clipped: false };
    if (!env || env.length < 5) return out;
    const sm = env.map((_, i) => { let s = 0, c = 0; for (let k = -1; k <= 1; k++) if (env[i + k] !== undefined) { s += env[i + k]; c++; } return s / c; });
    const noise = pct(sm, 0.2), peak = Math.max(...sm);
    out.peak = peak; out.noise = noise; out.clipped = Math.max(...env) > 0.95;
    if (peak < 0.02 || peak < noise * 2.5) return out;
    const thr = noise + 0.2 * (peak - noise);
    let a = sm.findIndex((v) => v > thr), b = sm.length - 1; while (b > 0 && sm[b] <= thr) b--;
    if (a < 0 || b <= a) return out;
    out.voiced = true; out.durationMs = (b - a + 1) * frameMs;
    const minPeak = noise + 0.35 * (peak - noise), minDist = Math.round(120 / frameMs);
    const kept = [];
    for (let i = Math.max(a, 1); i <= Math.min(b, sm.length - 2); i++) {
      if (!(sm[i] >= sm[i - 1] && sm[i] > sm[i + 1] && sm[i] >= minPeak)) continue;
      const last = kept[kept.length - 1];
      if (!last) { kept.push(i); continue; }
      const valley = Math.min(...sm.slice(last, i + 1));
      const mergeDist = i - last < minDist;
      const shallow = valley > 0.8 * Math.min(sm[last], sm[i]);
      if (mergeDist || shallow) { if (sm[i] > sm[last]) kept[kept.length - 1] = i; } else kept.push(i);
    }
    out.syllables = Math.max(1, kept.length);
    return out;
  }

  /** Yakuniy baho. heard: {sim,text} | null; recognizer: 'ok' | 'none' | 'unavailable' */
  function scoreVoice({ analysis: an, expectedSyl, heard, recognizer }) {
    const tips = [];
    if (!an || !an.voiced) {
      return { score: 0, stars: 0, verdict: 'silent', emoji: '🤫', acoustic: 0, tips: ['Ovoz eshitilmadi. Telefonni og‘izga yaqinroq tuting va balandroq ayting.'] };
    }
    let loud = an.peak >= 0.08 ? 25 : an.peak >= 0.04 ? 15 : 8;
    if (an.peak < 0.04) tips.push('Ovoz juda past eshitildi — balandroq ayting.');
    if (an.clipped) tips.push('Ovoz juda baland (mikrofon to‘lib ketdi) — biroz uzoqroq tuting.');
    const lo = expectedSyl * 160, hi = expectedSyl * 700;
    let dur = an.durationMs >= lo && an.durationMs <= hi ? 25 : (an.durationMs >= lo * 0.5 && an.durationMs <= hi * 1.5 ? 12 : 5);
    if (an.durationMs < lo) tips.push('So‘z juda qisqa aytildi — bo‘g‘inlarni cho‘zibroq ayting.');
    if (an.durationMs > hi) tips.push('So‘z juda cho‘zildi — ravonroq ayting.');
    const diff = Math.abs(an.syllables - expectedSyl);
    let syl = diff === 0 ? 50 : diff === 1 ? 25 : 5;
    if (diff) tips.push(`Bo‘g‘in ritmi: kutilgan ${expectedSyl} ta, eshitilgani taxminan ${an.syllables} ta. Bo‘g‘inlarni ajratib ayting.`);
    const acoustic = loud + dur + syl;
    let score = acoustic, verdict;
    if (recognizer === 'ok' && heard) {
      score = Math.round(0.6 * heard.sim * 100 + 0.4 * acoustic);
      verdict = heard.sim >= 0.85 ? 'correct' : heard.sim >= 0.6 ? 'close' : 'different';
      if (verdict !== 'correct') tips.unshift(`Eshitilgan: «${heard.text}». Namunani yana tinglab, takrorlang.`);
    } else {
      if (recognizer === 'none') { score = Math.min(score, 70); tips.push('So‘z aniq tanilmadi — sekinroq va aniqroq ayting.'); }
      verdict = score >= 80 ? 'good' : score >= 50 ? 'ok' : 'weak';
    }
    score = Math.max(0, Math.min(100, score));
    const stars = score >= 80 ? 3 : score >= 55 ? 2 : score >= 30 ? 1 : 0;
    const emoji = score >= 80 ? '🌟' : score >= 55 ? '👍' : '🙂';
    return { score, stars, verdict, emoji, acoustic, tips };
  }

  return { tokens, syllableCount, similarity, bestMatch, analyzeEnvelope, scoreVoice, levenshtein };
});
