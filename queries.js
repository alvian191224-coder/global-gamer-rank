'use strict';
const { parseRow, getMeta } = require('./db');
const { norm, CAT_LABEL, CATEGORIES } = require('./util');
const { COUNTRIES, ALIASES, byCode } = require('../data/countries');
const { WEIGHTS } = require('./scoring');

const PLATFORMS = ['youtube', 'twitch', 'kick', 'facebook', 'other'];
const SMALL_MAX = { youtube: 500000, twitch: 100000, kick: 100000, facebook: 100000, other: 100000 };

// Bentuk publik: tanpa field internal (last_error mentah dsb).
function pub(ch, { detail = false } = {}) {
  const ed = ch.editorial || {};
  const cats = [...new Set([...(ch.categories || []), ...(ch.derived_categories || [])])];
  const o = {
    slug: ch.slug, key: ch.creator_key, platform: ch.platform, name: ch.name, creator: ch.creator_name,
    country: ch.country, countryName: byCode[ch.country] || null, categories: cats.map((id) => ({ id, label: CAT_LABEL[id] || id })),
    avatar: ch.avatar_url, handle: ch.handle, url: ch.url || guessUrl(ch), urlVerified: !!ch.url, audience: ch.audience, views: ch.views, videos: ch.videos,
    score: ch.score, scoreStatus: ch.score_status || 'insufficient', coverage: ch.coverage,
    growthPct: ch.growth_pct, growthDays: ch.growth_days,
    rank: { global: ch.rank_global, platform: ch.rank_platform, country: ch.rank_country, prev: ch.rank_prev, categories: ch.cat_ranks || {} },
    hasData: ch.data_updated_at != null, pending: ch.status === 'pending', updatedAt: ch.data_updated_at, community: ch.community,
    about: ed.about || null, diff: ed.d || null, level: ed.level || null, reviewed: ed.reviewed || null,
    components: ch.components, creativity: ch.creativity, addedAt: ch.added_at, source: ch.source,
  };
  if (detail) {
    o.description = ch.description; o.createdOn = ch.created_on; o.components = ch.components; o.metrics = ch.metrics;
    o.uniqueness = ed.about ? { games: ed.g, style: ed.s, production: ed.p, voice: ed.v, community: ed.c, difference: ed.d, level: ed.level, reviewed: ed.reviewed } : null;
    o.verification = ch.external_id ? { verified: true, via: { youtube: 'YouTube Data API', twitch: 'Twitch Helix API', kick: 'Kick Public API' }[ch.platform] || 'API resmi', id: ch.external_id }
      : { verified: false, via: null };
    o.weights = WEIGHTS;
  }
  return o;
}

function guessUrl(ch) {
  const h = String(ch.handle).replace(/^@/, '');
  if (ch.platform === 'youtube') return /^UC[\w-]{20,}$/.test(h) ? `https://www.youtube.com/channel/${h}` : `https://www.youtube.com/@${h}`;
  if (ch.platform === 'twitch') return `https://www.twitch.tv/${h}`;
  if (ch.platform === 'kick') return `https://kick.com/${h}`;
  return null;
}

const ACTIVE = `status IN ('active','pending')`;
const SORTS = {
  score: 'score IS NULL, score DESC, audience DESC, name COLLATE NOCASE',
  rank: 'rank_global IS NULL, rank_global ASC',
  audience: 'audience IS NULL, audience DESC',
  growth: 'growth_pct IS NULL, growth_pct DESC',
  new: 'added_at DESC, id DESC',
  name: 'name COLLATE NOCASE ASC',
  creativity: 'creativity IS NULL, creativity DESC, score DESC',
};

