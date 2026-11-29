'use strict';
// Twitch Helix API (resmi) dengan App Access Token (client credentials).
const { httpJson, detectCategories } = require('../util');

const BASE = 'https://api.twitch.tv/helix';
const JUST_CHATTING = '509658';
let token = null, tokenExp = 0;

const configured = () => !!(process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET);

async function getToken() {
  if (token && Date.now() < tokenExp - 60000) return token;
  const body = new URLSearchParams({
    client_id: process.env.TWITCH_CLIENT_ID, client_secret: process.env.TWITCH_CLIENT_SECRET, grant_type: 'client_credentials',
  });
  const r = await httpJson('https://id.twitch.tv/oauth2/token', { method: 'POST', body });
  if (!r.ok) throw new Error(`Twitch auth gagal: HTTP ${r.status}`);
  token = r.json.access_token; tokenExp = Date.now() + r.json.expires_in * 1000;
  return token;
}

async function api(path, params) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) (Array.isArray(v) ? v : [v]).forEach((x) => qs.append(k, x));
  const doFetch = async () => httpJson(`${BASE}/${path}?${qs}`, { headers: { 'Client-Id': process.env.TWITCH_CLIENT_ID, Authorization: `Bearer ${await getToken()}` } });
  let r = await doFetch();
  if (r.status === 401) { token = null; r = await doFetch(); }
  if (!r.ok) throw new Error(`Twitch API ${path}: ${r.json?.message || 'HTTP ' + r.status}`);
  return r.json;
}

async function analyse(user) {
  const out = { sample: 0 };
  const [fol, vids, clips] = await Promise.all([
    api('channels/followers', { broadcaster_id: user.id, first: 1 }),
    api('videos', { user_id: user.id, first: 20, type: 'archive' }),
    api('clips', { broadcaster_id: user.id, first: 50 }),
  ]);
  out.followers = fol.total ?? null;
  const v = vids.data || [];
  const now = Date.now();
  if (v.length) {
    const days = v.map((x) => (now - Date.parse(x.created_at)) / 86400000);
    const views = v.map((x) => x.view_count || 0);
    out.sample = v.length;
    out.avgViews = Math.round(views.reduce((a, b) => a + b, 0) / v.length);
    out.viewsPerFollower = out.followers ? out.avgViews / out.followers : null;
    out.activityPerMonth = Math.round((days.filter((d) => d <= 90).length / 3) * 10) / 10;
    out.daysSinceActivity = Math.round(Math.min(...days));
    out.lastActivity = new Date(now - Math.min(...days) * 86400000).toISOString().slice(0, 10);
    out.recentStreams = v.length;
  }
  const c = clips.data || [];
  if (c.length) {
    const gameIds = c.map((x) => x.game_id).filter(Boolean);
    const gaming = c.filter((x) => x.game_id && x.game_id !== JUST_CHATTING).length;
    out.gamingShare = gaming / c.length;
    const freq = {};
    gameIds.forEach((g) => { freq[g] = (freq[g] || 0) + 1; });
    const top = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id);
    if (top.length) {
      const g = await api('games', { id: top });
      const names = Object.fromEntries((g.data || []).map((x) => [x.id, x.name]));
      out.topGames = top.map((id) => names[id]).filter(Boolean);
      out.derivedCategories = detectCategories(out.topGames, 1);
    }
  }
  return out;
}

function toResult(user, m) {
  return {
    external_id: user.id,
    name: user.display_name,
    avatar_url: user.profile_image_url || null,
    description: user.description || null,
    url: `https://www.twitch.tv/${user.login}`,
    created_on: user.created_at ? user.created_at.slice(0, 10) : null,
    country: null, // Twitch tidak menyediakan negara
    audience: m.followers ?? null,
    views: null,   // view_count pada user sudah deprecated -> Data Unavailable
    videos: null,
    metrics: m,
    handleCanonical: user.login,
    broadcasterType: user.broadcaster_type || null,
  };
}

module.exports = {
  platform: 'twitch',
  configured,
  async fetchChannel(row) {
    const j = await api('users', row.external_id ? { id: row.external_id } : { login: row.handle });
    const user = j.data?.[0];
    if (!user) return { notFound: true };
    return toResult(user, await analyse(user));
  },
  /** Discovery streamer kecil: ambil halaman dalam dari daftar live stream suatu game (urut penonton menurun). */
  async discover({ gameName, pages = 3, skipPages = 2 }) {
    const g = await api('games', { name: gameName });
    const id = g.data?.[0]?.id;
    if (!id) return [];
    let cursor, out = [];
    for (let i = 0; i < skipPages + pages; i++) {
      const p = { game_id: id, first: 100 };
      if (cursor) p.after = cursor;
      const j = await api('streams', p);
      cursor = j.pagination?.cursor;
      if (i >= skipPages) out = out.concat((j.data || []).map((s) => ({ handle: s.user_login, name: s.user_name, language: s.language })));
      if (!cursor) break;
    }
    return out;
  },
  async classify(login) {
    if (!/^[A-Za-z0-9_]{3,25}$/.test(login)) return null;
    const j = await api('users', { login });
    const user = j.data?.[0];
    return user ? { result: toResult(user, await analyse(user)) } : null;
  },
};
