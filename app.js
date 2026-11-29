'use strict';
/* GLOBAL GAMER RANK - SPA tanpa dependensi. Semua data berasal dari /api (backend). */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app');

/* ---------- i18n ---------- */
const I18N = {
  en: {
    'nav.home': 'Home', 'nav.rankings': 'Rankings', 'nav.countries': 'Countries', 'nav.discover': 'Discover', 'nav.compare': 'Compare',
    'aria.search': 'Search', 'aria.settings': 'Settings', 'aria.profile': 'Profile',
    'set.title': 'Settings', 'set.theme': 'Appearance', 'set.dark': 'Dark Mode', 'set.light': 'Light Mode', 'set.lang': 'Language',
    'set.langnote': 'Interface language. Editorial analyses are written in Indonesian.', 'set.view': 'List view', 'set.list': 'List', 'set.grid': 'Grid',
    'set.rank': 'Ranking display', 'set.compact': 'Compact', 'set.detailed': 'Detailed',
    'search.ph': 'Search YouTubers, Streamers, or Gaming Channels Worldwide...',
    'tagline': 'Discover. Analyze. Rank. Gaming Creators Worldwide.',
    'hero.sub': 'A transparent database and ranking of gaming YouTubers and streamers — scored on more than subscriber count.',
    'latest': 'Latest Reviews', 'latest.sub': 'Editorial reviews based on public data and our scoring model — not user-submitted ratings.',
    'global': 'Global Channel Ranking', 'global.sub': 'Platforms are ranked separately for fair comparison.',
    'country': 'Country Rankings', 'country.sub': 'Pick a country to see its top gaming creators.', 'selectCountry': 'Select a country…',
    'viewAll': 'View full ranking', 'all': 'All Creators', 'yt': 'YouTube Gaming', 'tw': 'Twitch Streamers', 'ki': 'Kick Streamers', 'fb': 'Facebook Gaming', 'ot': 'Other Gaming Platforms',
    'subs': 'Subscribers', 'followers': 'Followers', 'views': 'Views', 'videos': 'Videos', 'score': 'Global Gamer Score', 'na': 'Data Unavailable',
    'results': 'Results', 'noresults': 'No creators found', 'filters': 'Filters', 'platform': 'Platform', 'category': 'Game category', 'anyCountry': 'All countries', 'anyCat': 'All categories',
    'size': 'Followers', 'anySize': 'Any size', 'sort': 'Sort', 'loadMore': 'Load more', 'compareAdd': 'Compare', 'compareOn': 'Added',
    'notEligible': 'Channel Not Eligible – This platform only supports gaming creators.',
    'discover': 'Discover', 'trending': 'Trending Gaming Creators', 'rising': 'Rising Gaming Creators', 'small': 'Small Creators Discovery', 'unique': 'Most Unique Gaming Channels',
    'streamers': 'Most Popular Gaming Streamers', 'fastest': 'Fastest Growing Gaming Channels', 'recent': 'Recently Added Creators',
    'estimate': 'Estimate', 'insufficient': 'Not enough data', 'pending': 'Awaiting sync', 'calculated': 'Calculated',
  },
  id: {
    'nav.home': 'Beranda', 'nav.rankings': 'Peringkat', 'nav.countries': 'Negara', 'nav.discover': 'Jelajah', 'nav.compare': 'Bandingkan',
    'aria.search': 'Cari', 'aria.settings': 'Pengaturan', 'aria.profile': 'Profil',
    'set.title': 'Pengaturan', 'set.theme': 'Tampilan', 'set.dark': 'Mode Gelap', 'set.light': 'Mode Terang', 'set.lang': 'Bahasa',
    'set.langnote': 'Bahasa antarmuka. Analisis editorial ditulis dalam bahasa Indonesia.', 'set.view': 'Tampilan daftar', 'set.list': 'Daftar', 'set.grid': 'Grid',
    'set.rank': 'Tampilan ranking', 'set.compact': 'Ringkas', 'set.detailed': 'Detail',
    'search.ph': 'Cari YouTuber, Streamer, atau Channel Gaming di Seluruh Dunia...',
    'tagline': 'Discover. Analyze. Rank. Gaming Creators Worldwide.',
    'hero.sub': 'Database dan ranking YouTuber serta streamer gaming yang transparan — dinilai lebih dari sekadar jumlah subscriber.',
    'latest': 'Ulasan Terbaru', 'latest.sub': 'Ulasan editorial berdasarkan data publik dan model skor kami — bukan rating dari pengguna.',
    'global': 'Peringkat Channel Global', 'global.sub': 'Setiap platform diperingkat terpisah agar perbandingan adil.',
    'country': 'Peringkat per Negara', 'country.sub': 'Pilih negara untuk melihat kreator gaming terbaiknya.', 'selectCountry': 'Pilih negara…',
    'viewAll': 'Lihat ranking lengkap', 'all': 'Semua Kreator', 'yt': 'YouTube Gaming', 'tw': 'Streamer Twitch', 'ki': 'Streamer Kick', 'fb': 'Facebook Gaming', 'ot': 'Platform Gaming Lain',
    'subs': 'Subscriber', 'followers': 'Followers', 'views': 'Views', 'videos': 'Video', 'score': 'Global Gamer Score', 'na': 'Data Unavailable',
    'results': 'Hasil', 'noresults': 'Kreator tidak ditemukan', 'filters': 'Filter', 'platform': 'Platform', 'category': 'Kategori game', 'anyCountry': 'Semua negara', 'anyCat': 'Semua kategori',
    'size': 'Followers', 'anySize': 'Semua ukuran', 'sort': 'Urutkan', 'loadMore': 'Muat lagi', 'compareAdd': 'Bandingkan', 'compareOn': 'Ditambahkan',
    'notEligible': 'Channel Not Eligible – This platform only supports gaming creators.',
    'discover': 'Jelajah', 'trending': 'Kreator Gaming Trending', 'rising': 'Kreator Gaming Naik Daun', 'small': 'Temukan Kreator Kecil', 'unique': 'Channel Gaming Paling Unik',
    'streamers': 'Streamer Gaming Terpopuler', 'fastest': 'Channel Gaming Tumbuh Tercepat', 'recent': 'Kreator Baru Ditambahkan',
    'estimate': 'Estimasi', 'insufficient': 'Data belum cukup', 'pending': 'Menunggu sinkronisasi', 'calculated': 'Terhitung',
  },
};

/* ---------- settings ---------- */
const DEF = { theme: 'dark', lang: 'en', view: 'list', density: 'compact' };
let S = { ...DEF };
try { S = { ...DEF, ...JSON.parse(localStorage.getItem('ggr.settings') || '{}') }; } catch { /* ignore */ }
const saveS = () => { try { localStorage.setItem('ggr.settings', JSON.stringify(S)); } catch { /* ignore */ } };
const t = (k) => (I18N[S.lang] && I18N[S.lang][k]) || I18N.en[k] || k;
function applySettings() {
  document.documentElement.dataset.theme = S.theme;
  document.documentElement.lang = S.lang;
  $('meta[name=theme-color]').content = S.theme === 'dark' ? '#070b1a' : '#f3f5fc';
  $$('[data-i]').forEach((e) => { e.textContent = t(e.dataset.i); });
  $$('[data-ia]').forEach((e) => e.setAttribute('aria-label', t(e.dataset.ia)));
  $$('[data-ip]').forEach((e) => e.setAttribute('placeholder', t(e.dataset.ip)));
  $$('.seg').forEach((g) => $$('button', g).forEach((b) => b.classList.toggle('on', S[g.dataset.set] === b.dataset.v)));
}

