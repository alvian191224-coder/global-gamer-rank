'use strict';
// Kick Public API (resmi, OAuth client credentials). Cakupan data publik Kick terbatas:
// jika followers tidak dikembalikan API, audiens ditampilkan sebagai "Data Unavailable".
const { httpJson } = require('../util');

let token = null, tokenExp = 0;
const configured = () => !!(process.env.KICK_CLIENT_ID && process.env.KICK_CLIENT_SECRET);

async function getToken() {
  if (token && Date.now() < tokenExp - 60000) return token;
  const body = new URLSearchParams({ client_id: process.env.KICK_CLIENT_ID, client_secret: process.env.KICK_CLIENT_SECRET, grant_type: 'client_credentials' });
  const r = await httpJson('https://id.kick.com/oauth/token', { method: 'POST', body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
  if (!r.ok) throw new Error(`Kick auth gagal: HTTP ${r.status}`);
  token = r.json.access_token; tokenExp = Date.now() + (r.json.expires_in || 3600) * 1000;
  return token;
}
async function api(path, params) {
  const r = await httpJson(`https://api.kick.com/public/v1/${path}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${await getToken()}` } });
  if (!r.ok) throw new Error(`Kick API ${path}: HTTP ${r.status}`);
  return r.json;
}

async function fetchBySlug(slug) {
  const j = await api('channels', { slug });
  const c = j.data?.[0];
  if (!c) return null;
  let avatar = null, name = slug;
  try {
    const u = await api('users', { id: c.broadcaster_user_id });
    avatar = u.data?.[0]?.profile_picture || null;
    name = u.data?.[0]?.name || slug;
  } catch { /* opsional */ }
  const cat = c.category?.name || null;
  const followers = c.followers_count ?? c.followers ?? null;
  return {
    external_id: String(c.broadcaster_user_id),
    name, avatar_url: avatar, description: c.channel_description || null,
    url: `https://kick.com/${c.slug}`, created_on: null, country: null,
    audience: followers != null ? Number(followers) : null, views: null, videos: null,
    metrics: {
      sample: 0, gamingShare: cat && !/just chatting|irl|slots|gambling/i.test(cat) ? 1 : (cat ? 0 : null),
      topGames: cat ? [cat] : [], live: !!c.stream?.is_live, viewersNow: c.stream?.viewer_count ?? null,
    },
    handleCanonical: c.slug,
  };
}

module.exports = {
  platform: 'kick',
  configured,
  async fetchChannel(row) {
    const r = await fetchBySlug(row.handle);
    return r || { notFound: true };
  },
  async classify(slug) {
    if (!/^[A-Za-z0-9_-]{3,25}$/.test(slug)) return null;
    const r = await fetchBySlug(slug);
    return r ? { result: r } : null;
  },
};
