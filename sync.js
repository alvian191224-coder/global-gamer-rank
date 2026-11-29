'use strict';
const { SEED, REVIEWED } = require('../data/seed');
const { slugify, today, sleep, detectCategories } = require('./util');
const { eligibility } = require('./scoring');
const { recompute } = require('./rank');
const { setMeta, getMeta } = require('./db');

const defaultProviders = () => ({
  youtube: require('./providers/youtube'),
  twitch: require('./providers/twitch'),
  kick: require('./providers/kick'),
});

/** Masukkan seed ke database tanpa menimpa data hasil sinkronisasi. Menghindari duplikasi (platform+handle). */
function loadSeed(db) {
  const byKey = {};
  for (const s of SEED) if (!s.same) byKey[s.key] = s;
  const find = db.prepare('SELECT id FROM channels WHERE platform=? AND lower(handle)=lower(?)');
  const ins = db.prepare(`INSERT INTO channels(slug,creator_key,platform,handle,name,creator_name,country,categories,community,editorial,creativity,curated,source,added_at)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,1,'seed',?)`);
  const upd = db.prepare('UPDATE channels SET categories=?, community=?, editorial=?, creativity=?, creator_name=?, country=COALESCE(country,?), curated=1 WHERE id=?');
  let added = 0;
  for (const s of SEED) {
    const base = s.same ? byKey[s.key] : s;
    if (!base) continue;
    const ed = JSON.stringify({ ...base.u, about: base.about, level: base.level || 'full', reviewed: REVIEWED });
    const ex = find.get(s.platform, s.handle);
    if (ex) { upd.run(JSON.stringify(base.cats), base.community, ed, base.creativity, base.creator, base.country, ex.id); continue; }
    let slug = slugify(s.same ? `${s.name}-${s.platform}` : s.name);
    if (db.prepare('SELECT 1 FROM channels WHERE slug=?').get(slug)) slug = `${slug}-${s.platform}`;
    // channel pertama dari satu key memakai slug nama polos; lainnya ditambah platform
    ins.run(slug, s.key, s.platform, s.handle, s.name, base.creator, base.country, JSON.stringify(base.cats), base.community, ed, base.creativity, today());
    added++;
  }
  return added;
}

function applyResult(db, row, r) {
  const m = r.metrics || {};
  const el = eligibility(m, !!row.curated);
  const status = el.eligible ? 'active' : 'ineligible';
  const dup = r.external_id && db.prepare('SELECT id FROM channels WHERE platform=? AND external_id=? AND id<>?').get(row.platform, r.external_id, row.id);
  if (dup) { // duplikasi channel yang sama dengan handle berbeda -> buang yang baru
    db.prepare('DELETE FROM channels WHERE id=?').run(row.id);
    return 'duplicate';
  }
  const derived = [...new Set([...(m.derivedCategories || [])])];
  db.prepare(`UPDATE channels SET external_id=?, name=COALESCE(?,name), avatar_url=?, description=?, url=?, created_on=?,
      country=COALESCE(?,country), audience=?, views=?, videos=?, metrics=?, derived_categories=?, status=?, status_note=?,
      data_updated_at=?, last_error=NULL WHERE id=?`).run(
    r.external_id, r.name || null, r.avatar_url, r.description, r.url, r.created_on, r.country || null,
    r.audience, r.views, r.videos, JSON.stringify(m), JSON.stringify(derived), status, el.reason || null,
    new Date().toISOString(), row.id);
  return status;
}

async function syncChannel(db, row, providers) {
  const p = providers[row.platform];
  if (!p || !p.configured()) return 'skipped';
  try {
    const r = await p.fetchChannel(row);
    if (r.notFound) {
      db.prepare(`UPDATE channels SET status='unresolved', status_note=?, last_error=NULL WHERE id=?`).run('Channel tidak ditemukan di API platform.', row.id);
      return 'unresolved';
    }
    return applyResult(db, row, r);
  } catch (e) {
    db.prepare('UPDATE channels SET last_error=? WHERE id=?').run(String(e.message).slice(0, 300), row.id);
    if (e.quota) throw e;
    return 'error';
  }
}

