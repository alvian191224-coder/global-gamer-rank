'use strict';
const fs = require('fs');
const path = require('path');

function loadEnv(file) {
  try {
    const txt = fs.readFileSync(file, 'utf8');
    for (const line of txt.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (!m || line.trim().startsWith('#')) continue;
      if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch { /* .env opsional */ }
}

const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const scale = (x, lo, hi) => clamp((x - lo) / (hi - lo));
const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const today = () => new Date().toISOString().slice(0, 10);

async function httpJson(url, opts = {}, retries = 2) {
  for (let i = 0; ; i++) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), opts.timeout || 15000);
    try {
      const res = await fetch(url, { ...opts, signal: ctl.signal });
      clearTimeout(t);
      const text = await res.text();
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch { /* bukan JSON */ }
      if (res.status >= 500 && i < retries) { await sleep(500 * (i + 1)); continue; }
      return { status: res.status, ok: res.ok, json, text };
    } catch (e) {
      clearTimeout(t);
      if (i < retries) { await sleep(500 * (i + 1)); continue; }
      throw e;
    }
  }
}

// Kategori game + pola deteksi (dipakai untuk menurunkan kategori dari judul video / nama game NYATA).
const CATEGORIES = [
  { id: 'minecraft', label: 'Minecraft', re: /minecraft|hermitcraft|\bsmp\b/i },
  { id: 'roblox', label: 'Roblox', re: /roblox|brookhaven|blox fruits/i },
  { id: 'gta', label: 'GTA V / GTA Online', re: /\bgta\b|grand theft auto|gta ?v|gta ?rp|fivem/i },
  { id: 'mobile-legends', label: 'Mobile Legends', re: /mobile legends|\bmlbb\b|\bml\b:/i },
  { id: 'pubg', label: 'PUBG', re: /pubg|bgmi|battlegrounds/i },
  { id: 'free-fire', label: 'Free Fire', re: /free ?fire|\bff\b max/i },
  { id: 'fortnite', label: 'Fortnite', re: /fortnite/i },
  { id: 'valorant', label: 'Valorant', re: /valorant/i },
  { id: 'counter-strike', label: 'Counter-Strike', re: /counter-?strike|\bcs ?2\b|\bcs:?go\b/i },
  { id: 'football', label: 'EA Sports FC / eFootball', re: /\bfc ?2?\d\b|ea sports fc|efootball|\bpes\b|\bfifa\b|ultimate team/i },
  { id: 'horror', label: 'Horror Games', re: /horror|five nights|fnaf|resident evil|outlast|phasmophobia|poppy playtime|silent hill|dead by daylight|amnesia|iron lung/i },
  { id: 'simulation', label: 'Simulation Games', re: /simulator|simulation|farming sim|cities: skylines|the sims|euro truck|stardew|satisfactory|factorio/i },
  { id: 'racing', label: 'Racing Games', re: /racing|forza|gran turismo|need for speed|mario kart|assetto|f1 ?\d\d/i },
  { id: 'call-of-duty', label: 'Call of Duty', re: /call of duty|warzone|\bcod\b/i },
  { id: 'league-of-legends', label: 'League of Legends', re: /league of legends|\blol\b|teamfight tactics/i },
  { id: 'dota', label: 'Dota 2', re: /dota ?2?/i },
  { id: 'apex', label: 'Apex Legends', re: /apex legends/i },
  { id: 'wow', label: 'World of Warcraft', re: /world of warcraft|\bwow\b/i },
  { id: 'rpg', label: 'RPG / Adventure', re: /elden ring|skyrim|baldur|zelda|witcher|cyberpunk|dark souls|final fantasy|genshin|pokemon|pokémon|persona/i },
  { id: 'esports', label: 'Esports / Competitive', re: /esports|tournament|major\b|worlds\b|\bvct\b|blast|iem\b/i },
  { id: 'variety', label: 'Variety Gaming', re: /\$^/ },
];
const CAT_LABEL = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

function detectCategories(texts, minCount = 2) {
  const counts = {};
  for (const t of texts) for (const c of CATEGORIES) if (c.re.test(t || '')) counts[c.id] = (counts[c.id] || 0) + 1;
  const min = Math.max(minCount, Math.ceil(texts.length * 0.1));
  return Object.entries(counts).filter(([, n]) => n >= min).sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

module.exports = { loadEnv, clamp, scale, slugify, norm, sleep, today, httpJson, CATEGORIES, CAT_LABEL, detectCategories };
