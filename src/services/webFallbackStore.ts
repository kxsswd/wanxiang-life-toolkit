import seedPack from "@/assets/seed_pack_v1.json";
import type { AppDataset } from "./dataLoader";
import type { GlobalSearchHit, ImportSummary, KnowledgePackPayload } from "@/types/knowledgePack";
import type { MarketQuote, PriceAnchor } from "@/modules/market/PriceAnchorBoard";

const STORAGE_ANCHORS_KEY = "wanxiang_web_price_anchors_v1";
const STORAGE_PACKS_KEY = "wanxiang_web_imported_packs_v1";
const STORAGE_FAVORITES_KEY = "wanxiang_favorites_v1";
const STORAGE_CUSTOM_EV_KEY = "wanxiang_custom_ev_stations_v1";

function loadStoredPacks(): KnowledgePackPayload[] {
  try {
    const raw = localStorage.getItem(STORAGE_PACKS_KEY);
    if (!raw) return [seedPack as unknown as KnowledgePackPayload];
    const parsed = JSON.parse(raw) as KnowledgePackPayload[];
    return parsed.length > 0 ? parsed : [seedPack as unknown as KnowledgePackPayload];
  } catch {
    return [seedPack as unknown as KnowledgePackPayload];
  }
}

function saveStoredPacks(packs: KnowledgePackPayload[]) {
  localStorage.setItem(STORAGE_PACKS_KEY, JSON.stringify(packs));
}

function mergeById<T extends { id: string }>(lists: Array<T[] | undefined>): T[] {
  const map = new Map<string, T>();
  for (const list of lists) {
    if (!list) continue;
    for (const item of list) map.set(item.id, item);
  }
  return Array.from(map.values());
}

const DEFAULT_QUOTES: MarketQuote[] = [
  { category: "metal", symbol: "AU9999", name: "沪金 Au99.99", price: 628.5, unit: "元/克", change_pct: 0.65, updated_at: "2026-12-11 15:00" },
  { category: "metal", symbol: "AG_TD", name: "白银 Ag(T+D)", price: 7.62, unit: "元/克", change_pct: 1.12, updated_at: "2026-12-11 15:00" },
  { category: "metal", symbol: "CU_MAIN", name: "沪铜主力", price: 74820.0, unit: "元/吨", change_pct: -0.34, updated_at: "2026-12-11 15:00" },
  { category: "oil", symbol: "GAS_92", name: "92# 汽油（参考）", price: 7.42, unit: "元/升", change_pct: -0.40, updated_at: "2026-12-11 00:00" },
  { category: "oil", symbol: "GAS_95", name: "95# 汽油（参考）", price: 7.91, unit: "元/升", change_pct: -0.38, updated_at: "2026-12-11 00:00" },
  { category: "oil", symbol: "GAS_98", name: "98# 汽油（参考）", price: 8.95, unit: "元/升", change_pct: -0.33, updated_at: "2026-12-11 00:00" },
  { category: "oil", symbol: "DIESEL_0", name: "0# 柴油（参考）", price: 7.06, unit: "元/升", change_pct: -0.42, updated_at: "2026-12-11 00:00" },
  { category: "oil", symbol: "DIESEL_M10", name: "-10# 低温柴油", price: 7.48, unit: "元/升", change_pct: -0.40, updated_at: "2026-12-11 00:00" },
  { category: "crypto", symbol: "BTC", name: "比特币 Bitcoin", price: 98420.0, unit: "USD", change_pct: 1.85, updated_at: "2026-12-11 14:30" },
  { category: "crypto", symbol: "ETH", name: "以太坊 Ethereum", price: 3680.0, unit: "USD", change_pct: 2.14, updated_at: "2026-12-11 14:30" },
  { category: "crypto", symbol: "SOL", name: "Solana", price: 224.5, unit: "USD", change_pct: 3.40, updated_at: "2026-12-11 14:30" },
  { category: "crypto", symbol: "BNB", name: "BNB", price: 702.0, unit: "USD", change_pct: 0.92, updated_at: "2026-12-11 14:30" },
  { category: "crypto", symbol: "XRP", name: "Ripple XRP", price: 2.38, unit: "USD", change_pct: 4.10, updated_at: "2026-12-11 14:30" },
  { category: "crypto", symbol: "DOGE", name: "Dogecoin", price: 0.41, unit: "USD", change_pct: -1.20, updated_at: "2026-12-11 14:30" },
  { category: "crypto", symbol: "USDT", name: "Tether USD (CNY)", price: 7.26, unit: "CNY", change_pct: 0.04, updated_at: "2026-12-11 14:30" }
];