function list(db, f = {}) {
  const where = [ACTIVE], args = [];
  if (f.platform && f.platform !== 'all') { where.push('platform=?'); args.push(f.platform); }
  if (f.country) { where.push('country=?'); args.push(String(f.country).toUpperCase()); }
  if (f.category) { where.push(`(EXISTS(SELECT 1 FROM json_each(categories) WHERE value=?) OR EXISTS(SELECT 1 FROM json_each(derived_categories) WHERE value=?))`); args.push(f.category, f.category); }
  if (f.min != null && f.min !== '') { where.push('audience>=?'); args.push(Number(f.min)); }
  if (f.max != null && f.max !== '') { where.push('audience<=?'); args.push(Number(f.max)); }
  if (f.small) where.push(`audience IS NOT NULL AND ((platform='youtube' AND audience<${SMALL_MAX.youtube}) OR (platform<>'youtube' AND audience<${SMALL_MAX.twitch}))`);
  if (f.otherPlatforms) where.push(`platform NOT IN ('youtube','twitch','kick')`);
  if (f.scored) where.push('score IS NOT NULL');
  if (f.q) { where.push(`(name LIKE ? OR creator_name LIKE ? OR community LIKE ?)`); const l = `%${f.q}%`; args.push(l, l, l); }
  const sort = SORTS[f.sort] || SORTS.score;
  const limit = Math.min(Number(f.limit) || 50, 200), offset = Math.max(Number(f.offset) || 0, 0);
  const total = db.prepare(`SELECT COUNT(*) n FROM channels WHERE ${where.join(' AND ')}`).get(...args).n;
  const rows = db.prepare(`SELECT * FROM channels WHERE ${where.join(' AND ')} ORDER BY ${sort} LIMIT ? OFFSET ?`).all(...args, limit, offset).map(parseRow);
  return { total, items: rows.map((r) => pub(r)) };
}

function detail(db, slug) {
  const ch = parseRow(db.prepare(`SELECT * FROM channels WHERE slug=? AND status IN ('active','pending')`).get(slug));
  if (!ch) return null;
  const sib = db.prepare(`SELECT * FROM channels WHERE creator_key=? AND slug<>? AND status IN ('active','pending')`).all(ch.creator_key, slug).map(parseRow).map((r) => pub(r));
  const hist = db.prepare('SELECT day,audience,score,rank_global,rank_platform,rank_country FROM snapshots WHERE channel_id=? ORDER BY day DESC LIMIT 90').all(ch.id).reverse();
  const totals = db.prepare(`SELECT COUNT(*) n FROM channels WHERE ${ACTIVE} AND score IS NOT NULL`).get().n;
  return { ...pub(ch, { detail: true }), siblings: sib, history: hist, rankedTotal: totals };
}

function compare(db, slugs) {
  return slugs.slice(0, 4).map((s) => detail(db, s)).filter(Boolean);
}

function countries(db) {
  const counts = Object.fromEntries(db.prepare(`SELECT country c, COUNT(*) n FROM channels WHERE ${ACTIVE} AND country IS NOT NULL GROUP BY country`).all().map((r) => [r.c, r.n]));
  return COUNTRIES.map((c) => ({ ...c, count: counts[c.code] || 0 }));
}

function categories(db) {
  const rows = db.prepare(`SELECT categories c, derived_categories d FROM channels WHERE ${ACTIVE}`).all();
  const n = {};
  for (const r of rows) for (const id of new Set([...JSON.parse(r.c), ...JSON.parse(r.d)])) n[id] = (n[id] || 0) + 1;
  return CATEGORIES.map((c) => ({ id: c.id, label: c.label, count: n[c.id] || 0 }));
}

function status(db, providersConfigured) {
  const total = db.prepare(`SELECT COUNT(*) n FROM channels WHERE ${ACTIVE}`).get().n;
  const withData = db.prepare(`SELECT COUNT(*) n FROM channels WHERE ${ACTIVE} AND data_updated_at IS NOT NULL`).get().n;
  const scored = db.prepare(`SELECT COUNT(*) n FROM channels WHERE ${ACTIVE} AND score IS NOT NULL`).get().n;
  const pending = db.prepare(`SELECT COUNT(*) n FROM channels WHERE status='pending'`).get().n;
  const verified = db.prepare(`SELECT COUNT(*) n FROM channels WHERE status='active'`).get().n;
  const unresolved = db.prepare(`SELECT COUNT(*) n FROM channels WHERE status='unresolved'`).get().n;
  const ineligible = db.prepare(`SELECT COUNT(*) n FROM channels WHERE status='ineligible'`).get().n;
  const byPlatform = Object.fromEntries(db.prepare(`SELECT platform p, COUNT(*) n FROM channels WHERE ${ACTIVE} GROUP BY platform`).all().map((r) => [r.p, r.n]));
  const nCountries = db.prepare(`SELECT COUNT(DISTINCT country) n FROM channels WHERE ${ACTIVE} AND country IS NOT NULL`).get().n;
  return {
    channels: total, verified, withData, scored, pending, unresolved, ineligible, byPlatform, countriesCovered: nCountries,
    lastSync: getMeta(db, 'last_sync'), providers: providersConfigured,
    note: 'Cakupan terbatas pada kreator yang sudah ada di database dan tervalidasi sebagai gaming; bukan seluruh kreator dunia.',
  };
}

