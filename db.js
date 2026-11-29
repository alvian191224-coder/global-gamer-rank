'use strict';
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS channels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  creator_key TEXT NOT NULL,
  platform TEXT NOT NULL,            -- youtube | twitch | kick | facebook | other
  handle TEXT NOT NULL,              -- @handle / login / slug / UCxxxx
  external_id TEXT,                  -- id resmi dari platform (setelah resolve)
  name TEXT NOT NULL,
  creator_name TEXT,
  country TEXT,                      -- ISO-3166 alpha-2 atau NULL
  categories TEXT NOT NULL DEFAULT '[]',
  derived_categories TEXT NOT NULL DEFAULT '[]',
  community TEXT,
  editorial TEXT,                    -- JSON: analisis keunikan editorial
  creativity REAL,                   -- skor editorial 0-100 (bukan hasil pengukuran otomatis)
  source TEXT NOT NULL DEFAULT 'seed',   -- seed | discovery | admin
  curated INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | active | unresolved | ineligible
  status_note TEXT,
  avatar_url TEXT,
  description TEXT,
  url TEXT,
  created_on TEXT,
  audience INTEGER,                  -- subscribers (YouTube) / followers (lainnya)
  views INTEGER,
  videos INTEGER,
  metrics TEXT NOT NULL DEFAULT '{}',-- JSON: statistik turunan dari data terbaru
  components TEXT,                   -- JSON: 7 komponen skor
  score REAL,
  score_status TEXT,                 -- calculated | estimate | insufficient
  coverage REAL,
  growth_pct REAL,                   -- % pertumbuhan audiens (dinormalisasi 30 hari)
  growth_days INTEGER,
  rank_global INTEGER, rank_platform INTEGER, rank_country INTEGER,
  cat_ranks TEXT NOT NULL DEFAULT '{}',
  rank_prev INTEGER,
  added_at TEXT NOT NULL,
  data_updated_at TEXT,
  last_error TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS ux_channels_platform_handle ON channels(platform, lower(handle));
CREATE UNIQUE INDEX IF NOT EXISTS ux_channels_platform_ext ON channels(platform, external_id) WHERE external_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS ix_channels_status ON channels(status);
CREATE TABLE IF NOT EXISTS snapshots (
  channel_id INTEGER NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
  day TEXT NOT NULL,
  audience INTEGER, views INTEGER, score REAL,
  rank_global INTEGER, rank_platform INTEGER, rank_country INTEGER,
  PRIMARY KEY (channel_id, day)
);
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT);
`;

const JSON_COLS = ['categories', 'derived_categories', 'editorial', 'metrics', 'components', 'cat_ranks'];

function open(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
  db.exec(SCHEMA);
  return db;
}

function parseRow(r) {
  if (!r) return r;
  const o = { ...r };
  for (const c of JSON_COLS) {
    if (typeof o[c] === 'string') { try { o[c] = JSON.parse(o[c]); } catch { o[c] = null; } }
  }
  return o;
}

const getMeta = (db, k) => db.prepare('SELECT value FROM meta WHERE key=?').get(k)?.value ?? null;
const setMeta = (db, k, v) => db.prepare('INSERT INTO meta(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k, String(v));

module.exports = { open, parseRow, getMeta, setMeta, JSON_COLS };