let running = false;
async function syncAll(db, { providers = defaultProviders(), log = console.log, delay = 120 } = {}) {
  if (running) return { already: true };
  running = true;
  const summary = { updated: 0, skipped: 0, errors: 0, unresolved: 0, ineligible: 0, duplicates: 0 };
  try {
    const added = loadSeed(db);
    if (added) log(`[seed] ${added} channel baru ditambahkan`);
    const rows = db.prepare(`SELECT * FROM channels WHERE status<>'ineligible' OR data_updated_at < datetime('now','-1 day') ORDER BY id`).all();
    for (const row of rows) {
      let res;
      try { res = await syncChannel(db, row, providers); }
      catch (e) { log(`[sync] berhenti: ${e.message}`); break; }
      if (res === 'skipped') summary.skipped++;
      else if (res === 'error') summary.errors++;
      else if (res === 'unresolved') summary.unresolved++;
      else if (res === 'ineligible') summary.ineligible++;
      else if (res === 'duplicate') summary.duplicates++;
      else summary.updated++;
      if (res !== 'skipped') await sleep(delay);
    }
    const r = recompute(db);
    setMeta(db, 'last_sync', new Date().toISOString());
    setMeta(db, 'last_sync_summary', JSON.stringify({ ...summary, ...r }));
    log('[sync] selesai', JSON.stringify({ ...summary, ...r }));
    return { ...summary, ...r };
  } finally { running = false; }
}

/** Tambah channel (admin) dan langsung validasi via API. Mengembalikan status akhir. */
async function addChannel(db, { platform, handle, country, categories = [] }, providers = defaultProviders()) {
  platform = String(platform || '').toLowerCase();
  handle = String(handle || '').trim().replace(/^https?:\/\/(www\.)?(youtube\.com|twitch\.tv|kick\.com)\//i, '').replace(/\/.*$/, '');
  if (!providers[platform]) throw Object.assign(new Error('Platform belum didukung'), { code: 400 });
  if (!/^@?[\w.-]{2,60}$/.test(handle)) throw Object.assign(new Error('Handle tidak valid'), { code: 400 });
  if (db.prepare('SELECT 1 FROM channels WHERE platform=? AND lower(handle)=lower(?)').get(platform, handle))
    throw Object.assign(new Error('Channel sudah ada (duplikasi dicegah)'), { code: 409 });
  if (!providers[platform].configured()) throw Object.assign(new Error(`API ${platform} belum dikonfigurasi`), { code: 503 });
  const slugBase = slugify(handle.replace(/^@/, '')) || 'channel';
  let slug = slugBase; let i = 2;
  while (db.prepare('SELECT 1 FROM channels WHERE slug=?').get(slug)) slug = `${slugBase}-${i++}`;
  db.prepare(`INSERT INTO channels(slug,creator_key,platform,handle,name,country,categories,curated,source,added_at) VALUES(?,?,?,?,?,?,?,0,'admin',?)`)
    .run(slug, slug, platform, handle, handle.replace(/^@/, ''), country || null, JSON.stringify(categories), today());
  const row = db.prepare('SELECT * FROM channels WHERE slug=?').get(slug);
  const st = await syncChannel(db, row, providers);
  recompute(db);
  return { slug, status: st };
}

/** Discovery kreator kecil/menengah melalui API (YouTube search / Twitch streams). */
async function discover(db, { providers = defaultProviders(), log = console.log, games = ['Minecraft', 'Roblox', 'Valorant', 'Mobile Legends'], regions = [], max = 8 } = {}) {
  let found = 0;
  const add = async (platform, handle, country) => {
    try {
      if (db.prepare('SELECT 1 FROM channels WHERE platform=? AND lower(handle)=lower(?)').get(platform, handle)) return;
      const r = await addChannel(db, { platform, handle, country }, providers);
      if (r.status === 'ineligible' || r.status === 'unresolved' || r.status === 'duplicate') {
        db.prepare(`DELETE FROM channels WHERE slug=? AND source='admin' AND status<>'active'`).run(r.slug); // jangan simpan yang tidak layak
      } else {
        db.prepare(`UPDATE channels SET source='discovery' WHERE slug=?`).run(r.slug); found++;
      }
    } catch (e) { log(`[discover] ${platform}/${handle}: ${e.message}`); }
  };
  if (providers.twitch.configured()) {
    for (const g of games) {
      try { for (const s of (await providers.twitch.discover({ gameName: g })).slice(0, max)) await add('twitch', s.handle); } catch (e) { log(`[discover] twitch ${g}: ${e.message}`); }
    }
  }
  if (providers.youtube.configured()) {
    for (const g of games) for (const rc of (regions.length ? regions : [undefined])) {
      try { for (const c of (await providers.youtube.discover({ query: `${g} gameplay`, regionCode: rc, max })).slice(0, max)) await add('youtube', c.handle); } catch (e) { log(`[discover] youtube ${g}: ${e.message}`); if (e.quota) return { found }; }
    }
  }
  recompute(db);
  setMeta(db, 'last_discovery', new Date().toISOString());
  return { found };
}

module.exports = { loadSeed, syncAll, addChannel, discover, defaultProviders, syncChannel };
