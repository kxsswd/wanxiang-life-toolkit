PRAGMA foreign_keys = OFF;

CREATE TABLE IF NOT EXISTS market_quotes_cache_v2 (
  symbol          TEXT PRIMARY KEY,
  category        TEXT NOT NULL,
  display_name    TEXT NOT NULL,
  price           REAL NOT NULL,
  unit            TEXT NOT NULL,
  retail_ref      REAL,
  change_pct      REAL,
  extra_json      TEXT,
  source          TEXT,
  updated_at      TEXT NOT NULL
);
INSERT OR IGNORE INTO market_quotes_cache_v2 SELECT * FROM market_quotes_cache;
DROP TABLE market_quotes_cache;
ALTER TABLE market_quotes_cache_v2 RENAME TO market_quotes_cache;

CREATE TABLE IF NOT EXISTS chemical_ingredients_v2 (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  aliases           TEXT NOT NULL,
  domain            TEXT NOT NULL,
  unit              TEXT NOT NULL,
  effective_min     REAL,
  optimal_range     TEXT NOT NULL,
  safe_upper_limit  REAL,
  dose_effects_json TEXT NOT NULL,
  overdose_risks    TEXT NOT NULL,
  pack_id           TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);
INSERT OR IGNORE INTO chemical_ingredients_v2 SELECT * FROM chemical_ingredients;
DROP TABLE chemical_ingredients;
ALTER TABLE chemical_ingredients_v2 RENAME TO chemical_ingredients;

CREATE TABLE IF NOT EXISTS survival_guides_v2 (
  id                  TEXT PRIMARY KEY,
  title               TEXT NOT NULL,
  scenario            TEXT NOT NULL,
  symptom_keywords    TEXT NOT NULL,
  golden_window       TEXT,
  redlines_json       TEXT NOT NULL,
  steps_json          TEXT NOT NULL,
  kit_checklist_json  TEXT,
  pack_id             TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);
INSERT OR IGNORE INTO survival_guides_v2 SELECT * FROM survival_guides;
DROP TABLE survival_guides;
ALTER TABLE survival_guides_v2 RENAME TO survival_guides;

PRAGMA foreign_keys = ON;