/* ---------- helpers ---------- */
const PLAT = { youtube: ['YouTube', 'yt'], twitch: ['Twitch', 'tw'], kick: ['Kick', 'ki'], facebook: ['Facebook Gaming', 'fb'], other: ['Other', 'ot'] };
const platLabel = (p) => (PLAT[p] || ['Other'])[0];
const audLabel = (p) => (p === 'youtube' ? t('subs') : t('followers'));
const flag = (c) => (c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map((x) => 127397 + x.charCodeAt(0))) : '🌐');
const nf = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });
const nfFull = new Intl.NumberFormat('en');
const num = (n) => (n == null ? `<span class="na-v">${t('na')}</span>` : `<span title="${nfFull.format(n)}">${nf.format(n)}</span>`);
const fdate = (d) => (d ? new Date(d).toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' }) : null);
const GAMEPAD = '<svg viewBox="0 0 24 24"><path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>';
const avatar = (c, cls = '') => c.avatar
  ? `<img class="avatar ${cls}" src="${esc(c.avatar)}" alt="${esc(c.name)} profile picture" loading="lazy" referrerpolicy="no-referrer" data-av>`
  : `<div class="avatar ph ${cls}" role="img" aria-label="Profile image not yet available" title="Profile image not yet available">${GAMEPAD}</div>`;
document.addEventListener('error', (e) => { // gambar gagal dimuat -> placeholder netral
  const el = e.target;
  if (el.tagName === 'IMG' && el.dataset.av !== undefined) {
    const d = document.createElement('div');
    d.className = el.className.replace('avatar', 'avatar ph'); d.innerHTML = GAMEPAD; d.title = 'Profile image not yet available';
    el.replaceWith(d);
  }
}, true);

async function api(path) {
  const r = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.status = r.status; throw e; }
  return r.json();
}
const qstr = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null && v !== 'all')).toString();
const sk = (n, cls = 'sk-card') => `<div class="grid">${Array.from({ length: n }, () => `<div class="sk ${cls}"></div>`).join('')}</div>`;
const skRows = (n) => Array.from({ length: n }, () => '<div class="sk sk-row"></div>').join('');

let COUNTRIES = null, CATS = null, STATUS = null;
const loadMeta = async () => {
  if (!COUNTRIES) [COUNTRIES, CATS] = await Promise.all([api('/api/countries'), api('/api/categories')]);
  return { COUNTRIES, CATS };
};
const cname = (code) => (COUNTRIES && (COUNTRIES.find((c) => c.code === code) || {}).name) || code || null;

/* compare tray */
let CMP = [];
try { CMP = JSON.parse(localStorage.getItem('ggr.cmp') || '[]'); } catch { CMP = []; }
const saveCmp = () => { try { localStorage.setItem('ggr.cmp', JSON.stringify(CMP)); } catch { /* ignore */ } const b = $('#cmpCount'); b.hidden = !CMP.length; b.textContent = CMP.length; };
function toggleCmp(slug) {
  const i = CMP.indexOf(slug);
  if (i >= 0) CMP.splice(i, 1); else if (CMP.length < 4) CMP.push(slug); else alert('Max 4 creators can be compared.');
  saveCmp();
}

/* ---------- reusable components ---------- */
function scoreBadge(c) {
  if (c.score == null) return `<div class="score na" title="${esc(c.pending ? t('pending') : t('insufficient'))}">N/A</div>`;
  return `<div class="score" style="--p:${c.score}" title="${esc(t(c.scoreStatus))} · coverage ${Math.round((c.coverage || 0) * 100)}%"><span>${Math.round(c.score)}</span></div>`;
}
const statusTag = (c) => c.pending ? `<span class="tag warn">${t('pending')}</span>`
  : c.scoreStatus === 'estimate' ? `<span class="tag warn">${t('estimate')}</span>`
  : c.scoreStatus === 'insufficient' ? `<span class="tag warn">${t('insufficient')}</span>` : '';
const platTag = (p) => `<span class="tag plat ${PLAT[p] ? PLAT[p][1] : ''}">${esc(platLabel(p))}</span>`;
const catTags = (c, n = 3) => c.categories.slice(0, n).map((x) => `<span class="tag">${esc(x.label)}</span>`).join('');
const countryTxt = (c) => (c.country ? `${flag(c.country)} ${esc(c.countryName || c.country)}` : `🌐 <span class="na-v">Country unknown</span>`);

function rankFor(c, ctx = {}) {
  if (ctx.country) return c.rank.country;
  if (ctx.category) return c.rank.categories[ctx.category];
  if (ctx.platform && ctx.platform !== 'all') return c.rank.platform;
  return c.rank.global;
}
function rankBadge(c, ctx) {
  const r = rankFor(c, ctx);
  if (r == null) return `<div class="rk" title="Not ranked yet">—</div>`;
  let d = '';
  if (!ctx.country && !ctx.category && (!ctx.platform || ctx.platform === 'all') && c.rank.prev) {
    const diff = c.rank.prev - c.rank.global;
    if (diff) d = `<span class="delta ${diff > 0 ? 'up' : 'dn'}">${diff > 0 ? '▲' : '▼'}${Math.abs(diff)}</span>`;
  }
  return `<div><div class="rk ${r <= 3 ? 'r' + r : ''}">#${r}</div>${d}</div>`;
}
const BAR_KEYS = ['popularity', 'engagement', 'consistency', 'identity', 'community', 'creativity', 'growth'];
const bars = (c) => `<div class="bars" title="Popularity · Engagement · Consistency · Identity · Community · Creativity · Growth">${BAR_KEYS.map((k) => {
  const v = c.components && c.components[k];
  return v == null ? '<i class="n"></i>' : `<i style="--h:${Math.max(4, v)}%"></i>`;
}).join('')}</div>`;

function item(c, ctx = {}, showRank = true) {
  const inCmp = CMP.includes(c.slug);
  const detailed = S.density === 'detailed';
  return `<div class="card hov item" data-slug="${esc(c.slug)}">
    ${showRank ? rankBadge(c, ctx) : '<span></span>'}
    ${avatar(c)}
    <div class="ct"><a class="nm" href="#/channel/${esc(c.slug)}">${esc(c.name)}</a>
      <div class="meta"><span>${countryTxt(c)}</span>${platTag(c.platform)}${statusTag(c)}</div>
      <div class="tags" style="margin-top:6px">${catTags(c)}</div></div>
    <div class="nums">
      <div class="stat"><b>${num(c.audience)}</b><small>${audLabel(c.platform)}</small></div>
      <div class="stat"><b>${num(c.views)}</b><small>${t('views')}</small></div>
      ${detailed ? bars(c) : ''}
    </div>
    <div class="row" style="gap:8px">${scoreBadge(c)}<button class="cmp-btn chk ${inCmp ? 'on' : ''}" data-cmp="${esc(c.slug)}" aria-pressed="${inCmp}">${inCmp ? '✓ ' + t('compareOn') : '+ ' + t('compareAdd')}</button></div>
  </div>`;
}
const listWrap = (items, ctx, showRank = true) => `<div class="${S.view === 'grid' ? 'grid' : 'list'}">${items.map((c) => item(c, ctx, showRank)).join('')}</div>`;

