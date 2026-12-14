PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS knowledge_packs (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  version      TEXT NOT NULL,
  author       TEXT,
  imported_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS electricity_tariffs (
  id              TEXT PRIMARY KEY,
  region_code     TEXT NOT NULL,
  region_name     TEXT NOT NULL,
  user_type       TEXT NOT NULL CHECK (user_type IN ('residential', 'commercial_industrial')),
  billing_mode    TEXT NOT NULL CHECK (billing_mode IN ('tiered', 'single_part', 'two_part')),
  voltage_level   TEXT,
  season_months   TEXT NOT NULL,
  time_slots_json TEXT NOT NULL,
  tiers_json      TEXT,
  demand_fee      REAL,
  effective_date  TEXT NOT NULL,
  notes           TEXT,
  pack_id         TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS market_quotes_cache (
  symbol          TEXT PRIMARY KEY,
  category        TEXT NOT NULL CHECK (category IN ('gold', 'copper', 'metal', 'oil', 'crypto')),
  display_name    TEXT NOT NULL,
  price           REAL NOT NULL,
  unit            TEXT NOT NULL,
  retail_ref      REAL,
  change_pct      REAL,
  extra_json      TEXT,
  source          TEXT,
  updated_at      TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS price_anchors (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  symbol          TEXT NOT NULL,
  category        TEXT NOT NULL CHECK (category IN ('gold', 'copper', 'oil', 'crypto', 'other')),
  label           TEXT NOT NULL,
  anchor_price    REAL NOT NULL,
  quantity        REAL NOT NULL DEFAULT 1,
  unit            TEXT NOT NULL,
  action_type     TEXT NOT NULL CHECK (action_type IN ('buy', 'sell', 'watch')),
  alert_low       REAL,
  alert_high      REAL,
  recorded_at     TEXT NOT NULL,
  note            TEXT
);
CREATE INDEX IF NOT EXISTS idx_price_anchors_symbol ON price_anchors(symbol);

CREATE TABLE IF NOT EXISTS fabric_fibers (
  id                TEXT PRIMARY KEY,
  standard_name     TEXT NOT NULL,
  category          TEXT NOT NULL CHECK (category IN ('natural', 'regenerated', 'synthetic')),
  trade_aliases     TEXT NOT NULL,
  craft_variants    TEXT,
  scores_json       TEXT NOT NULL,
  blend_rules_json  TEXT NOT NULL,
  care_warnings     TEXT NOT NULL,
  summary           TEXT NOT NULL,
  pack_id           TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS chemical_ingredients (
  id                TEXT PRIMARY KEY,
  name              TEXT NOT NULL,
  aliases           TEXT NOT NULL,
  domain            TEXT NOT NULL CHECK (domain IN ('skincare', 'supplement', 'food_additive', 'household_cleaning', 'pharma_otc')),
  unit              TEXT NOT NULL,
  effective_min     REAL,
  optimal_range     TEXT NOT NULL,
  safe_upper_limit  REAL,
  dose_effects_json TEXT NOT NULL,
  overdose_risks    TEXT NOT NULL,
  pack_id           TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS chemical_incompatibilities (
  id                TEXT PRIMARY KEY,
  ingredient_a_id   TEXT NOT NULL REFERENCES chemical_ingredients(id) ON DELETE CASCADE,
  ingredient_b_id   TEXT NOT NULL REFERENCES chemical_ingredients(id) ON DELETE CASCADE,
  severity          TEXT NOT NULL CHECK (severity IN ('fatal', 'danger', 'caution')),
  reaction_summary  TEXT NOT NULL,
  emergency_action  TEXT NOT NULL,
  pack_id           TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS seasonal_produce (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  category            TEXT NOT NULL CHECK (category IN ('fruit', 'vegetable', 'seafood')),
  solar_terms_json    TEXT NOT NULL,
  peak_months_json    TEXT NOT NULL,
  region_offset_json  TEXT,
  picking_tips        TEXT NOT NULL,
  storage_tips        TEXT NOT NULL,
  cold_storage_warn   TEXT,
  pack_id             TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS regional_specialties (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  category            TEXT NOT NULL CHECK (category IN ('plant', 'animal', 'vegetable', 'specialty_food')),
  province            TEXT NOT NULL,
  city                TEXT NOT NULL,
  core_origin         TEXT NOT NULL,
  surrounding_origins TEXT,
  wholesale_hubs      TEXT,
  is_gi_certified     INTEGER NOT NULL DEFAULT 0,
  flavor_profile      TEXT NOT NULL,
  best_buy_months     TEXT NOT NULL,
  anti_fake_tips      TEXT NOT NULL,
  pack_id             TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_regional_province_city ON regional_specialties(province, city);

CREATE TABLE IF NOT EXISTS survival_guides (
  id                  TEXT PRIMARY KEY,
  title               TEXT NOT NULL,
  scenario            TEXT NOT NULL CHECK (scenario IN ('home_emergency', 'first_aid', 'outdoor', 'driving', 'earthquake', 'wilderness')),
  symptom_keywords    TEXT NOT NULL,
  golden_window       TEXT,
  redlines_json       TEXT NOT NULL,
  steps_json          TEXT NOT NULL,
  kit_checklist_json  TEXT,
  pack_id             TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS tool_manuals (
  id                  TEXT PRIMARY KEY,
  tool_name           TEXT NOT NULL,
  category            TEXT NOT NULL CHECK (category IN ('electrical', 'hardware', 'measurement', 'knot', 'automotive')),
  symptom_keywords    TEXT NOT NULL,
  ppe_checklist_json  TEXT NOT NULL,
  safety_redlines     TEXT NOT NULL,
  steps_json          TEXT NOT NULL,
  spec_table_json     TEXT,
  pack_id             TEXT REFERENCES knowledge_packs(id) ON DELETE SET NULL
);

CREATE VIRTUAL TABLE IF NOT EXISTS global_search_fts USING fts5(
  module,
  record_id,
  title,
  keywords,
  snippet,
  tokenize = 'unicode61'
);
