import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface SeasonalProduce {
  id: string;
  name: string;
  category: "fruit" | "vegetable" | "seafood";
  solar_terms: string[];
  peak_months: number[];
  region_offset?: Record<string, number> | null;
  picking_tips: string;
  storage_tips: string;
  cold_storage_warn?: string | null;
}

export interface RegionalSpecialty {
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
}

const SOLAR_TERMS_APPROX = [
  { name: "小寒", m: 1, d: 5 }, { name: "大寒", m: 1, d: 20 },
  { name: "立春", m: 2, d: 4 }, { name: "雨水", m: 2, d: 19 },
  { name: "惊蛰", m: 3, d: 5 }, { name: "春分", m: 3, d: 20 },
  { name: "清明", m: 4, d: 4 }, { name: "谷雨", m: 4, d: 20 },
  { name: "立夏", m: 5, d: 5 }, { name: "小满", m: 5, d: 21 },
  { name: "芒种", m: 6, d: 5 }, { name: "夏至", m: 6, d: 21 },
  { name: "小暑", m: 7, d: 7 }, { name: "大暑", m: 7, d: 22 },
  { name: "立秋", m: 8, d: 7 }, { name: "处暑", m: 8, d: 23 },
  { name: "白露", m: 9, d: 7 }, { name: "秋分", m: 9, d: 23 },
  { name: "寒露", m: 10, d: 8 }, { name: "霜降", m: 10, d: 23 },
  { name: "立冬", m: 11, d: 7 }, { name: "小雪", m: 11, d: 22 },
  { name: "大雪", m: 12, d: 7 }, { name: "冬至", m: 12, d: 21 },
];

type ClimateZone = "south" | "central" | "north" | "northeast";
const ZONE_META: Record<ClimateZone, { label: string; shiftDays: number }> = {
  south: { label: "华南", shiftDays: -15 },
  central: { label: "长江流域", shiftDays: 0 },
  north: { label: "华北", shiftDays: 15 },
  northeast: { label: "东北", shiftDays: 25 },
};

function getCurrentSolarTerm(date: Date): string {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  let current = SOLAR_TERMS_APPROX[SOLAR_TERMS_APPROX.length - 1].name;
  for (const t of SOLAR_TERMS_APPROX) {
    if (m > t.m || (m === t.m && d >= t.d)) current = t.name;
  }
  return current;
}