function home(db) {
  const L = (f) => list(db, { limit: 8, ...f }).items;
  const reviewRows = db.prepare(`SELECT * FROM channels WHERE ${ACTIVE} AND editorial IS NOT NULL ORDER BY json_extract(editorial,'$.reviewed') DESC, score IS NULL, score DESC, id LIMIT 8`).all().map(parseRow);
  return {
    reviews: reviewRows.map((r) => pub(r)),
    top: L({ sort: 'rank', scored: 1, limit: 10 }),
    trending: L({ sort: 'growth', scored: 1 }).filter((c) => c.growthPct != null),
    rising: L({ sort: 'growth', scored: 1 }).filter((c) => c.growthPct != null && c.growthPct > 0),
    small: L({ small: 1, sort: 'score' }),
    unique: L({ sort: 'creativity' }).filter((c) => c.creativity != null),
    streamers: list(db, { sort: 'audience', limit: 8, platform: 'twitch' }).items,
    fastest: L({ sort: 'growth' }).filter((c) => c.growthPct != null),
    recent: L({ sort: 'new' }),
  };
}

// ---------- Pencarian cerdas ----------
const STOP = new Set(['youtuber', 'youtubers', 'streamer', 'streamers', 'gaming', 'gamer', 'gamers', 'channel', 'channels', 'creator', 'creators', 'kreator', 'in', 'from', 'of', 'the', 'and', 'dan', 'di', 'dari', 'game', 'games', 'with', 'for', 'worldwide', 'world', 'global']);
const PLAT_WORDS = { youtube: 'youtube', yt: 'youtube', twitch: 'twitch', kick: 'kick', facebook: 'facebook', fb: 'facebook' };
const CAT_WORDS = {
  minecraft: 'minecraft', mc: 'minecraft', roblox: 'roblox', gta: 'gta', 'mobile legends': 'mobile-legends', mlbb: 'mobile-legends', ml: 'mobile-legends',
  pubg: 'pubg', bgmi: 'pubg', 'free fire': 'free-fire', ff: 'free-fire', fortnite: 'fortnite', valorant: 'valorant', valo: 'valorant',
  'counter strike': 'counter-strike', cs2: 'counter-strike', csgo: 'counter-strike', cs: 'counter-strike', efootball: 'football', fifa: 'football', 'ea sports fc': 'football',
  fc: 'football', pes: 'football', horror: 'horror', horor: 'horror', simulation: 'simulation', simulator: 'simulation', racing: 'racing', variety: 'variety',
  'call of duty': 'call-of-duty', cod: 'call-of-duty', 'league of legends': 'league-of-legends', lol: 'league-of-legends', dota: 'dota', apex: 'apex', wow: 'wow', rpg: 'rpg', esports: 'esports',
};
const NON_GAMING = ['mrbeast', 'mr beast', 't series', 'tseries', 'cocomelon', 'pewdiepie vlog', 'like nastya', 'kids diana show', 'vlad and niki', 'carryminati', 'bts', 'blackpink', 'taylor swift', 'cnn', 'bbc', 'ted', 'vevo', 'sony music', 'ryan trahan', 'veritasium', 'mark rober'];

