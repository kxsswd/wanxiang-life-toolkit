import { getDb } from "./db";
import type { TariffProfile } from "@/modules/market/TouClockCard";
import type { MarketQuote, PriceAnchor } from "@/modules/market/PriceAnchorBoard";
import type { FabricFiber } from "@/modules/decoder/FabricBlendCalculator";
import type {
  ChemicalIncompatibility,
  ChemicalIngredient,
} from "@/modules/decoder/ChemicalRedlineChecker";
import type {
  RegionalSpecialty,
  SeasonalProduce,
} from "@/modules/almanac/AlmanacRegionalExplorer";
import type {
  SurvivalGuide,
  ToolManual,
} from "@/modules/survival/SurvivalToolDeck";

export interface AppDataset {
  tariffs: TariffProfile[];
  quotes: MarketQuote[];
  anchors: PriceAnchor[];
  fibers: FabricFiber[];
  chemicals: ChemicalIngredient[];
  incompatibilities: ChemicalIncompatibility[];
  produce: SeasonalProduce[];
  specialties: RegionalSpecialty[];
  guides: SurvivalGuide[];
  manuals: ToolManual[];
  packs: Array<{ id: string; name: string; version: string; imported_at: string }>;
}

const parseJson = <T,>(raw: string | null | undefined, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

export async function loadAppDataset(): Promise<AppDataset> {
  const db = await getDb();

  const [
    rawTariffs,
    quotes,
    anchors,
    rawFibers,
    rawChems,
    incompatibilities,
    rawProduce,
    rawSpecialties,
    rawGuides,
    rawManuals,
    packs,
  ] = await Promise.all([
    db.select<Array<Record<string, any>>>("SELECT * FROM electricity_tariffs ORDER BY region_code;"),
    db.select<MarketQuote[]>("SELECT * FROM market_quotes_cache ORDER BY category, symbol;"),
    db.select<PriceAnchor[]>("SELECT * FROM price_anchors ORDER BY recorded_at DESC, id DESC;"),
    db.select<Array<Record<string, any>>>("SELECT * FROM fabric_fibers ORDER BY standard_name;"),
    db.select<Array<Record<string, any>>>("SELECT * FROM chemical_ingredients ORDER BY name;"),
    db.select<ChemicalIncompatibility[]>("SELECT * FROM chemical_incompatibilities;"),
    db.select<Array<Record<string, any>>>("SELECT * FROM seasonal_produce ORDER BY name;"),
    db.select<Array<Record<string, any>>>("SELECT * FROM regional_specialties ORDER BY province, city;"),
    db.select<Array<Record<string, any>>>("SELECT * FROM survival_guides ORDER BY title;"),
    db.select<Array<Record<string, any>>>("SELECT * FROM tool_manuals ORDER BY tool_name;"),
    db.select<Array<{ id: string; name: string; version: string; imported_at: string }>>(
      "SELECT id, name, version, imported_at FROM knowledge_packs ORDER BY imported_at DESC;"
    ),
  ]);

  return {
    tariffs: rawTariffs.map((r) => ({
      id: r.id,
      region_name: r.region_name,
      user_type: r.user_type,
      time_slots: parseJson(r.time_slots_json, []),
      tiers: parseJson(r.tiers_json, null),
    })),
    quotes,
    anchors,
    fibers: rawFibers.map((r) => ({
      id: r.id,
      standard_name: r.standard_name,
      category: r.category,
      trade_aliases: parseJson(r.trade_aliases, []),
      craft_variants: parseJson(r.craft_variants, []),
      scores: parseJson(r.scores_json, {
        breathability: 3,
        wrinkle_resist: 3,
        pilling_resist: 3,
        shrink_resist: 3,
        elasticity: 3,
      }),
      blend_rules: parseJson(r.blend_rules_json, []),
      care_warnings: parseJson(r.care_warnings, []),
      summary: r.summary,
    })),
    chemicals: rawChems.map((r) => ({
      id: r.id,
      name: r.name,
      aliases: parseJson(r.aliases, []),
      domain: r.domain,
      unit: r.unit,
      effective_min: r.effective_min,
      optimal_range: r.optimal_range,
      safe_upper_limit: r.safe_upper_limit,
      dose_effects: parseJson(r.dose_effects_json, []),
      overdose_risks: r.overdose_risks,
    })),
    incompatibilities,
    produce: rawProduce.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      solar_terms: parseJson(r.solar_terms_json, []),
      peak_months: parseJson(r.peak_months_json, []),
      region_offset: parseJson(r.region_offset_json, null),
      picking_tips: r.picking_tips,
      storage_tips: r.storage_tips,
      cold_storage_warn: r.cold_storage_warn,
    })),
    specialties: rawSpecialties.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      province: r.province,
      city: r.city,
      core_origin: r.core_origin,
      surrounding_origins: r.surrounding_origins,
      wholesale_hubs: r.wholesale_hubs,
      is_gi_certified: r.is_gi_certified,
      flavor_profile: r.flavor_profile,
      best_buy_months: parseJson(r.best_buy_months, []),
      anti_fake_tips: r.anti_fake_tips,
    })),
    guides: rawGuides.map((r) => ({
      id: r.id,
      title: r.title,
      scenario: r.scenario,
      symptom_keywords: parseJson(r.symptom_keywords, []),
      golden_window: r.golden_window,
      redlines: parseJson(r.redlines_json, []),
      steps: parseJson(r.steps_json, []),
      kit_checklist: parseJson(r.kit_checklist_json, []),
    })),
    manuals: rawManuals.map((r) => ({
      id: r.id,
      tool_name: r.tool_name,
      category: r.category,
      symptom_keywords: parseJson(r.symptom_keywords, []),
      ppe_checklist: parseJson(r.ppe_checklist_json, []),
      safety_redlines: parseJson(r.safety_redlines, []),
      steps: parseJson(r.steps_json, []),
      spec_table: parseJson(r.spec_table_json, []),
    })),
    packs,
  };
}