export function AlmanacRegionalExplorer({
  produceList,
  specialties,
}: {
  produceList: SeasonalProduce[];
  specialties: RegionalSpecialty[];
}) {
  const today = useMemo(() => new Date(), []);
  const currentTerm = useMemo(() => getCurrentSolarTerm(today), [today]);

  const [tab, setTab] = useState<"seasonal" | "regional">("seasonal");
  const [zone, setZone] = useState<ClimateZone>("central");
  const [produceCat, setProduceCat] = useState<"all" | "fruit" | "vegetable" | "seafood">("all");
  const [regionQuery, setRegionQuery] = useState("");

  const effectiveMonth = useMemo(() => {
    const shifted = new Date(today.getTime() - ZONE_META[zone].shiftDays * 86400_000);
    return shifted.getMonth() + 1;
  }, [today, zone]);

  const filteredProduce = useMemo(() => {
    return produceList
      .filter((item) => produceCat === "all" || item.category === produceCat)
      .sort((a, b) => (a.peak_months.includes(effectiveMonth) ? 0 : 1) - (b.peak_months.includes(effectiveMonth) ? 0 : 1));
  }, [produceList, produceCat, effectiveMonth]);

  const filteredSpecialties = useMemo(() => {
    const q = regionQuery.trim().toLowerCase();
    if (!q) return specialties;
    return specialties.filter((s) =>
      [s.name, s.province, s.city, s.core_origin, s.flavor_profile].join(" ").toLowerCase().includes(q)
    );
  }, [specialties, regionQuery]);

  return (
    <div className="flex flex-col gap-5">
      <AdaptiveCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-2">
          <AdaptiveButton material={tab === "seasonal" ? "tinted" : "clear"} className="px-3.5 py-1.5 text-xs" onClick={() => setTab("seasonal")}>
            应季菜篮子（当前：{currentTerm}）
          </AdaptiveButton>
          <AdaptiveButton material={tab === "regional" ? "tinted" : "clear"} className="px-3.5 py-1.5 text-xs" onClick={() => setTab("regional")}>
            地方风物与产区溯源
          </AdaptiveButton>
        </div>

        {tab === "seasonal" && (
          <div className="flex items-center gap-1.5 text-xs">
            <span className="opacity-65">物候区：</span>
            {(Object.keys(ZONE_META) as ClimateZone[]).map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZone(z)}
                className={`rounded-full px-2.5 py-1 transition ${zone === z ? "bg-sky-600 text-white" : "bg-black/5 hover:bg-black/10 dark:bg-white/10"}`}
              >
                {ZONE_META[z].label}
              </button>
            ))}
          </div>
        )}
      </AdaptiveCard>

      {tab === "seasonal" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {([["all", "全部"], ["fruit", "应季水果"], ["vegetable", "时令蔬菜"], ["seafood", "当季海鲜"]] as const).map(([k, label]) => (
              <AdaptiveButton key={k} material={produceCat === k ? "tinted" : "clear"} className="px-3 py-1 text-xs" onClick={() => setProduceCat(k)}>
                {label}
              </AdaptiveButton>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredProduce.map((item) => {
              const inSeason = item.peak_months.includes(effectiveMonth);
              return (
                <AdaptiveCard key={item.id} className="flex flex-col gap-2.5 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{item.name}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${inSeason ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-black/5 opacity-65 dark:bg-white/10"}`}>
                      {inSeason ? "当季正鲜" : `${item.peak_months.join("/")}月赏味`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1 text-[11px] opacity-70">
                    {item.solar_terms.map((t) => (<span key={t} className="rounded bg-black/5 px-1.5 py-0.5 dark:bg-white/10">{t}</span>))}
                  </div>
                  <div className="text-xs leading-relaxed"><strong>挑选口诀：</strong>{item.picking_tips}</div>
                  <div className="text-xs leading-relaxed opacity-85"><strong>保存提示：</strong>{item.storage_tips}</div>
                  {item.cold_storage_warn && (
                    <div className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                      反季/冷库鉴别：{item.cold_storage_warn}
                    </div>
                  )}
                </AdaptiveCard>
              );
            })}
          </div>
        </div>
      )}

      {tab === "regional" && (
        <div className="flex flex-col gap-4">
          <input
            type="text"
            value={regionQuery}
            onChange={(e) => setRegionQuery(e.target.value)}
            placeholder="搜省市地名（如：江门、舟山）或风物名（如：陈皮、带鱼）..."
            className="w-full rounded-2xl border border-black/15 bg-black/[0.03] px-4 py-2.5 text-sm outline-none focus:border-sky-500 dark:border-white/15 dark:bg-white/[0.05]"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredSpecialties.map((s) => (
              <AdaptiveCard key={s.id} className="flex flex-col gap-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{s.name}</span>
                      {s.is_gi_certified === 1 && (
                        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-medium text-sky-600 dark:text-sky-400">国家地理标志</span>
                      )}
                    </div>
                    <div className="mt-0.5 text-xs opacity-70">{s.province} · {s.city}（最佳采购：{s.best_buy_months.join("、")}月）</div>
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-500/10 p-2.5 text-xs">
                  <strong className="text-emerald-700 dark:text-emerald-300">核心产区：</strong>{s.core_origin}
                </div>
                {s.surrounding_origins && <div className="text-xs opacity-80"><strong>周边辐射产区：</strong>{s.surrounding_origins}</div>}
                <div className="text-xs leading-relaxed"><strong>风味特征：</strong>{s.flavor_profile}</div>
                <div className="rounded-xl bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
                  <strong>防伪与避坑：</strong>{s.anti_fake_tips}{s.wholesale_hubs ? `（注意：${s.wholesale_hubs}）` : ""}
                </div>
              </AdaptiveCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