export function loadWebAnchors(): PriceAnchor[] {
  try {
    const raw = localStorage.getItem(STORAGE_ANCHORS_KEY);
    if (raw) return JSON.parse(raw) as PriceAnchor[];
  } catch { /* ignore */ }
  return [
    { id: 1, category: "gold", symbol: "AU9999", label: "沪金 Au99.99", anchor_price: 595, quantity: 10, unit: "元/克", action_type: "buy", alert_low: 580, alert_high: 660, recorded_at: "2026-12-01", note: "长期定投底仓" }
  ];
}

export function addWebAnchor(anchor: Omit<PriceAnchor, "id" | "recorded_at">): void {
  const list = loadWebAnchors();
  const nextId = list.reduce((m, x) => Math.max(m, x.id), 0) + 1;
  const recorded_at = new Date().toISOString().slice(0, 10);
  localStorage.setItem(STORAGE_ANCHORS_KEY, JSON.stringify([{ ...anchor, id: nextId, recorded_at }, ...list]));
}

export function deleteWebAnchor(id: number): void {
  const list = loadWebAnchors().filter((x) => x.id !== id);
  localStorage.setItem(STORAGE_ANCHORS_KEY, JSON.stringify(list));
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_FAVORITES_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteKey(key: string): string[] {
  const curr = loadFavorites();
  const next = curr.includes(key) ? curr.filter((x) => x !== key) : [key, ...curr];
  localStorage.setItem(STORAGE_FAVORITES_KEY, JSON.stringify(next));
  return next;
}

export interface CustomEvStation {
  id: string;
  name: string;
  peakPrice: number;
  flatPrice: number;
  valleyPrice: number;
  serviceFee: number;
}

export function loadCustomEvStations(): CustomEvStation[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_EV_KEY);
    return raw ? (JSON.parse(raw) as CustomEvStation[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomEvStation(st: Omit<CustomEvStation, "id">): CustomEvStation[] {
  const next = [{ ...st, id: `ev-${Date.now()}` }, ...loadCustomEvStations()];
  localStorage.setItem(STORAGE_CUSTOM_EV_KEY, JSON.stringify(next));
  return next;
}

export function deleteCustomEvStation(id: string): CustomEvStation[] {
  const next = loadCustomEvStations().filter((x) => x.id !== id);
  localStorage.setItem(STORAGE_CUSTOM_EV_KEY, JSON.stringify(next));
  return next;
}

export const saveWebPack = importWebKnowledgePack;

export function importWebKnowledgePack(payload: KnowledgePackPayload): ImportSummary {
  const packs = loadStoredPacks().filter((p) => p.pack.id !== payload.pack.id);
  packs.push(payload);
  saveStoredPacks(packs);
  return {
    packId: payload.pack.id,
    version: payload.pack.version,
    counts: {
      tariffs: payload.electricity_tariffs?.length ?? 0,
      fabrics: payload.fabric_fibers?.length ?? 0,
      chemicals: payload.chemical_ingredients?.length ?? 0,
      produce: payload.seasonal_produce?.length ?? 0,
      specialties: payload.regional_specialties?.length ?? 0,
      survival: payload.survival_guides?.length ?? 0,
      tools: payload.tool_manuals?.length ?? 0
    }
  };
}

export function loadWebDataset(): AppDataset {
  const packs = loadStoredPacks();
  const quoteMap = new Map<string, MarketQuote>(DEFAULT_QUOTES.map((q) => [q.symbol, q]));
  for (const p of packs) {
    for (const q of p.market_quotes_cache ?? []) {
      quoteMap.set(q.symbol, q);
    }
  }
  return {
    tariffs: mergeById(packs.map((p) => p.electricity_tariffs)).map((r) => ({
      id: r.id,
      region_name: r.region_name,
      user_type: r.user_type,
      time_slots: r.time_slots,
      tiers: r.tiers ?? null
    })),
    quotes: Array.from(quoteMap.values()),
    anchors: loadWebAnchors(),
    fibers: mergeById(packs.map((p) => p.fabric_fibers)).map((f) => ({
      ...f,
      craft_variants: f.craft_variants ?? [],
      scores: {
        breathability: f.scores?.breathability ?? 3,
        wrinkle_resist: f.scores?.wrinkle_resist ?? 3,
        pilling_resist: f.scores?.pilling_resist ?? 3,
        shrink_resist: f.scores?.shrink_resist ?? 3,
        elasticity: f.scores?.elasticity ?? 3,
      }
    })),
    chemicals: mergeById(packs.map((p) => p.chemical_ingredients)).map((c) => ({
      ...c,
      effective_min: c.effective_min ?? null,
      safe_upper_limit: c.safe_upper_limit ?? null
    })),
    incompatibilities: mergeById(packs.map((p) => p.chemical_incompatibilities)),
    produce: mergeById(packs.map((p) => p.seasonal_produce)).map((p) => ({
      ...p,
      region_offset: p.region_offset ?? null,
      cold_storage_warn: p.cold_storage_warn ?? null
    })),
    specialties: mergeById(packs.map((p) => p.regional_specialties)).map((s) => ({
      ...s,
      surrounding_origins: s.surrounding_origins ?? null,
      wholesale_hubs: s.wholesale_hubs ?? null
    })),
    guides: mergeById(packs.map((p) => p.survival_guides)).map((g) => ({
      ...g,
      golden_window: g.golden_window ?? null,
      kit_checklist: g.kit_checklist ?? []
    })),
    manuals: mergeById(packs.map((p) => p.tool_manuals)).map((m) => ({
      ...m,
      spec_table: m.spec_table ?? []
    })),
    packs: packs.map((p) => ({
      id: p.pack.id,
      name: p.pack.name,
      version: p.pack.version,
      imported_at: "已装载"
    }))
  };
}

export const searchWebGlobal = searchWebDataset;

export function searchWebDataset(query: string, moduleFilter?: string, limit = 30): GlobalSearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const data = loadWebDataset();
  const hits: GlobalSearchHit[] = [];
  const match = (s: string) => s.toLowerCase().includes(q);

  if (!moduleFilter || moduleFilter === "tariff") {
    for (const t of data.tariffs) {
      if (match(t.region_name)) {
        hits.push({ module: "tariff", record_id: t.id, title: t.region_name, keywords: t.user_type, snippet: `${t.time_slots.length} 个分时时段` });
      }
    }
  }
  if (!moduleFilter || moduleFilter === "fabric") {
    for (const f of data.fibers) {
      const kw = f.trade_aliases.join(" ");
      if (match(f.standard_name) || match(kw)) {
        hits.push({ module: "fabric", record_id: f.id, title: f.standard_name, keywords: kw, snippet: f.summary });
      }
    }
  }
  if (!moduleFilter || moduleFilter === "chemical") {
    for (const c of data.chemicals) {
      const kw = c.aliases.join(" ");
      if (match(c.name) || match(kw)) {
        hits.push({ module: "chemical", record_id: c.id, title: c.name, keywords: kw, snippet: c.overdose_risks });
      }
    }
  }
  if (!moduleFilter || moduleFilter === "produce") {
    for (const p of data.produce) {
      if (match(p.name) || match(p.solar_terms.join(" ")) || match(p.picking_tips)) {
        hits.push({ module: "produce", record_id: p.id, title: p.name, keywords: p.solar_terms.join(" "), snippet: p.picking_tips });
      }
    }
  }
  if (!moduleFilter || moduleFilter === "regional") {
    for (const r of data.specialties) {
      if (match(r.name) || match(r.province) || match(r.core_origin)) {
        hits.push({ module: "regional", record_id: r.id, title: r.name, keywords: `${r.province} ${r.city}`, snippet: r.anti_fake_tips });
      }
    }
  }
  if (!moduleFilter || moduleFilter === "survival") {
    for (const s of data.guides) {
      const kw = s.symptom_keywords.join(" ");
      if (match(s.title) || match(kw) || match(s.scenario)) {
        hits.push({ module: "survival", record_id: s.id, title: s.title, keywords: kw, snippet: s.redlines[0] ?? "" });
      }
    }
  }
  if (!moduleFilter || moduleFilter === "tool") {
    for (const m of data.manuals) {
      const kw = m.symptom_keywords.join(" ");
      if (match(m.tool_name) || match(kw)) {
        hits.push({ module: "tool", record_id: m.id, title: m.tool_name, keywords: kw, snippet: m.safety_redlines[0] ?? "" });
      }
    }
  }
  return hits.slice(0, limit);
}
