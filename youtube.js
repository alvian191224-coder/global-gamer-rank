'use strict';
// YouTube Data API v3 (resmi). API key hanya dibaca dari environment di server.
const { httpJson, detectCategories } = require('../util');

const BASE = 'https://www.googleapis.com/youtube/v3';
const key = () => process.env.YOUTUBE_API_KEY;
const GAMING_TOPIC_IDS = ['/m/0bzvm2'];

async function api(path, params) {
  const qs = new URLSearchParams({ ...params, key: key() });
  const r = await httpJson(`${BASE}/${path}?${qs}`);
  if (!r.ok) {
    const msg = r.json?.error?.message || `HTTP ${r.status}`;
    const e = new Error(`YouTube API: ${msg}`);
    e.quota = /quota/i.test(msg);
    throw e;
  }
  return r.json;
}

const num = (x) => (x === undefined || x === null || x === '' ? null : Number(x));

async function lookupChannel(handle) {
  const part = 'snippet,statistics,topicDetails,contentDetails';
  const p = { part };
  if (/^UC[\w-]{20,}$/.test(handle)) p.id = handle;
  else p.forHandle = handle.startsWith('@') ? handle : '@' + handle;
  const j = await api('channels', p);
  return j.items?.[0] || null;
}

/** Analisis aktivitas terbaru (hingga 20 upload) -> statistik turunan nyata. */
async function analyseRecent(channel) {
  const uploads = channel.contentDetails?.relatedPlaylists?.uploads;
  const out = { sample: 0 };
  if (!uploads) return out;
  const pl = await api('playlistItems', { part: 'contentDetails', playlistId: uploads, maxResults: 20 });
  const ids = (pl.items || []).map((i) => i.contentDetails.videoId);
  if (!ids.length) return out;
  const vj = await api('videos', { part: 'snippet,statistics', id: ids.join(',') });
  const vids = vj.items || [];
  if (!vids.length) return out;
  const now = Date.now();
  const days = vids.map((v) => (now - Date.parse(v.snippet.publishedAt)) / 86400000);
  const views = vids.map((v) => num(v.statistics.viewCount) || 0);
  const inter = vids.map((v) => (num(v.statistics.likeCount) || 0) + (num(v.statistics.commentCount) || 0));
  const comm = vids.map((v) => num(v.statistics.commentCount) || 0);
  const sumViews = views.reduce((a, b) => a + b, 0);
  const sub = num(channel.statistics?.subscriberCount);
  const hidden = channel.statistics?.hiddenSubscriberCount;
  const within90 = days.filter((d) => d <= 90).length;
  out.sample = vids.length;
  out.avgViews = Math.round(sumViews / vids.length);
  out.interactionRate = sumViews > 0 ? inter.reduce((a, b) => a + b, 0) / sumViews : null;
  out.commentRate = sumViews > 0 ? comm.reduce((a, b) => a + b, 0) / sumViews : null;
  out.viewsPerSub = sub && !hidden ? out.avgViews / sub : null;
  out.activityPerMonth = Math.round((within90 / 3) * 10) / 10;
  out.daysSinceActivity = Math.round(Math.min(...days));
  out.lastActivity = new Date(now - Math.min(...days) * 86400000).toISOString().slice(0, 10);
  out.gamingShare = vids.filter((v) => v.snippet.categoryId === '20').length / vids.length;
  out.derivedCategories = detectCategories(vids.map((v) => v.snippet.title));
  const tc = channel.topicDetails?.topicCategories || [];
  const ti = channel.topicDetails?.topicIds || [];
  out.gamingTopic = tc.some((t) => /Video_game_culture|Gaming/i.test(t)) || ti.some((t) => GAMING_TOPIC_IDS.includes(t));
  return out;
}

function toResult(ch, recent) {
  const s = ch.snippet || {};
  const st = ch.statistics || {};
  const thumbs = s.thumbnails || {};
  return {
    external_id: ch.id,
    name: s.title,
    avatar_url: (thumbs.high || thumbs.medium || thumbs.default || {}).url || null,
    description: s.description || null,
    url: `https://www.youtube.com/channel/${ch.id}`,
    created_on: s.publishedAt ? s.publishedAt.slice(0, 10) : null,
    country: s.country || null,
    audience: st.hiddenSubscriberCount ? null : num(st.subscriberCount),
    views: num(st.viewCount),
    videos: num(st.videoCount),
    metrics: recent,
    handleCanonical: s.customUrl || null,
  };
}

module.exports = {
  platform: 'youtube',
  configured: () => !!key(),
  async fetchChannel(row) {
    const ch = await lookupChannel(row.external_id || row.handle);
    if (!ch) return { notFound: true };
    return toResult(ch, await analyseRecent(ch));
  },
  /** Discovery (mahal: search.list = 100 unit kuota). Mengembalikan channel baru berpotensi kecil/menengah. */
  async discover({ query, regionCode, max = 10 }) {
    const p = { part: 'snippet', type: 'channel', q: query, maxResults: Math.min(max, 25), order: 'relevance' };
    if (regionCode) p.regionCode = regionCode;
    const j = await api('search', p);
    return (j.items || []).map((i) => ({ handle: i.snippet.channelId, name: i.snippet.channelTitle }));
  },
  /** Cek kelayakan arbitrer (untuk pencarian channel yang belum ada di database). */
  async classify(queryOrHandle) {
    let ch = null;
    if (/^@?[\w.-]{3,30}$/.test(queryOrHandle)) { try { ch = await lookupChannel(queryOrHandle); } catch (e) { if (e.quota) throw e; } }
    if (!ch) {
      const found = await this.discover({ query: queryOrHandle, max: 1 });
      if (!found.length) return null;
      ch = await lookupChannel(found[0].handle);
    }
    if (!ch) return null;
    return { result: toResult(ch, await analyseRecent(ch)) };
  },
};
