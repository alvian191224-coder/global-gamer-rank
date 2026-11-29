'use strict';
const { clamp, scale } = require('./util');

// Bobot resmi GLOBAL GAMER SCORE (total 100%)
const WEIGHTS = {
  popularity: 0.25,
  engagement: 0.20,
  consistency: 0.15,
  identity: 0.15,
  community: 0.10,
  creativity: 0.10,
  growth: 0.05,
};

// Rentang log10(audiens) per platform supaya perbandingan adil (YouTube vs Twitch vs Kick dinormalisasi sendiri-sendiri).
const AUDIENCE_RANGE = { youtube: [3, 8.3], twitch: [3, 7.0], kick: [3, 6.3], facebook: [3, 7.0], other: [3, 7.0] };

/**
 * Hitung 7 komponen (0-100) atau null jika datanya tidak tersedia.
 * Tidak ada angka karangan: komponen tanpa data = null dan bobotnya dikeluarkan dari perhitungan.
 */
function components(ch) {
  const m = ch.metrics || {};
  const [lo, hi] = AUDIENCE_RANGE[ch.platform] || AUDIENCE_RANGE.other;
  const c = {};

  // 1. Popularity: audiens (+ total views jika tersedia)
  if (ch.audience > 0) {
    let p = scale(Math.log10(ch.audience), lo, hi);
    if (ch.platform === 'youtube' && ch.views > 0) p = 0.75 * p + 0.25 * scale(Math.log10(ch.views), 6, 11);
    c.popularity = p * 100;
  } else c.popularity = null;

  // 2. Engagement: interaksi per view (YouTube) / view VOD relatif terhadap followers (Twitch)
  if (ch.platform === 'youtube' && m.interactionRate != null && m.viewsPerSub != null) {
    c.engagement = (0.6 * scale(m.interactionRate, 0.005, 0.06) + 0.4 * scale(m.viewsPerSub, 0.005, 0.15)) * 100;
  } else if (m.viewsPerFollower != null) {
    c.engagement = scale(m.viewsPerFollower, 0.001, 0.05) * 100;
  } else c.engagement = null;

  // 3. Consistency: frekuensi publikasi/stream 90 hari terakhir + kebaruan aktivitas
  if (m.activityPerMonth != null) {
    const rec = m.daysSinceActivity == null ? 0 : 1 - scale(m.daysSinceActivity, 14, 120);
    c.consistency = (0.7 * scale(m.activityPerMonth, 0, 8) + 0.3 * rec) * 100;
  } else c.consistency = null;

  // 4. Gaming identity: porsi konten gaming nyata pada aktivitas terbaru
  c.identity = m.gamingShare != null ? clamp(m.gamingShare + (m.gamingTopic ? 0.1 : 0)) * 100 : null;

  // 5. Community: komentar per view (YouTube). Platform lain: belum ada data publik yang bisa diukur.
  c.community = m.commentRate != null ? scale(m.commentRate, 0.0005, 0.012) * 100 : null;

  // 6. Creativity: penilaian editorial (bukan pengukuran otomatis); null untuk kreator tanpa penilaian
  c.creativity = ch.creativity != null ? ch.creativity : null;

  // 7. Growth: dari snapshot historis internal (butuh >= 7 hari data)
  c.growth = ch.growth_pct != null ? scale(ch.growth_pct, 0, 0.10) * 100 : null;
  return c;
}

/** Skor 0-100 dengan renormalisasi bobot komponen yang tersedia + status kepercayaan. */
function computeScore(ch) {
  const comp = components(ch);
  let wsum = 0, acc = 0;
  for (const [k, w] of Object.entries(WEIGHTS)) {
    if (comp[k] != null) { wsum += w; acc += w * comp[k]; }
  }
  const coverage = wsum;
  let status = 'insufficient', score = null;
  if (comp.popularity != null && coverage >= 0.5) {
    score = Math.round((acc / wsum) * 10) / 10;
    status = coverage >= 0.9 ? 'calculated' : 'estimate';
  }
  return { components: comp, score, status, coverage: Math.round(coverage * 100) / 100 };
}

/** Kelayakan gaming berdasarkan porsi konten gaming nyata. */
function eligibility(metrics, curated) {
  const g = metrics.gamingShare;
  if (g == null) return { eligible: false, reason: 'Tidak ada data aktivitas untuk memvalidasi kategori gaming.' };
  const ok = curated ? (g >= 0.2 || metrics.gamingTopic) : (g >= 0.4 || (metrics.gamingTopic && g >= 0.25));
  return ok ? { eligible: true } : {
    eligible: false,
    reason: `Hanya ${Math.round(g * 100)}% aktivitas terbaru bergenre gaming (ambang ${curated ? 20 : 40}%).`,
  };
}

module.exports = { WEIGHTS, AUDIENCE_RANGE, components, computeScore, eligibility };