function reviewCard(c) {
  return `<a class="card" href="#/channel/${esc(c.slug)}">
    <div class="row">${avatar(c)}<div class="ct"><div class="nm">${esc(c.name)}</div>
      <div class="meta"><span>${countryTxt(c)}</span>${platTag(c.platform)}</div></div>${scoreBadge(c)}</div>
    <div class="tags">${catTags(c, 3)}${statusTag(c)}${c.level === 'basic' ? '<span class="tag">Basic editorial profile</span>' : ''}</div>
    <p class="rv-sum">${esc(c.diff || c.about || '')}</p>
    <div class="rv-foot"><span>Editorial review · GGR Score${c.score == null ? ': pending data' : ''}</span><span>${esc(fdate(c.reviewed) || '')}</span></div></a>`;
}

const empty = (msg, sub = '') => `<div class="empty"><p><b>${esc(msg)}</b></p><p>${sub}</p></div>`;

/* ---------- search (typeahead) ---------- */
function bindSearch(input, box) {
  let timer, seq = 0;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { box.innerHTML = ''; return; }
    timer = setTimeout(async () => {
      const my = ++seq;
      try {
        const r = await api('/api/search?' + qstr({ q, noelig: 1 }));
        if (my !== seq) return;
        box.innerHTML = r.items.slice(0, 6).map((c) => `<a href="#/channel/${esc(c.slug)}">${avatar(c, 's')}<div class="ct"><div class="nm">${esc(c.name)}</div><div class="meta"><span>${countryTxt(c)}</span>${platTag(c.platform)}</div></div></a>`).join('')
          + `<a href="#/search?q=${encodeURIComponent(q)}"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><div class="ct">See all results for “${esc(q)}”</div></a>`;
      } catch { box.innerHTML = ''; }
    }, 220);
  });
  input.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (q) { closePop(); location.hash = '#/search?q=' + encodeURIComponent(q); }
  });
}
const pop = $('#searchPop');
function openPop() { pop.hidden = false; $('#overlay').hidden = false; setTimeout(() => $('#popInput').focus(), 30); }
function closePop() { pop.hidden = true; if ($('#settings').hidden) $('#overlay').hidden = true; $('#popSugg').innerHTML = ''; }
bindSearch($('#popInput'), $('#popSugg'));
$('#btnSearch').onclick = openPop; $('#tabSearch').onclick = openPop;
$('#btnProfile').onclick = () => alert('Accounts are optional and not required to explore the database.');
$('#overlay').onclick = () => { closePop(); closeSettings(); };
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closePop(); closeSettings(); }
  if (e.key === '/' && !/input|select|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openPop(); }
});

/* settings drawer */
const drawer = $('#settings');
function closeSettings() { drawer.hidden = true; if (pop.hidden) $('#overlay').hidden = true; }
$('#btnSettings').onclick = () => { drawer.hidden = false; $('#overlay').hidden = false; $('#setClose').focus(); };
$('#setClose').onclick = closeSettings;
drawer.addEventListener('click', (e) => {
  const b = e.target.closest('.seg button'); if (!b) return;
  S[b.parentElement.dataset.set] = b.dataset.v; saveS(); applySettings();
  if (['view', 'density', 'lang'].includes(b.parentElement.dataset.set)) route();
});

/* global click delegation */
app.addEventListener('click', (e) => {
  const cm = e.target.closest('[data-cmp]');
  if (cm) { e.preventDefault(); toggleCmp(cm.dataset.cmp); const on = CMP.includes(cm.dataset.cmp); $$(`[data-cmp="${cm.dataset.cmp}"]`).forEach((b) => { b.classList.toggle('on', on); b.textContent = on ? '✓ ' + t('compareOn') : '+ ' + t('compareAdd'); }); return; }
  const card = e.target.closest('.item[data-slug]');
  if (card && !e.target.closest('a,button')) location.hash = '#/channel/' + card.dataset.slug;
});

/* ---------- status / footer ---------- */
async function loadStatus() {
  STATUS = await api('/api/status');
  const s = STATUS;
  $('#footer').innerHTML = `<p><b>GLOBAL GAMER RANK</b> — ${t('tagline')}</p>
    <p>Database coverage: <b>${s.channels}</b> channels (${s.verified} verified via official APIs) · ${s.countriesCovered} countries · last sync: <b>${s.lastSync ? esc(fdate(s.lastSync)) : 'never'}</b>.
    ${esc(s.note)} Scores are GGR estimates from public data — not official measurements by any platform.</p>`;
  return s;
}
const apisConfigured = (s) => Object.entries(s.providers).filter(([, v]) => v).map(([k]) => platLabel(k));

/* ---------- pages ---------- */
const PLAT_TABS = [['all', 'all'], ['youtube', 'yt'], ['twitch', 'tw'], ['kick', 'ki'], ['facebook', 'fb'], ['other', 'ot']];
const SIZE = { '': ['anySize', '', ''], s: ['<100K', '', 100000], m: ['100K–1M', 100000, 1000000], l: ['1M–10M', 1000000, 10000000], x: ['>10M', 10000000, ''] };
const chipsQ = ['YouTuber Roblox Indonesia', 'Small Minecraft Streamers', 'Top eFootball YouTubers', 'Valorant Twitch streamers United States', 'Horror games'];

