'use strict';
// HANYA UNTUK PENGUJIAN: provider tiruan dengan data sintetis deterministik. Tidak pernah dipakai oleh server produksi.
const crypto = require('crypto');
const h = (s) => parseInt(crypto.createHash('md5').update(s).digest('hex').slice(0, 8), 16);
function make(platform, { knownNonGaming = [] } = {}) {
  return {
    platform,
    configured: () => true,
    async fetchChannel(row) {
      const x = h(platform + row.handle);
      if (/zzz-missing/.test(row.handle)) return { notFound: true };
      const aud = Math.floor(10 ** (4 + (x % 400) / 100)); // 10K .. 1B-ish; dibatasi
      const nonGaming = knownNonGaming.includes(row.handle);
      return {
        external_id: `${platform}-${row.handle.toLowerCase()}`,
        name: row.name, avatar_url: null, description: `Mock description for ${row.name}`,
        url: platform === 'youtube' ? `https://www.youtube.com/${row.handle}` : `https://www.twitch.tv/${row.handle}`,
        created_on: '2015-05-05', country: null, audience: Math.min(aud, 120e6), views: Math.min(aud, 120e6) * 80, videos: 100 + (x % 900),
        metrics: {
          sample: 20, avgViews: Math.floor(aud * 0.05), interactionRate: 0.01 + (x % 40) / 1000, commentRate: 0.001 + (x % 30) / 10000,
          viewsPerSub: 0.02 + (x % 80) / 1000, viewsPerFollower: 0.005 + (x % 30) / 1000, activityPerMonth: (x % 90) / 10, daysSinceActivity: x % 40,
          lastActivity: '2026-11-20', gamingShare: nonGaming ? 0.05 : 0.9, gamingTopic: !nonGaming, derivedCategories: ['minecraft'], recentStreams: 12,
        },
      };
    },
    async classify(q) {
      const non = knownNonGaming.includes(q);
      return { result: { name: q, audience: 1000, handleCanonical: q, metrics: { gamingShare: non ? 0.02 : 0.9 } } };
    },
    async discover() { return []; },
  };
}
module.exports = { make };
