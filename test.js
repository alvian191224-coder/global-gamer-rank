'use strict';
const assert = require('assert');
const dbm = require('../server/db');
const { loadSeed, syncAll, addChannel } = require('../server/sync');
const { recompute } = require('../server/rank');
const { computeScore, WEIGHTS, eligibility } = require('../server/scoring');
const Q = require('../server/queries');
const { createApp } = require('../server/index');
const { make } = require('./mock-providers');
const { SEED } = require('../data/seed');

let n = 0;
const ok = (name, fn) => Promise.resolve().then(fn).then(() => { n++; console.log('  ✓', name); }, (e) => { console.error('  ✗', name, '\n   ', e.message); process.exitCode = 1; });

(async () => {
  console.log('Scoring');
  await ok('bobot total = 100%', () => assert.strictEqual(Math.round(Object.values(WEIGHTS).reduce((a, b) => a + b) * 100), 100));
  await ok('tanpa data => skor null / insufficient (tidak mengarang angka)', () => { const r = computeScore({ platform: 'youtube', metrics: {}, audience: null }); assert.strictEqual(r.score, null); assert.strictEqual(r.status, 'insufficient'); });
  await ok('subscriber bukan satu-satunya penentu', () => {
    const base = { platform: 'youtube', audience: 1e6, views: 1e8, creativity: 50, metrics: { interactionRate: 0.001, viewsPerSub: 0.001, commentRate: 0, activityPerMonth: 0, daysSinceActivity: 300, gamingShare: 0.5 } };
    const big = computeScore({ ...base, audience: 5e7, views: 1e10 });
    const small = computeScore({ ...base, audience: 2e5, views: 1e7, metrics: { interactionRate: 0.06, viewsPerSub: 0.15, commentRate: 0.012, activityPerMonth: 8, daysSinceActivity: 2, gamingShare: 1 }, creativity: 95 });
    assert.ok(small.score > big.score, `kecil ${small.score} harus > besar ${big.score}`);
  });
  await ok('skor di rentang 0-100 dan status estimate bila cakupan < 90%', () => {
    const r = computeScore({ platform: 'twitch', audience: 1e6, metrics: { viewsPerFollower: 0.01, activityPerMonth: 5, daysSinceActivity: 3, gamingShare: 0.9 }, creativity: null });
    assert.ok(r.score >= 0 && r.score <= 100); assert.strictEqual(r.status, 'estimate');
  });
  await ok('eligibility: non-gaming ditolak', () => assert.strictEqual(eligibility({ gamingShare: 0.05 }, true).eligible, false));

  console.log('Sync & ranking (provider tiruan)');
  const db = dbm.open(':memory:');
  const providers = { youtube: make('youtube', { knownNonGaming: ['@Inoxtag'] }), twitch: make('twitch'), kick: make('kick') };
  await ok('seed dimuat tanpa duplikasi dan idempoten', () => { const a = loadSeed(db); const b = loadSeed(db); assert.strictEqual(a, SEED.length); assert.strictEqual(b, 0); });
  await ok('sebelum sync: tidak ada skor/angka, hanya direktori', () => { recompute(db); const s = Q.status(db, {}); assert.strictEqual(s.scored, 0); assert.strictEqual(Q.list(db, {}).items[0].audience, null); });
  await syncAll(db, { providers, log: () => {}, delay: 0 });
  await ok('channel non-gaming ditandai ineligible & tak masuk ranking', () => { assert.ok(!Q.list(db, { limit: 200 }).items.some((c) => c.handle === '@Inoxtag')); });
  const all = Q.list(db, { limit: 200, sort: 'rank', scored: 1 }).items;
  await ok('ranking global berurutan menurut skor', () => { for (let i = 1; i < all.length; i++) assert.ok(all[i - 1].score >= all[i].score); all.forEach((c, i) => assert.strictEqual(c.rank.global, i + 1)); });
  await ok('ranking platform dipisah', () => { const tw = Q.list(db, { platform: 'twitch', sort: 'rank', scored: 1, limit: 100 }).items; tw.forEach((c, i) => assert.strictEqual(c.rank.platform, i + 1)); });
  await ok('ranking negara dihitung', () => { const id = Q.list(db, { country: 'ID', limit: 100, scored: 1, sort: 'score' }).items; id.forEach((c, i) => assert.strictEqual(c.rank.country, i + 1)); assert.ok(id.length > 0); });
  await ok('snapshot histori tersimpan', () => assert.ok(db.prepare('SELECT COUNT(*) n FROM snapshots').get().n > 0));
  await ok('growth tanpa histori = null (Data Unavailable)', () => assert.strictEqual(all[0].growthPct, null));
  await ok('growth dihitung dari snapshot lama', () => {
    const id = db.prepare(`SELECT id, audience FROM channels WHERE status='active' LIMIT 1`).get();
    db.prepare(`INSERT OR REPLACE INTO snapshots(channel_id,day,audience) VALUES(?,date('now','-10 day'),?)`).run(id.id, Math.floor(id.audience / 1.1));
    recompute(db);
    const c = db.prepare('SELECT growth_pct FROM channels WHERE id=?').get(id.id);
    assert.ok(c.growth_pct > 0.2 && c.growth_pct < 0.4, String(c.growth_pct));
  });
  await ok('pencarian cerdas: Roblox Indonesia / small Minecraft / top eFootball', () => {
    const r1 = Q.search(db, 'YouTuber Roblox Indonesia'); assert.deepStrictEqual(r1.interpreted.countries.map((c) => c.code), ['ID']); r1.items.forEach((c) => assert.strictEqual(c.country, 'ID'));
    const r2 = Q.search(db, 'Small Minecraft Streamers'); assert.ok(r2.interpreted.modifiers.includes('small'));
    r2.items.forEach((c) => assert.ok(c.audience < (c.platform === 'youtube' ? 500000 : 100000)));
    assert.deepStrictEqual(Q.search(db, 'Top eFootball YouTubers').interpreted.categories[0].id, 'football');
  });
  await ok('channel non-gaming terkenal => Channel Not Eligible', () => assert.strictEqual(Q.search(db, 'MrBeast').eligibility.eligible, false));
  await ok('tambah channel admin: duplikasi dicegah & validasi gaming', async () => {
    await assert.rejects(() => addChannel(db, { platform: 'twitch', handle: 'ninja' }, providers), /duplikasi/);
    const r = await addChannel(db, { platform: 'twitch', handle: 'smallstreamer1', country: 'ID' }, providers); assert.strictEqual(r.status, 'active');
  });
  await ok('handle tak ditemukan => unresolved, tersembunyi', async () => {
    db.prepare(`INSERT INTO channels(slug,creator_key,platform,handle,name,categories,added_at) VALUES('zz','zz','twitch','zzz-missing','zz','[]','2026-01-01')`).run();
    await syncAll(db, { providers, log: () => {}, delay: 0 });
    assert.strictEqual(db.prepare(`SELECT status FROM channels WHERE slug='zz'`).get().status, 'unresolved');
    assert.ok(!Q.list(db, { limit: 200 }).items.some((c) => c.slug === 'zz'));
  });

  console.log('HTTP API');
  process.env.ADMIN_TOKEN = 'secret-test-token';
  const server = createApp({ db, providers, log: () => {} });
  await new Promise((r) => server.listen(0, r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (p, opts) => { const r = await fetch(base + p, opts); return { s: r.status, j: await r.json().catch(() => null), h: r.headers }; };
  await ok('/ langsung beranda (SPA, tanpa intro/login)', async () => { const r = await fetch(base + '/'); const t = await r.text(); assert.ok(t.includes('id="app"')); assert.ok(!/login|splash|intro/i.test(t.replace(/Profile/g, ''))); });
  await ok('/api/status memuat cakupan & tanggal sync', async () => { const r = await get('/api/status'); assert.ok(r.j.lastSync); assert.ok(r.j.channels > 20); assert.ok(r.j.note); assert.ok(!JSON.stringify(r.j).includes('AIza')); });
  await ok('/api/channels filter platform+kategori', async () => { const r = await get('/api/channels?platform=twitch&category=minecraft&sort=score'); assert.ok(r.j.items.every((c) => c.platform === 'twitch')); });
  await ok('/api/channels/:slug detail lengkap', async () => { const d = (await get('/api/channels/' + all[0].slug)).j; assert.ok(d.components && d.verification.verified && d.history.length); });
  await ok('/api/compare', async () => { const r = await get(`/api/compare?slugs=${all[0].slug},${all[1].slug}`); assert.strictEqual(r.j.length, 2); });
  await ok('/api/search chip eligibility', async () => { const r = await get('/api/search?q=mrbeast'); assert.strictEqual(r.j.eligibility.eligible, false); });
  await ok('SQL injection / path traversal aman', async () => {
    const r = await get(`/api/search?q=${encodeURIComponent("'; DROP TABLE channels;--")}`); assert.strictEqual(r.s, 200);
    assert.ok(db.prepare('SELECT COUNT(*) n FROM channels').get().n > 0);
    const t = await fetch(base + '/..%2f..%2fserver%2findex.js'); const txt = await t.text(); assert.ok(!txt.includes('createApp'));
  });
  await ok('admin tanpa token ditolak, dengan token diterima', async () => {
    assert.strictEqual((await get('/api/admin/sync', { method: 'POST' })).s, 401);
    assert.strictEqual((await get('/api/admin/sync', { method: 'POST', headers: { Authorization: 'Bearer secret-test-token' } })).s, 202);
  });
  await ok('header keamanan (CSP) terpasang', async () => assert.ok((await get('/api/status')).h.get('content-security-policy')));
  server.close();
  console.log(`\n${n} pengujian lulus${process.exitCode ? ' (ADA YANG GAGAL)' : ''}`);
})();