async function pageHome() {
  app.innerHTML = `<div class="page"><section class="hero"><h1>GLOBAL <span>GAMER</span> RANK</h1><p>${esc(t('tagline'))}<br><span class="sm">${esc(t('hero.sub'))}</span></p>
    <div class="hero-search"><form class="search big" id="heroForm" role="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input id="heroInput" type="search" autocomplete="off" placeholder="${esc(t('search.ph'))}" aria-label="${esc(t('search.ph'))}"></form><div class="sugg" id="heroSugg"></div></div>
    <div class="chips">${chipsQ.map((q) => `<a class="chip" href="#/search?q=${encodeURIComponent(q)}">${esc(q)}</a>`).join('')}</div>
    <div id="strip"></div></section>
    <section class="sec"><div class="sec-h"><div><h2>${t('latest')}</h2><p class="muted sm">${t('latest.sub')}</p></div></div><div id="rev">${sk(4)}</div></section>
    <section class="sec"><div class="sec-h"><div><h2>${t('global')}</h2><p class="muted sm">${t('global.sub')}</p></div><a class="link" href="#/rankings">${t('viewAll')} →</a></div>
      <div class="tabs" id="gTabs">${PLAT_TABS.map(([p, k], i) => `<button class="tab ${i ? '' : 'on'}" data-p="${p}">${t(k)}</button>`).join('')}</div><div id="gList" style="margin-top:14px">${skRows(5)}</div></section>
    <section class="sec"><div class="sec-h"><div><h2>${t('country')}</h2><p class="muted sm">${t('country.sub')}</p></div><a class="link" href="#/countries">${t('nav.countries')} →</a></div>
      <div class="filters"><select id="hCountry" aria-label="${esc(t('selectCountry'))}"></select></div><div id="cList"></div></section>
    <section class="sec"><div class="sec-h"><div><h2>${t('discover')}</h2></div><a class="link" href="#/discover">${t('viewAll')} →</a></div><div id="extra">${sk(3)}</div></section></div>`;
  bindSearch($('#heroInput'), $('#heroSugg'));
  const [status, home] = await Promise.all([loadStatus(), api('/api/home'), loadMeta()]);
  const s = status;
  $('#strip').innerHTML = `<div class="strip"><span><b>${s.channels}</b> channels in database</span><span><b>${s.verified}</b> verified via official APIs</span><span><b>${s.countriesCovered}</b> countries covered</span><span>Last sync: <b>${s.lastSync ? esc(fdate(s.lastSync)) : 'not yet'}</b></span></div>
    ${s.verified === 0 ? `<div class="banner"><b>Awaiting first data sync.</b> The creator directory is loaded, but subscriber counts, views, profile pictures and scores come only from official platform APIs and have not been synced yet — so they show “${t('na')}”. ${apisConfigured(s).length ? 'APIs configured: ' + apisConfigured(s).join(', ') + '. Sync runs automatically or via <code>npm run sync</code>.' : 'Add API keys to <code>.env</code> and run <code>npm run sync</code> (see README).'}</div>` : ''}`;
  $('#rev').innerHTML = home.reviews.length ? `<div class="grid rev">${home.reviews.slice(0, 6).map(reviewCard).join('')}</div>` : empty('No reviews yet');
  // global ranking tabs
  const loadG = async (p) => {
    $('#gList').innerHTML = skRows(5);
    const r = await api('/api/channels?' + qstr({ platform: p, sort: 'score', limit: 10 }));
    $('#gList').innerHTML = r.items.length ? listWrap(r.items, { platform: p }) : empty(`No ${p === 'all' ? '' : platLabel(p) + ' '}creators in the database yet`, 'Coverage depends on the data sources configured for this platform.');
  };
  $('#gTabs').onclick = (e) => { const b = e.target.closest('.tab'); if (!b) return; $$('#gTabs .tab').forEach((x) => x.classList.toggle('on', x === b)); loadG(b.dataset.p); };
  loadG('all');
  // country
  const sel = $('#hCountry');
  const cov = COUNTRIES.filter((c) => c.count).sort((a, b) => b.count - a.count);
  sel.innerHTML = `<option value="">${esc(t('selectCountry'))}</option><optgroup label="With ranked creators">${cov.map((c) => `<option value="${c.code}">${flag(c.code)} ${esc(c.name)} (${c.count})</option>`).join('')}</optgroup><optgroup label="All countries">${COUNTRIES.map((c) => `<option value="${c.code}">${flag(c.code)} ${esc(c.name)}</option>`).join('')}</optgroup>`;
  const loadC = async (code) => {
    if (!code) { $('#cList').innerHTML = ''; return; }
    const r = await api('/api/channels?' + qstr({ country: code, sort: 'score', limit: 10 }));
    $('#cList').innerHTML = (r.items.length ? listWrap(r.items, { country: code }) : empty(`No gaming creators from ${cname(code)} in the database yet`, 'Coverage grows as new creators are added or discovered.')) + `<p style="margin-top:12px"><a class="link" href="#/country/${code}">Open ${esc(cname(code))} ranking →</a></p>`;
  };
  sel.onchange = () => loadC(sel.value);
  const first = cov[0]; if (first) { sel.value = first.code; loadC(first.code); }
  // extras
  const ex = [['trending', home.trending], ['rising', home.rising], ['small', home.small], ['unique', home.unique], ['streamers', home.streamers], ['fastest', home.fastest], ['recent', home.recent]];
  $('#extra').innerHTML = `<div class="tabs" id="xTabs">${ex.map(([k], i) => `<button class="tab ${i === 2 ? 'on' : ''}" data-k="${k}">${t(k)}</button>`).join('')}</div><div id="xList" style="margin-top:14px"></div>`;
  const showX = (k) => { const d = Object.fromEntries(ex)[k]; $('#xList').innerHTML = d && d.length ? listWrap(d.slice(0, 6), {}, false) : growthNeeded(k); };
  $('#xTabs').onclick = (e) => { const b = e.target.closest('.tab'); if (!b) return; $$('#xTabs .tab').forEach((x) => x.classList.toggle('on', x === b)); showX(b.dataset.k); };
  showX('small');
}
const growthNeeded = (k) => ['trending', 'rising', 'fastest'].includes(k)
  ? empty('Not enough history yet', 'Growth-based lists need at least two syncs ≥ 7 days apart — we never estimate growth without data.')
  : k === 'unique' ? empty('No editorial ratings available yet') : empty('Nothing to show yet', 'This list fills in after the first data sync.');

