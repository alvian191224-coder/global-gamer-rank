'use strict';
// HANYA UNTUK PREVIEW/UJI UI: server dengan provider tiruan (data sintetis). Bukan bagian dari aplikasi produksi.
const dbm = require('../server/db'); const { loadSeed, syncAll } = require('../server/sync'); const { createApp } = require('../server/index'); const { make } = require('./mock-providers');
(async () => {
  const db = dbm.open(':memory:'); loadSeed(db);
  const providers = { youtube: make('youtube'), twitch: make('twitch'), kick: make('kick') };
  await syncAll(db, { providers, log: () => {}, delay: 0 });
  createApp({ db, providers, log: () => {} }).listen(3101, () => console.log('mock on 3101'));
})();
