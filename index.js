'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { loadEnv, norm } = require('./util');
loadEnv(path.join(__dirname, '..', '.env'));
const dbm = require('./db');
const Q = require('./queries');
const { loadSeed, syncAll, addChannel, discover, defaultProviders } = require('./sync');
const { recompute } = require('./rank');
const { eligibility } = require('./scoring');

const PUBLIC = path.join(__dirname, '..', 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };

function createApp({ db, providers = defaultProviders(), log = console.log } = {}) {
  const hits = new Map();
  const limited = (ip, bucket, max) => {
    const k = bucket + ip, now = Date.now();
    const arr = (hits.get(k) || []).filter((t) => now - t < 60000);
    arr.push(now); hits.set(k, arr);
    return arr.length > max;
  };
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some((t) => now - t < 60000)) hits.delete(k); }, 60000).unref();

  const eligCache = new Map();
  async function checkEligibility(q) {
    const key = norm(q);
    const c = eligCache.get(key);
    if (c && Date.now() - c.t < 86400000) return c.v;
    let v = { eligible: null, reason: 'unverified' };
    const tries = [];
    if (providers.youtube.configured()) tries.push(['youtube', providers.youtube]);
    if (providers.twitch.configured() && /^[A-Za-z0-9_]{3,25}$/.test(q.trim())) tries.push(['twitch', providers.twitch]);
    for (const [name, p] of tries) {
      try {
        const r = await p.classify(q.trim());
        if (!r) continue;
        const el = eligibility(r.result.metrics || {}, false);
        v = { eligible: el.eligible, reason: el.eligible ? 'gaming' : 'non-gaming', platform: name, candidate: { name: r.result.name, avatar: r.result.avatar_url, audience: r.result.audience, handle: r.result.handleCanonical }, detail: el.reason || null };
        break;
      } catch (e) { log('[eligibility]', e.message); }
    }
    eligCache.set(key, { t: Date.now(), v });
    return v;
  }

  const adminOk = (req) => {
    const t = process.env.ADMIN_TOKEN;
    if (!t) return false;
    const h = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const a = Buffer.from(h), b = Buffer.from(t);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  };
  const configured = () => ({ youtube: providers.youtube.configured(), twitch: providers.twitch.configured(), kick: providers.kick.configured(), facebook: false, other: false });

  const send = (res, code, obj, extra = {}) => {
    const body = JSON.stringify(obj);
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra });
    res.end(body);
  };
  const readBody = (req) => new Promise((ok, no) => {
    let s = ''; req.on('data', (d) => { s += d; if (s.length > 20000) { no(new Error('too large')); req.destroy(); } });
    req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { no(e); } });
  });

  async function api(req, res, url) {
    const p = url.pathname, qs = Object.fromEntries(url.searchParams);
    const ip = req.socket.remoteAddress || '';
    if (limited(ip, 'api', 240)) return send(res, 429, { error: 'Terlalu banyak permintaan' });
    if (req.method === 'GET') {
      if (p === '/api/status') return send(res, 200, Q.status(db, configured()));
      if (p === '/api/home') return send(res, 200, Q.home(db));
      if (p === '/api/channels') return send(res, 200, Q.list(db, { ...qs, small: qs.small === '1' }));
      if (p === '/api/countries') return send(res, 200, Q.countries(db));
      if (p === '/api/categories') return send(res, 200, Q.categories(db));
      if (p === '/api/compare') return send(res, 200, Q.compare(db, String(qs.slugs || '').split(',').filter(Boolean)));
      if (p.startsWith('/api/channels/')) {
        const d = Q.detail(db, decodeURIComponent(p.slice(14)));
        return d ? send(res, 200, d) : send(res, 404, { error: 'Channel tidak ditemukan' });
      }
      if (p === '/api/search') {
        const q = String(qs.q || '').slice(0, 120);
        const r = Q.search(db, q, qs);
        if (!r.items.length && q.trim().length >= 2 && !qs.noelig) {
          if (r.eligibility) return send(res, 200, r);
          if (!limited(ip, 'elig', 12)) r.eligibility = await checkEligibility(r.freeText || q);
        }
        return send(res, 200, r);
      }
    }
    if (p.startsWith('/api/admin/')) {
      if (!adminOk(req)) return send(res, 401, { error: 'Unauthorized' });
      if (req.method === 'POST' && p === '/api/admin/channels') {
        try { return send(res, 200, await addChannel(db, await readBody(req), providers)); }
        catch (e) { return send(res, e.code || 400, { error: e.message }); }
      }
      if (req.method === 'POST' && p === '/api/admin/sync') { syncAll(db, { providers, log }).catch((e) => log(e)); return send(res, 202, { started: true }); }
      if (req.method === 'POST' && p === '/api/admin/discover') {
        let b = {}; try { b = await readBody(req); } catch { /* kosong */ }
        discover(db, { providers, log, games: b.games, regions: b.regions, max: b.max }).catch((e) => log(e));
        return send(res, 202, { started: true });
      }
    }
    return send(res, 404, { error: 'Not found' });
  }

  function serveStatic(req, res, url) {
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const file = path.normalize(path.join(PUBLIC, rel));
    if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
    fs.readFile(file, (err, buf) => {
      if (err) { // SPA: selalu kembalikan beranda
        return fs.readFile(path.join(PUBLIC, 'index.html'), (e2, b2) => { res.writeHead(e2 ? 404 : 200, { 'Content-Type': MIME['.html'] }); res.end(b2 || 'Not found'); });
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(buf);
    });
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'");
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname.startsWith('/api/')) return await api(req, res, url);
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
      serveStatic(req, res, url);
    } catch (e) {
      log('[error]', e.message);
      if (!res.headersSent) send(res, 500, { error: 'Server error' });
    }
  });
  return server;
}

function main() {
  const db = dbm.open(process.env.DB_FILE || path.join(__dirname, '..', 'data', 'ggr.sqlite'));
  const added = loadSeed(db);
  if (added) console.log(`[seed] ${added} channel seed dimuat (menunggu sinkronisasi API)`);
  recompute(db);
  const providers = defaultProviders();
  const server = createApp({ db, providers });
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, () => console.log(`GLOBAL GAMER RANK berjalan di http://localhost:${port}`));
  const hours = Number(process.env.SYNC_INTERVAL_HOURS ?? 6);
  const anyKey = Object.values(providers).some((p) => p.configured());
  if (!anyKey) console.log('[info] Belum ada API key di .env -> statistik & foto profil menampilkan "Data Unavailable" sampai sinkronisasi dijalankan.');
  else if (hours > 0) {
    const run = () => syncAll(db, { providers }).catch((e) => console.error('[sync]', e.message));
    const last = dbm.getMeta(db, 'last_sync');
    if (!last || Date.now() - Date.parse(last) > hours * 3600000) setTimeout(run, 2000);
    setInterval(run, hours * 3600000).unref();
  }
}

if (require.main === module) main();
module.exports = { createApp };