async function pageRankings(p) {
  await loadMeta();
  const f = { platform: p.get('platform') || 'all', country: p.get('country') || '', category: p.get('category') || '', size: p.get('size') || '', sort: p.get('sort') || 'score' };
  app.innerHTML = `<div class="page"><div class="sec-h"><div><h1 style="font-size:30px">${t('global')}</h1><p class="muted sm">${t('global.sub')}</p></div></div>
    <div class="tabs" id="rTabs">${PLAT_TABS.map(([pl, k]) => `<button class="tab ${f.platform === pl ? 'on' : ''}" data-p="${pl}">${t(k)}</button>`).join('')}</div>
    <div class="filters">
      <select id="fCat" aria-label="${t('category')}"><option value="">${t('anyCat')}</option>${CATS.map((c) => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${esc(c.label)}${c.count ? ` (${c.count})` : ''}</option>`).join('')}</select>
      <select id="fCountry" aria-label="Country"><option value="">${t('anyCountry')}</option>${COUNTRIES.map((c) => `<option value="${c.code}" ${f.country === c.code ? 'selected' : ''}>${flag(c.code)} ${esc(c.name)}${c.count ? ` (${c.count})` : ''}</option>`).join('')}</select>
      <select id="fSize" aria-label="${t('size')}">${Object.entries(SIZE).map(([k, v]) => `<option value="${k}" ${f.size === k ? 'selected' : ''}>${k ? v[0] : t(v[0])}</option>`).join('')}</select>
      <select id="fSort" aria-label="${t('sort')}">${[['score', 'Global Gamer Score'], ['audience', 'Followers / Subscribers'], ['growth', 'Growth'], ['creativity', 'Creativity'], ['new', 'Recently added'], ['name', 'Name']].map(([k, l]) => `<option value="${k}" ${f.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    </div><div id="rCount" class="muted sm"></div><div id="rList">${skRows(8)}</div><div style="text-align:center;margin:18px"><button class="btn ghost" id="more" hidden>${t('loadMore')}</button></div></div>`;
  const go = (o) => { const n = { ...f, ...o }; location.hash = '#/rankings?' + qstr(n); };
  $('#rTabs').onclick = (e) => { const b = e.target.closest('.tab'); if (b) go({ platform: b.dataset.p }); };
  $('#fCat').onchange = (e) => go({ category: e.target.value });
  $('#fCountry').onchange = (e) => go({ country: e.target.value });
  $('#fSize').onchange = (e) => go({ size: e.target.value });
  $('#fSort').onchange = (e) => go({ sort: e.target.value });
  let offset = 0, all = [];
  const sz = SIZE[f.size] || SIZE[''];
  const load = async () => {
    const r = await api('/api/channels?' + qstr({ platform: f.platform, country: f.country, category: f.category, min: sz[1], max: sz[2], sort: f.sort, limit: 30, offset }));
    all = all.concat(r.items); offset += r.items.length;
    $('#rCount').textContent = `${r.total} creators`;
    $('#rList').innerHTML = all.length ? listWrap(all, { platform: f.platform, country: f.country, category: f.category }) : empty(t('noresults'), 'Try removing a filter. Platforms without a configured data source (e.g. Facebook Gaming) may have no creators yet.');
    $('#more').hidden = offset >= r.total;
  };
  $('#more').onclick = load;
  await load();
}

async function pageCountries() {
  await loadMeta();
  app.innerHTML = `<div class="page"><div class="sec-h"><div><h1 style="font-size:30px">${t('country')}</h1><p class="muted sm">${t('country.sub')} Countries with 0 have no creators in the database yet.</p></div></div>
    <div class="filters"><input class="inp" id="cq" type="search" placeholder="Filter countries…" style="min-width:260px" aria-label="Filter countries"></div><div class="country-grid" id="cg"></div></div>`;
  const draw = (q = '') => {
    const l = COUNTRIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    $('#cg').innerHTML = l.map((c) => `<a class="${c.count ? '' : 'zero'}" href="#/country/${c.code}"><span>${flag(c.code)} ${esc(c.name)}</span><span class="n">${c.count || '0'}</span></a>`).join('') || empty('No match');
  };
  draw(); $('#cq').oninput = (e) => draw(e.target.value);
}

async function pageCountry(code) {
  await loadMeta();
  code = code.toUpperCase();
  const name = cname(code);
  app.innerHTML = `<div class="page"><a class="crumb" href="#/countries">← ${t('nav.countries')}</a><div class="sec-h"><div><h1 style="font-size:30px">${flag(code)} ${esc(name)}</h1><p class="muted sm">Gaming creator ranking for ${esc(name)}.</p></div></div>
    <div class="tabs" id="cTabs">${PLAT_TABS.slice(0, 3).map(([pl, k], i) => `<button class="tab ${i ? '' : 'on'}" data-p="${pl}">${t(k)}</button>`).join('')}</div><div id="cl" style="margin-top:14px">${skRows(6)}</div></div>`;
  const load = async (pl) => {
    const r = await api('/api/channels?' + qstr({ country: code, platform: pl, sort: 'score', limit: 100 }));
    $('#cl').innerHTML = r.items.length ? listWrap(r.items, { country: code }) : empty(`No gaming creators from ${name} in the database yet`, 'Coverage grows as creators are added or discovered through the platform APIs. We never fill empty rankings with made-up creators.');
  };
  $('#cTabs').onclick = (e) => { const b = e.target.closest('.tab'); if (!b) return; $$('#cTabs .tab').forEach((x) => x.classList.toggle('on', x === b)); load(b.dataset.p); };
  load('all');
}

async function pageSearch(p) {
  await loadMeta();
  const q = p.get('q') || '';
  const f = { platform: p.get('platform') || 'all', country: p.get('country') || '', category: p.get('category') || '', size: p.get('size') || '' };
  app.innerHTML = `<div class="page"><form class="search big" id="sForm" role="search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="sInput" type="search" value="${esc(q)}" placeholder="${esc(t('search.ph'))}" aria-label="${esc(t('search.ph'))}"></form>
    <div class="filters" style="justify-content:center">
      <select id="sPlat" aria-label="${t('platform')}">${PLAT_TABS.map(([pl, k]) => `<option value="${pl}" ${f.platform === pl ? 'selected' : ''}>${t(k)}</option>`).join('')}</select>
      <select id="sCat" aria-label="${t('category')}"><option value="">${t('anyCat')}</option>${CATS.map((c) => `<option value="${c.id}" ${f.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>
      <select id="sCountry" aria-label="Country"><option value="">${t('anyCountry')}</option>${COUNTRIES.map((c) => `<option value="${c.code}" ${f.country === c.code ? 'selected' : ''}>${flag(c.code)} ${esc(c.name)}</option>`).join('')}</select>
      <select id="sSize" aria-label="${t('size')}">${Object.entries(SIZE).map(([k, v]) => `<option value="${k}" ${f.size === k ? 'selected' : ''}>${k ? v[0] : t(v[0])}</option>`).join('')}</select></div>
    <div id="sRes">${skRows(5)}</div></div>`;
  const nav = (o) => { location.hash = '#/search?' + qstr({ q: $('#sInput').value.trim(), ...f, ...o }); };
  $('#sForm').onsubmit = (e) => { e.preventDefault(); nav({}); };
  ['sPlat:platform', 'sCat:category', 'sCountry:country', 'sSize:size'].forEach((x) => { const [id, k] = x.split(':'); $('#' + id).onchange = (e) => nav({ [k]: e.target.value }); });
  if (!q.trim()) { $('#sRes').innerHTML = empty('Type a creator, country, platform or game', chipsQ.map((c) => `<a class="chip" href="#/search?q=${encodeURIComponent(c)}">${esc(c)}</a>`).join(' ')); return; }
  const sz = SIZE[f.size] || SIZE[''];
  const r = await api('/api/search?' + qstr({ q, platform: f.platform, country: f.country, category: f.category, min: sz[1], max: sz[2] }));
  const I = r.interpreted;
  const chips = [...I.platforms.map((x) => 'Platform: ' + platLabel(x)), ...I.categories.map((x) => 'Game: ' + x.label), ...I.countries.map((x) => 'Country: ' + x.name), ...I.modifiers.map((x) => ({ small: 'Small creators', top: 'Top', growth: 'Fast growing', new: 'Newest' }[x])), ...I.text.map((x) => 'Name/community: ' + x)];
  let html = chips.length ? `<div class="meta" style="margin:6px 0 14px"><span>Understood as:</span>${chips.map((c) => `<span class="tag ok">${esc(c)}</span>`).join('')}</div>` : '';
  if (r.items.length) html += `<p class="muted sm">${r.items.length} results</p>` + listWrap(r.items, { platform: f.platform, country: f.country });
  else if (r.eligibility && r.eligibility.eligible === false) {
    html += `<div class="notice bad" role="alert"><h3>${esc(t('notEligible'))}</h3><p class="muted">${r.eligibility.reason === 'known-non-gaming' ? 'This channel is known to be a non-gaming channel.' : `${esc((r.eligibility.candidate || {}).name || 'This channel')} was checked through the official ${esc(platLabel(r.eligibility.platform))} API and its recent content is not predominantly gaming.`}</p></div>`;
  } else if (r.eligibility && r.eligibility.eligible) {
    const c = r.eligibility.candidate || {};
    html += `<div class="notice"><h3>${esc(c.name || q)} looks like a gaming creator that is not in the database yet</h3><p class="muted">Verified as gaming content via the official ${esc(platLabel(r.eligibility.platform))} API. It can be added by an administrator (<code>npm run add ${esc(r.eligibility.platform)} ${esc(c.handle || '')}</code>).</p></div>`;
  } else html += empty(t('noresults'), `“${esc(q)}” is not in the database. Coverage is limited to creators that have been added and validated as gaming creators; ${STATUS ? '' : ''}we can’t confirm whether this channel is eligible without a configured platform API.`);
  $('#sRes').innerHTML = html;
}

/* ---------- detail ---------- */
const COMP = [['popularity', 'Popularity', 25], ['engagement', 'Audience Engagement', 20], ['consistency', 'Content Consistency', 15], ['identity', 'Gaming Identity', 15], ['community', 'Community Strength', 10], ['creativity', 'Creativity', 10], ['growth', 'Growth', 5]];
const COMP_NOTE = { creativity: 'Editorial rating', growth: 'Needs ≥ 7 days of history', community: 'Comments per view (YouTube)', engagement: 'Interactions per view / VOD views per follower' };
const OPEN = { youtube: 'Open YouTube Channel', twitch: 'Open Twitch Channel', kick: 'Open Kick Channel', facebook: 'Open Facebook Gaming', other: 'Open Other Official Platforms' };
const pct = (x, d = 1) => (x == null ? null : (x * 100).toFixed(d) + '%');

function chart(h) {
  const pts = h.filter((x) => x.score != null);
  if (pts.length < 2) return `<p class="muted sm">Ranking history is recorded at every sync (${h.length} snapshot${h.length === 1 ? '' : 's'} so far). A chart appears once there are at least two days of scored data.</p>`;
  const W = 560, H = 160, min = Math.min(...pts.map((x) => x.score)) - 2, max = Math.max(...pts.map((x) => x.score)) + 2;
  const X = (i) => 30 + (i * (W - 50)) / (pts.length - 1), Y = (v) => H - 20 - ((v - min) * (H - 40)) / (max - min || 1);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Score history"><path d="${pts.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x.score).toFixed(1)}`).join(' ')}"/>${pts.map((x, i) => `<circle cx="${X(i)}" cy="${Y(x.score)}" r="3"><title>${x.day}: ${x.score}${x.rank_global ? ' · global #' + x.rank_global : ''}</title></circle>`).join('')}<text x="2" y="${Y(max) + 8}">${max.toFixed(0)}</text><text x="2" y="${Y(min)}">${min.toFixed(0)}</text><text x="30" y="${H - 4}">${pts[0].day}</text><text x="${W - 90}" y="${H - 4}">${pts[pts.length - 1].day}</text></svg>`;
}