function parseQuery(q) {
  let s = ' ' + norm(q) + ' ';
  const out = { platforms: [], cats: [], countries: [], mods: [], terms: [] };
  // frasa multi-kata dulu
  for (const [w, id] of Object.entries(CAT_WORDS).filter(([w]) => w.includes(' ')).concat(Object.entries(CAT_WORDS).filter(([w]) => !w.includes(' ')))) {
    const re = new RegExp(`(?<=\\s)${w}(?=\\s)`);
    if (re.test(s)) { if (!out.cats.includes(id)) out.cats.push(id); s = s.replace(re, ' '); }
  }
  for (const c of COUNTRIES) {
    const names = [norm(c.name), c.code.toLowerCase().length === 2 && ['us', 'uk'].includes(c.code.toLowerCase()) ? c.code.toLowerCase() : null, ...(ALIASES[c.code] || [])].filter(Boolean);
    if (c.code === 'GB') names.push('united kingdom');
    for (const n of names) {
      const re = new RegExp(`(?<=\\s)${n}(?=\\s)`);
      if (re.test(s)) { if (!out.countries.includes(c.code)) out.countries.push(c.code); s = s.replace(re, ' '); }
    }
  }
  for (const t of s.split(' ').filter(Boolean)) {
    if (PLAT_WORDS[t]) { if (!out.platforms.includes(PLAT_WORDS[t])) out.platforms.push(PLAT_WORDS[t]); }
    else if (['small', 'tiny', 'kecil', 'underrated', 'hidden'].includes(t)) out.mods.push('small');
    else if (['top', 'best', 'terbaik', 'popular', 'populer'].includes(t)) out.mods.push('top');
    else if (['rising', 'growing', 'trending', 'fastest'].includes(t)) out.mods.push('growth');
    else if (['new', 'recent', 'baru'].includes(t)) out.mods.push('new');
    else if (!STOP.has(t)) out.terms.push(t);
  }
  return out;
}

function search(db, q, extra = {}) {
  const pq = parseQuery(q);
  const where = [ACTIVE], args = [];
  if (pq.platforms.length) { where.push(`platform IN (${pq.platforms.map(() => '?').join(',')})`); args.push(...pq.platforms); }
  if (pq.countries.length) { where.push(`country IN (${pq.countries.map(() => '?').join(',')})`); args.push(...pq.countries); }
  for (const c of pq.cats) {
    where.push(`(EXISTS(SELECT 1 FROM json_each(categories) WHERE value=?) OR EXISTS(SELECT 1 FROM json_each(derived_categories) WHERE value=?))`); args.push(c, c);
  }
  for (const t of pq.terms) {
    const l = `%${t}%`;
    where.push(`(lower(name) LIKE ? OR lower(creator_name) LIKE ? OR lower(community) LIKE ? OR lower(slug) LIKE ? OR lower(handle) LIKE ?)`); args.push(l, l, l, l, l);
  }
  if (extra.platform && extra.platform !== 'all') { where.push('platform=?'); args.push(extra.platform); }
  if (extra.country) { where.push('country=?'); args.push(String(extra.country).toUpperCase()); }
  if (extra.category) { where.push(`(EXISTS(SELECT 1 FROM json_each(categories) WHERE value=?) OR EXISTS(SELECT 1 FROM json_each(derived_categories) WHERE value=?))`); args.push(extra.category, extra.category); }
  if (extra.min) { where.push('audience>=?'); args.push(Number(extra.min)); }
  if (extra.max) { where.push('audience<=?'); args.push(Number(extra.max)); }
  if (pq.mods.includes('small')) where.push(`audience IS NOT NULL AND ((platform='youtube' AND audience<${SMALL_MAX.youtube}) OR (platform<>'youtube' AND audience<${SMALL_MAX.twitch}))`);
  let sort = SORTS.score;
  if (pq.mods.includes('growth')) sort = SORTS.growth; else if (pq.mods.includes('new')) sort = SORTS.new;
  const rows = db.prepare(`SELECT * FROM channels WHERE ${where.join(' AND ')} ORDER BY ${sort} LIMIT 60`).all(...args).map(parseRow);
  const blocked = NON_GAMING.find((n) => ` ${norm(q)} `.includes(` ${n} `));
  return {
    query: q,
    interpreted: {
      platforms: pq.platforms, categories: pq.cats.map((id) => ({ id, label: CAT_LABEL[id] })), countries: pq.countries.map((c) => ({ code: c, name: byCode[c] })),
      modifiers: [...new Set(pq.mods)], text: pq.terms,
    },
    items: rows.map((r) => pub(r)),
    eligibility: !rows.length && blocked ? { eligible: false, reason: 'known-non-gaming' } : null,
    freeText: pq.terms.join(' '),
  };
}

module.exports = { pub, list, detail, compare, countries, categories, status, home, search, parseQuery, NON_GAMING };
