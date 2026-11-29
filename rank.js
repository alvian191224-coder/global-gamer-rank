'use strict';
const { computeScore } = require('./scoring');
const { parseRow } = require('./db');
const { today } = require('./util');

/** Hitung growth dari snapshot (butuh >= 7 hari antara snapshot tertua dalam 35 hari dan sekarang). */
function growthFor(db, ch) {
  if (!ch.audience) return null;
  const old = db.prepare(`SELECT day, audience FROM snapshots WHERE channel_id=? AND audience>0 AND day <= date('now','-6 day') AND day >= date('now','-35 day') ORDER BY day ASC LIMIT 1`).get(ch.id);
  if (!old) return null;
  const days = Math.max(7, Math.round((Date.now() - Date.parse(old.day)) / 86400000));
  return { pct: ((ch.audience - old.audience) / old.audience) * (30 / days), days };
}

/** Hitung ulang skor + semua ranking untuk channel yang aktif & lolos validasi gaming. */
function recompute(db) {
  const rows = db.prepare(`SELECT * FROM channels WHERE status='active'`).all().map(parseRow);
  const upd = db.prepare('UPDATE channels SET components=?, score=?, score_status=?, coverage=?, growth_pct=?, growth_days=? WHERE id=?');
  for (const ch of rows) {
    const g = growthFor(db, ch);
    ch.growth_pct = g ? g.pct : null;
    const r = computeScore(ch);
    ch.score = r.score; ch.score_status = r.status; ch.coverage = r.coverage; ch.components = r.components;
    upd.run(JSON.stringify(r.components), r.score, r.status, r.coverage, ch.growth_pct, g ? g.days : null, ch.id);
  }
  // reset ranking
  db.exec(`UPDATE channels SET rank_prev=rank_global, rank_global=NULL, rank_platform=NULL, rank_country=NULL, cat_ranks='{}'`);
  const ranked = rows.filter((c) => c.score != null)
    .sort((a, b) => b.score - a.score || (b.audience || 0) - (a.audience || 0) || a.name.localeCompare(b.name));
  const setRank = db.prepare('UPDATE channels SET rank_global=?, rank_platform=?, rank_country=?, cat_ranks=? WHERE id=?');
  const byPlat = {}, byCountry = {}, byCat = {};
  ranked.forEach((ch, i) => {
    const p = (byPlat[ch.platform] = (byPlat[ch.platform] || 0) + 1);
    const c = ch.country ? (byCountry[ch.country] = (byCountry[ch.country] || 0) + 1) : null;
    const cats = {};
    for (const k of new Set([...(ch.categories || []), ...(ch.derived_categories || [])])) cats[k] = byCat[k] = (byCat[k] || 0) + 1;
    setRank.run(i + 1, p, c, JSON.stringify(cats), ch.id);
  });
  // snapshot harian (histori ranking & pertumbuhan)
  const day = today();
  const snap = db.prepare(`INSERT INTO snapshots(channel_id,day,audience,views,score,rank_global,rank_platform,rank_country)
    SELECT id,?,audience,views,score,rank_global,rank_platform,rank_country FROM channels WHERE status='active'
    ON CONFLICT(channel_id,day) DO UPDATE SET audience=excluded.audience, views=excluded.views, score=excluded.score,
      rank_global=excluded.rank_global, rank_platform=excluded.rank_platform, rank_country=excluded.rank_country`);
  snap.run(day);
  return { ranked: ranked.length, active: rows.length };
}

module.exports = { recompute, growthFor };