async function pageChannel(slug) {
  app.innerHTML = `<div class="page">${skRows(6)}</div>`;
  await loadMeta();
  let c;
  try { c = await api('/api/channels/' + encodeURIComponent(slug)); } catch { app.innerHTML = `<div class="page">${empty('Channel not found', '<a class="link" href="#/rankings">Back to rankings</a>')}</div>`; return; }
  const m = c.metrics || {}, u = c.uniqueness;
  const verified = c.verification.verified;
  const links = [c, ...c.siblings].filter((x) => x.url);
  const missing = ['facebook', 'other'].filter((p) => !links.some((l) => l.platform === p));
  const signals = [];
  if (m.topGames && m.topGames.length) signals.push(`Most-clipped games on Twitch: ${m.topGames.map(esc).join(', ')}.`);
  if (c.categories.length) signals.push(`Game categories detected/curated: ${c.categories.map((x) => esc(x.label)).join(', ')}.`);
  if (m.gamingShare != null) signals.push(`${Math.round(m.gamingShare * 100)}% of recent activity is gaming content.`);
  if (m.activityPerMonth != null) signals.push(`About ${m.activityPerMonth} ${c.platform === 'youtube' ? 'uploads' : 'streams'} per month over the last 90 days${m.lastActivity ? ` (latest: ${esc(fdate(m.lastActivity))})` : ''}.`);
  if (m.avgViews != null) signals.push(`Average views on recent ${c.platform === 'youtube' ? 'videos' : 'VODs'}: ${nfFull.format(m.avgViews)}.`);
  if (m.interactionRate != null) signals.push(`Likes + comments equal ${pct(m.interactionRate, 2)} of views on recent videos.`);
  const stat = (label, v) => `<div class="card"><small class="muted">${label}</small><b>${v}</b></div>`;
  const growth = c.growthPct != null ? `${c.growthPct >= 0 ? '+' : ''}${(c.growthPct * 100).toFixed(1)}% / 30d` : `<span class="na-v">${t('na')}</span>`;
  const ctxRanks = [['Global Ranking', c.rank.global], ['Country Ranking' + (c.country ? ' · ' + (c.countryName || c.country) : ''), c.rank.country], [`${platLabel(c.platform)} Ranking`, c.rank.platform]];
  const catRanks = Object.entries(c.rank.categories || {}).map(([id, r]) => [(c.categories.find((x) => x.id === id) || {}).label || id, r]);
  app.innerHTML = `<div class="page"><a class="crumb" href="javascript:history.back()">← Back</a>
  <section class="card"><div class="dh">${avatar(c, 'l')}<div class="ct"><h1>${esc(c.name)}</h1>
    <div class="meta" style="margin-top:6px">${c.creator && c.creator !== c.name ? `<span>${esc(c.creator)}</span>` : ''}<span>${countryTxt(c)}</span>${platTag(c.platform)}
      ${verified ? `<span class="tag ok" title="Verified via ${esc(c.verification.via)} (ID ${esc(c.verification.id)})">✓ Verified via ${esc(c.verification.via)}</span>` : '<span class="tag warn" title="Identity not yet confirmed through the platform API">Source not yet verified</span>'}</div>
    <div class="tags">${c.categories.map((x) => `<span class="tag">${esc(x.label)}</span>`).join('')}</div></div>
    <div class="row" style="gap:12px">${scoreBadge(c)}<div class="stat"><b>${c.score != null ? c.score.toFixed(1) : 'N/A'}</b><small>${esc(t('score'))} · ${esc(t(c.pending ? 'pending' : c.scoreStatus))}</small></div></div></div>
    ${!c.avatar ? '<p class="muted xs" style="margin:10px 0 0">Profile image not yet available — it is fetched from the official platform API during sync. We never substitute AI-generated avatars.</p>' : ''}
    <div class="tags" style="margin-top:14px"><button class="cmp-btn ${CMP.includes(c.slug) ? 'on' : ''}" data-cmp="${esc(c.slug)}">${CMP.includes(c.slug) ? '✓ ' + t('compareOn') : '+ ' + t('compareAdd')}</button></div></section>

  <div class="cols" style="margin-top:16px"><div>
   <section class="card"><h2 style="font-size:18px;margin-bottom:10px">About Channel</h2>
     ${c.description ? `<p style="white-space:pre-line;margin:0 0 10px">${esc(c.description.slice(0, 900))}${c.description.length > 900 ? '…' : ''}</p><p class="muted xs">Official channel description via ${esc(c.verification.via || 'platform API')}.</p>` : ''}
     ${c.about ? `<p style="margin:${c.description ? '10px' : '0'} 0 0">${esc(c.about)}</p>` : ''}
     ${!c.description && !c.about ? `<p class="na-v">${t('na')}</p>` : ''}
     <dl class="kv" style="margin-top:14px"><dt>Official name</dt><dd>${esc(c.name)}</dd><dt>Creator</dt><dd>${c.creator ? esc(c.creator) : `<span class="na-v">${t('na')}</span>`}</dd><dt>Country of origin</dt><dd>${countryTxt(c)}</dd><dt>Platform</dt><dd>${esc(platLabel(c.platform))}</dd><dt>Channel created</dt><dd>${c.createdOn ? esc(fdate(c.createdOn)) : `<span class="na-v">${t('na')}</span>`}</dd><dt>Data source</dt><dd>${verified ? `${esc(c.verification.via)}` : 'Curated seed list — pending verification'}</dd></dl></section>

   <section class="card" style="margin-top:16px"><div class="sec-h" style="margin:0 0 12px"><h2 style="font-size:18px">Channel Uniqueness</h2>${c.level === 'basic' ? '<span class="tag warn">Basic editorial profile</span>' : ''}</div>
     ${u ? `<div class="uq">${[['Games & genres', u.games], ['Play style & concept', u.style], ['Editing / streaming style', u.production], ['Personality & audience communication', u.voice], ['Community traits', u.community], ['What sets it apart', u.difference]].map(([h, v]) => v ? `<div><h4>${h}</h4><p>${esc(v)}</p></div>` : '').join('')}</div>
     <p class="muted xs" style="margin-top:12px">Editorial analysis by GGR (reviewed ${esc(fdate(u.reviewed) || '')}) from publicly visible content. ${c.level === 'basic' ? 'This profile is still brief; Creativity is not scored until it is expanded.' : ''}</p>`
     : '<p class="na-v">No editorial analysis yet for this channel.</p>'}
     ${signals.length ? `<h4 style="margin:18px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--purple)">Data-derived signals</h4><ul style="margin:0;padding-left:18px">${signals.map((s) => `<li>${s}</li>`).join('')}</ul>` : ''}</section>

   <section class="card" style="margin-top:16px"><h2 style="font-size:18px;margin-bottom:12px">Channel Statistics</h2><div class="sg">
     ${stat(audLabel(c.platform), num(c.audience))}${stat(c.platform === 'youtube' ? t('followers') : t('subs'), `<span class="na-v">${t('na')}</span>`)}${stat('Total views', num(c.views))}${stat('Videos', num(c.videos))}
     ${stat('Streams', m.recentStreams != null ? `${m.recentStreams} <small class="muted">recent VODs</small>` : `<span class="na-v">${t('na')}</span>`)}${stat('Follower growth', growth)}
     ${stat('Popularity', c.components && c.components.popularity != null ? c.components.popularity.toFixed(0) + '/100' : `<span class="na-v">${t('na')}</span>`)}
     ${stat('Latest activity', m.lastActivity ? esc(fdate(m.lastActivity)) : `<span class="na-v">${t('na')}</span>`)}${stat('Data updated', c.updatedAt ? esc(fdate(c.updatedAt)) : `<span class="na-v">${t('na')}</span>`)}</div>
     ${c.growthPct == null ? '<p class="muted xs" style="margin:10px 0 0">Growth is computed from our own daily snapshots and needs at least 7 days of history.</p>' : ''}</section>
  </div>

  <div><section class="card"><h2 style="font-size:18px;margin-bottom:12px">Channel Ranking</h2><div class="rkgrid">
     ${ctxRanks.map(([l, r]) => `<div class="card"><small class="muted">${esc(l)}</small><b>${r != null ? '#' + r : '—'}</b></div>`).join('')}
     ${catRanks.slice(0, 3).map(([l, r]) => `<div class="card"><small class="muted">${esc(l)} Ranking</small><b>#${r}</b></div>`).join('')}
     <div class="card"><small class="muted">${esc(t('score'))}</small><b>${c.score != null ? c.score.toFixed(1) : 'N/A'}</b></div></div>
     ${c.rank.global == null ? '<p class="muted xs" style="margin:10px 0 0">Not ranked yet: ranking needs verified API data (Popularity plus at least half of the score weights).</p>' : `<p class="muted xs" style="margin:10px 0 0">Ranked among ${c.rankedTotal} scored channels (platforms are also ranked separately).</p>`}</section>

   <section class="card" style="margin-top:16px"><h2 style="font-size:18px;margin-bottom:4px">Score breakdown</h2>
     <p class="muted xs" style="margin:0 0 10px">${c.score != null ? `${esc(t(c.scoreStatus))} · covers ${Math.round((c.coverage || 0) * 100)}% of weights. Missing components are excluded and the rest re-weighted.` : 'Not enough data to calculate a score.'} This is a GGR estimate, not an official platform measurement.</p>
     ${COMP.map(([k, l, w]) => { const v = c.components && c.components[k]; return `<div class="cmp-row"><span>${l}${COMP_NOTE[k] ? `<br><small class="muted">${COMP_NOTE[k]}</small>` : ''}</span><div class="bar" title="${v == null ? t('na') : v.toFixed(0)}"><i style="width:${v == null ? 0 : v}%"></i></div><b>${v == null ? '—' : v.toFixed(0)}</b><span class="muted sm">${w}%</span></div>`; }).join('')}</section>

   <section class="card" style="margin-top:16px"><h2 style="font-size:18px;margin-bottom:10px">Ranking history</h2>${chart(c.history)}</section>

   <section class="card" style="margin-top:16px"><h2 style="font-size:18px;margin-bottom:10px">Official Channel Links</h2><div class="tags" style="margin:0">
     ${links.map((l) => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${OPEN[l.platform]} ↗</a>`).join('')}</div>
     ${links.some((l) => !l.urlVerified) ? '<p class="muted xs" style="margin:10px 0 0">Links built from the curated handle are confirmed after the first API sync.</p>' : ''}
     ${missing.length ? `<p class="muted xs" style="margin:10px 0 0">No verified official account on file for: ${missing.map((p) => platLabel(p)).join(', ')}.</p>` : ''}
     ${c.siblings.length ? `<p class="sm" style="margin:12px 0 0">Also on: ${c.siblings.map((s) => `<a class="link" href="#/channel/${esc(s.slug)}">${esc(platLabel(s.platform))}</a>`).join(' · ')}</p>` : ''}</section></div></div></div>`;
}

/* ---------- compare ---------- */
async function pageCompare() {
  app.innerHTML = `<div class="page"><div class="sec-h"><div><h1 style="font-size:30px">Compare Creators</h1><p class="muted sm">Compare up to 4 channels. Cross-platform comparison uses platform-normalised scores.</p></div></div>
    <div class="hero-search" style="max-width:520px;margin:0 0 18px"><form class="search" id="cmpForm"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="cmpIn" type="search" autocomplete="off" placeholder="Search a creator to add…" aria-label="Add creator to comparison"></form><div class="sugg" id="cmpSugg" style="max-width:none"></div></div><div id="cmpBody">${skRows(3)}</div></div>`;
  const box = $('#cmpSugg'); let timer;
  $('#cmpForm').onsubmit = (e) => e.preventDefault();
  $('#cmpIn').oninput = (e) => { clearTimeout(timer); const q = e.target.value.trim(); if (q.length < 2) { box.innerHTML = ''; return; }
    timer = setTimeout(async () => { const r = await api('/api/search?' + qstr({ q, noelig: 1 })); box.innerHTML = r.items.slice(0, 6).map((c) => `<a href="#" data-add="${esc(c.slug)}">${avatar(c, 's')}<div class="ct"><div class="nm">${esc(c.name)}</div><div class="meta"><span>${countryTxt(c)}</span>${platTag(c.platform)}</div></div></a>`).join(''); }, 200); };
  box.onclick = (e) => { const a = e.target.closest('[data-add]'); if (!a) return; e.preventDefault(); if (!CMP.includes(a.dataset.add)) toggleCmp(a.dataset.add); route(); };
  if (!CMP.length) { $('#cmpBody').innerHTML = empty('No creators selected', 'Use “+ Compare” on any creator card, or search above.'); return; }
  const list = await api('/api/compare?slugs=' + CMP.join(','));
  const best = (fn, dir = 1) => { const v = list.map(fn).map((x) => (x == null ? null : x)); const ok = v.filter((x) => x != null); const b = ok.length > 1 ? (dir > 0 ? Math.max(...ok) : Math.min(...ok)) : null; return v.map((x) => (x != null && x === b ? 'best' : '')); };
  const row = (label, fn, fmt, dir = 1) => { const b = best(fn, dir); return `<tr><td>${label}</td>${list.map((c, i) => { const v = fn(c); return `<td class="${b[i]}">${v == null ? `<span class="na-v">${t('na')}</span>` : fmt(v)}</td>`; }).join('')}</tr>`; };
  $('#cmpBody').innerHTML = `<div class="scroll-x"><table class="tbl"><thead><tr><th></th>${list.map((c) => `<th><a href="#/channel/${esc(c.slug)}" class="row">${avatar(c, 's')}<span class="nm">${esc(c.name)}</span></a><button class="cmp-btn" data-rm="${esc(c.slug)}" style="margin-top:6px">Remove</button></th>`).join('')}</tr></thead><tbody>
    <tr><td>Platform</td>${list.map((c) => `<td>${platTag(c.platform)}</td>`).join('')}</tr>
    <tr><td>Country</td>${list.map((c) => `<td>${countryTxt(c)}</td>`).join('')}</tr>
    ${row('Subscribers / followers', (c) => c.audience, (v) => nf.format(v))}${row('Total views', (c) => c.views, (v) => nf.format(v))}${row('Videos', (c) => c.videos, (v) => nfFull.format(v))}
    ${row('Global Gamer Score', (c) => c.score, (v) => v.toFixed(1))}${row('Global rank', (c) => c.rank.global, (v) => '#' + v, -1)}${row('Country rank', (c) => c.rank.country, (v) => '#' + v, -1)}${row('Platform rank', (c) => c.rank.platform, (v) => '#' + v, -1)}
    ${COMP.map(([k, l, w]) => row(`${l} (${w}%)`, (c) => c.components && c.components[k], (v) => v.toFixed(0))).join('')}
    ${row('Growth (30d)', (c) => c.growthPct, (v) => (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%')}
    <tr><td>Score status</td>${list.map((c) => `<td>${esc(t(c.pending ? 'pending' : c.scoreStatus))}</td>`).join('')}</tr>
    <tr><td>Data updated</td>${list.map((c) => `<td>${c.updatedAt ? esc(fdate(c.updatedAt)) : `<span class="na-v">${t('na')}</span>`}</td>`).join('')}</tr></tbody></table></div>`;
  $('#cmpBody').onclick = (e) => { const b = e.target.closest('[data-rm]'); if (b) { toggleCmp(b.dataset.rm); route(); } };
}

/* ---------- discover ---------- */
const DISC = {
  trending: { q: { sort: 'growth', scored: 1 }, growth: 1 }, rising: { q: { sort: 'growth', scored: 1, max: 1000000 }, growth: 1 }, small: { q: { small: 1, sort: 'score' } },
  unique: { q: { sort: 'creativity' } }, streamers: { q: { sort: 'audience', platform: 'twitch' } }, fastest: { q: { sort: 'growth', scored: 1 }, growth: 1 }, recent: { q: { sort: 'new' } },
};
async function pageDiscover(p) {
  const k = DISC[p.get('t')] ? p.get('t') : 'small';
  app.innerHTML = `<div class="page"><div class="sec-h"><div><h1 style="font-size:30px">${t('discover')}</h1></div></div>
    <div class="tabs">${Object.keys(DISC).map((x) => `<a class="tab ${x === k ? 'on' : ''}" href="#/discover?t=${x}">${t(x)}</a>`).join('')}</div><div id="dl" style="margin-top:14px">${skRows(6)}</div></div>`;
  const r = await api('/api/channels?' + qstr({ ...DISC[k].q, limit: 40 }));
  let items = r.items;
  if (DISC[k].growth) items = items.filter((c) => c.growthPct != null && (k !== 'rising' || c.growthPct > 0));
  if (k === 'unique') items = items.filter((c) => c.creativity != null);
  $('#dl').innerHTML = items.length ? listWrap(items, {}, false) : growthNeeded(k);
}

/* ---------- router ---------- */
let token = 0;
async function route() {
  const my = ++token;
  const h = location.hash.replace(/^#/, '') || '/';
  const [path, qs] = h.split('?');
  const p = new URLSearchParams(qs || '');
  const seg = path.split('/').filter(Boolean);
  const r = seg[0] || 'home';
  $$('[data-r]').forEach((a) => a.classList.toggle('on', a.dataset.r === (['channel', 'country', 'search'].includes(r) ? (r === 'country' ? 'countries' : '') : r)));
  app.innerHTML = `<div class="page">${sk(6)}</div>`;
  try {
    if (r === 'home') await pageHome();
    else if (r === 'rankings') await pageRankings(p);
    else if (r === 'countries') await pageCountries();
    else if (r === 'country') await pageCountry(seg[1] || '');
    else if (r === 'channel') await pageChannel(decodeURIComponent(seg[1] || ''));
    else if (r === 'search') await pageSearch(p);
    else if (r === 'compare') await pageCompare();
    else if (r === 'discover') await pageDiscover(p);
    else await pageHome();
    if (r !== 'home') loadStatus().catch(() => {});
  } catch (e) {
    if (my !== token) return;
    app.innerHTML = `<div class="page">${empty('Could not load data', `The backend returned an error (${esc(e.message)}). <a class="link" href="javascript:location.reload()">Retry</a>`)}</div>`;
  }
  if (my === token) { window.scrollTo({ top: 0 }); }
}
window.addEventListener('hashchange', () => { closePop(); route(); });
applySettings(); saveCmp(); route();
})();
