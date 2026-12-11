import seedPack from "@/assets/seed_pack_v1.json";
import type { AppDataset } from "./dataLoader";
import type { NewPriceAnchor, PriceAnchor, MarketQuote } from "@/modules/market/PriceAnchorBoard";
import type { GlobalSearchHit, KnowledgePackPayload, ImportSummary, SearchModule } from "@/types/knowledgePack";

const PACK_KEY = "wanxiang_web_pack_v1";
const ANCHORS_KEY = "wanxiang_web_anchors_v1";

const DEFAULT_QUOTES: MarketQuote[] = [
  { symbol: "AU9999", category: "gold", display_name: "沪金 Au99.99", price: 618.5, unit: "元/克", retail_ref: 785, change_pct: 0.42, updated_at: "离线示例" },
  { symbol: "CU_1", category: "copper", display_name: "1# 电解铜", price: 74200, unit: "元/吨", retail_ref: 61500, change_pct: -0.35, updated_at: "离线示例" },
  { symbol: "OIL_92", category: "oil", display_name: "92# 汽油", price: 7.58, unit: "元/升", retail_ref: null, change_pct: 0.0, updated_at: "离线示例" },
  { symbol: "BTC_USDT", category: "crypto", display_name: "Bitcoin (BTC)", price: 96500, unit: "USDT", retail_ref: null, change_pct: 1.28, updated_at: "离线示例" },
];

function loadPack(): KnowledgePackPayload {
  const raw = localStorage.getItem(PACK_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as KnowledgePackPayload;
    } catch {
      // fall through
    }
  }
  return seedPack as unknown as KnowledgePackPayload;
}

function loadAnchors(): PriceAnchor[] {
  const raw = localStorage.getItem(ANCHORS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as PriceAnchor[];
  } catch {
    return [];
  }
}

export function loadWebDataset(): AppDataset {
  const p = loadPack();
  return {
    tariffs: (p.electricity_tariffs ?? []).map((t) => ({
      id: t.id,
      region_name: t.region_name,
      user_type: t.user_type,
      time_slots: t.time_slots as any,
      tiers: t.tiers ?? null,
    })),
    quotes: DEFAULT_QUOTES,
    anchors: loadAnchors(),
    fibers: (p.fabric_fibers ?? []) as any,
    chemicals: (p.chemical_ingredients ?? []) as any,
    incompatibilities: (p.chemical_incompatibilities ?? []) as any,
    produce: (p.seasonal_produce ?? []) as any,
    specialties: (p.regional_specialties ?? []) as any,
    guides: (p.survival_guides ?? []) as any,
    manuals: (p.tool_manuals ?? []) as any,
    packs: [{ id: p.pack.id, name: p.pack.name, version: p.pack.version, imported_at: "浏览器本地缓存" }],
  };
}

export function saveWebPack(payload: KnowledgePackPayload): ImportSummary {
  localStorage.setItem(PACK_KEY, JSON.stringify(payload));
  return {
    packId: payload.pack.id,
    version: payload.pack.version,
    counts: {
      electricity_tariffs: payload.electricity_tariffs?.length ?? 0,
      fabric_fibers: payload.fabric_fibers?.length ?? 0,
      chemical_ingredients: payload.chemical_ingredients?.length ?? 0,
      chemical_incompatibilities: payload.chemical_incompatibilities?.length ?? 0,
      seasonal_produce: payload.seasonal_produce?.length ?? 0,
      regional_specialties: payload.regional_specialties?.length ?? 0,
      survival_guides: payload.survival_guides?.length ?? 0,
      tool_manuals: payload.tool_manuals?.length ?? 0,
    },
  };
}

export function addWebAnchor(entry: NewPriceAnchor) {
  const list = loadAnchors();
  const next: PriceAnchor = {
    ...entry,
    id: Date.now(),
    recorded_at: new Date().toISOString(),
  };
  localStorage.setItem(ANCHORS_KEY, JSON.stringify([next, ...list]));
}

export function deleteWebAnchor(id: number) {
  const list = loadAnchors().filter((a) => a.id !== id);
  localStorage.setItem(ANCHORS_KEY, JSON.stringify(list));
}

export function searchWebGlobal(rawQuery: string, moduleFilter?: SearchModule, limit = 20): GlobalSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const p = loadPack();
  const hits: GlobalSearchHit[] = [];

  const pushIf = (module: SearchModule, record_id: string, title: string, keywords: string, snippet: string) => {
    if (moduleFilter && module !== moduleFilter) return;
    if (`${title} ${keywords} ${snippet}`.toLowerCase().includes(q)) {
      hits.push({ module, record_id, title, keywords, snippet });
    }
  };

  for (const t of p.electricity_tariffs ?? []) {
    pushIf("tariff", t.id, `${t.region_name} · ${t.user_type === "residential" ? "居民电价" : "工商业电价"}`, t.region_code, t.notes ?? "");
  }
  for (const f of p.fabric_fibers ?? []) {
    pushIf("fabric", f.id, f.standard_name, f.trade_aliases.join(" "), f.summary);
  }
  for (const c of p.chemical_ingredients ?? []) {
    pushIf("chemical", c.id, c.name, c.aliases.join(" "), `最佳区间：${c.optimal_range}`);
  }
  for (const pr of p.seasonal_produce ?? []) {
    pushIf("produce", pr.id, pr.name, pr.solar_terms.join(" "), pr.picking_tips);
  }
  for (const s of p.regional_specialties ?? []) {
    pushIf("regional", s.id, s.name, `${s.province} ${s.city} ${s.core_origin}`, s.flavor_profile);
  }
  for (const g of p.survival_guides ?? []) {
    pushIf("survival", g.id, g.title, g.symptom_keywords.join(" "), g.redlines[0] ?? "");
  }
  for (const m of p.tool_manuals ?? []) {
    pushIf("tool", m.id, m.tool_name, m.symptom_keywords.join(" "), m.safety_redlines[0] ?? "");
  }

  return hits.slice(0, limit);
}
