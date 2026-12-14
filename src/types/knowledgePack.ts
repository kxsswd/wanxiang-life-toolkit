export type SearchModule =
  | "tariff"
  | "fabric"
  | "chemical"
  | "produce"
  | "regional"
  | "survival"
  | "tool";

export interface KnowledgePackPayload {
  pack: {
    id: string;
    name: string;
    version: string;
    author?: string;
  };
  electricity_tariffs?: Array<{
    id: string;
    region_code: string;
    region_name: string;
    user_type: "residential" | "commercial_industrial";
    billing_mode: "tiered" | "single_part" | "two_part";
    voltage_level?: string | null;
    season_months: number[];
    time_slots: Array<{ period: string; start: string; end: string; price: number }>;
    tiers?: Array<{ tier: number; max_kwh: number | null; surcharge: number }> | null;
    demand_fee?: number | null;
    effective_date: string;
    notes?: string | null;
  }>;
  market_quotes_cache?: Array<{
    category: string;
    symbol: string;
    name: string;
    price: number;
    unit: string;
    change_pct: number;
    updated_at: string;
  }>;
  fabric_fibers?: Array<{
    id: string;
    standard_name: string;
    category: "natural" | "regenerated" | "synthetic";
    trade_aliases: string[];
    craft_variants?: string[];
    scores: { breathability: number; wrinkle_resist: number; pilling_resist: number; shrink_resist: number; elasticity: number };
    blend_rules: Array<{ min_pct: number; max_pct: number; effect: string }>;
    care_warnings: string[];
    summary: string;
  }>;
  chemical_ingredients?: Array<{
    id: string;
    name: string;
    aliases: string[];
    domain: "skincare" | "supplement" | "food_additive" | "household_cleaning" | "pharma_otc";
    unit: string;
    effective_min?: number | null;
    optimal_range: string;
    safe_upper_limit?: number | null;
    dose_effects: Array<{ dose: string; effect: string }>;
    overdose_risks: string;
  }>;
  chemical_incompatibilities?: Array<{
    id: string;
    ingredient_a_id: string;
    ingredient_b_id: string;
    severity: "fatal" | "danger" | "caution";
    reaction_summary: string;
    emergency_action: string;
  }>;
  seasonal_produce?: Array<{
    id: string;
    name: string;
    category: "fruit" | "vegetable" | "seafood";
    solar_terms: string[];
    peak_months: number[];
    region_offset?: Record<string, number> | null;
    picking_tips: string;
    storage_tips: string;
    cold_storage_warn?: string | null;
  }>;
  regional_specialties?: Array<{
    id: string;
    name: string;
    category: "plant" | "animal" | "vegetable" | "specialty_food";
    province: string;
    city: string;
    core_origin: string;
    surrounding_origins?: string | null;
    wholesale_hubs?: string | null;
    is_gi_certified: 0 | 1;
    flavor_profile: string;
    best_buy_months: number[];
    anti_fake_tips: string;
  }>;
  survival_guides?: Array<{
    id: string;
    title: string;
    scenario: "home_emergency" | "first_aid" | "outdoor" | "driving" | "earthquake" | "wilderness";
    symptom_keywords: string[];
    golden_window?: string | null;
    redlines: string[];
    steps: Array<{ step: number; title: string; detail: string }>;
    kit_checklist?: string[] | null;
  }>;
  tool_manuals?: Array<{
    id: string;
    tool_name: string;
    category: "electrical" | "hardware" | "measurement" | "knot" | "automotive";
    symptom_keywords: string[];
    ppe_checklist: string[];
    safety_redlines: string[];
    steps: Array<{ step: number; title: string; detail: string }>;
    spec_table?: Array<{ item: string; spec: string }> | null;
  }>;
}

export interface GlobalSearchHit {
  module: SearchModule;
  record_id: string;
  title: string;
  keywords: string;
  snippet: string;
}

export interface ImportSummary {
  packId: string;
  version: string;
  counts: Record<string, number>;
}
