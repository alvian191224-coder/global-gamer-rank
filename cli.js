'use strict';
const path = require('path');
const { loadEnv } = require('./util');
loadEnv(path.join(__dirname, '..', '.env'));
const dbm = require('./db');
const { syncAll, discover, addChannel, defaultProviders, loadSeed } = require('./sync');

(async () => {
  const [cmd, ...args] = process.argv.slice(2);
  const db = dbm.open(process.env.DB_FILE || path.join(__dirname, '..', 'data', 'ggr.sqlite'));
  const providers = defaultProviders();
  if (cmd === 'sync') { console.log(await syncAll(db, { providers })); }
  else if (cmd === 'discover') { console.log(await discover(db, { providers, games: args.length ? args : undefined })); }
  else if (cmd === 'add') {
    const [platform, handle, country] = args;
    loadSeed(db);
    console.log(await addChannel(db, { platform, handle, country }, providers));
  } else console.log('Perintah: sync | discover [game...] | add <youtube|twitch|kick> <handle> [KODE_NEGARA]');
})().catch((e) => { console.error(e.message); process.exit(1); });
