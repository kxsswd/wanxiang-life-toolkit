import React, { useEffect, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface SeasonalProduce {
  id: string;
  name: string;
  category: "fruit" | "vegetable" | "seafood";
  solar_terms: string[];
  peak_months: number[];
  region_offset: Record<string, number> | null;
  picking_tips: string;
  storage_tips: string;
  cold_storage_warn: string | null;
}

export interface RegionalSpecialty {
  id: string;
  name: string;
  category: string;
  province: string;
  city: string;
  core_origin: string;
  surrounding_origins: string | null;
  wholesale_hubs: string | null;
  is_gi_certified: 0 | 1;
  flavor_profile: string;
  best_buy_months: number[];
  anti_fake_tips: string;
}

export const AlmanacRegionalExplorer: React.FC<{
  produce: SeasonalProduce[];
  specialties: RegionalSpecialty[];
  defaultZone?: "south" | "central" | "north" | "northeast" | "plateau";
}> = ({ produce, specialties, defaultZone = "central" }) => {
  const [zone, setZone] = useState<string>(defaultZone);
  const [subTab, setSubTab] = useState<"terms" | "regional">("terms");
  const [termFilter, setTermFilter] = useState<string>("all");

  useEffect(() => {
    setZone(defaultZone);
  }, [defaultZone]);

  const curMonth = new Date().getMonth() + 1;

  return (
    <div className="space-y-4">
      <AdaptiveCard className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">24 节气物候全库 · 地方地理标志特产</h2>
            <p className="text-xs text-slate-300">已自动同步顶栏选定气候带（当前月份：{curMonth}月）</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <AdaptiveButton onClick={() => setSubTab("terms")} className={subTab === "terms" ? "bg-sky-500/40 border-sky-300/60" : ""}>
              24 节气与应季食材 ({produce.length})
            </AdaptiveButton>
            <AdaptiveButton onClick={() => setSubTab("regional")} className={subTab === "regional" ? "bg-sky-500/40 border-sky-300/60" : ""}>
              地标特产防伪 ({specialties.length})
            </AdaptiveButton>
          </div>
        </div>

        {subTab === "terms" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-300">物候偏移校准：</span>
              {[
                { id: "south", label: "华南热带/亚热带" },
                { id: "central", label: "长江/江南中部" },
                { id: "north", label: "华北/西北" },
                { id: "northeast", label: "东北高寒" },
                { id: "plateau", label: "云贵川藏高原" },
              ].map((z) => (
                <AdaptiveButton
                  key={z.id}
                  onClick={() => setZone(z.id)}
                  className={zone === z.id ? "bg-emerald-500/30 border-emerald-300/60" : ""}
                >
                  {z.label}
                </AdaptiveButton>
              ))}
              <AdaptiveButton
                onClick={() => setTermFilter(termFilter === "season" ? "all" : "season")}
                className={termFilter === "season" ? "bg-amber-500/35 border-amber-300/60" : ""}
              >
                {termFilter === "season" ? "✓ 仅看本月当季" : "筛选本月当季"}
              </AdaptiveButton>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {produce
                .filter((p) => {
                  if (termFilter !== "season") return true;
                  const off = p.region_offset?.[zone] ?? 0;
                  return p.peak_months.some((m) => ((m + off - 1 + 12) % 12) + 1 === curMonth);
                })
                .map((p) => (
                  <div key={p.id} className="rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white text-sm">{p.name}</span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-sky-500/20 text-sky-200">
                        {p.solar_terms.join(" / ")}
                      </span>
                    </div>
                    <div className="text-slate-200 whitespace-pre-line leading-relaxed">{p.picking_tips}</div>
                    <div className="text-emerald-200">{p.storage_tips}</div>
                    {p.cold_storage_warn && <div className="text-amber-200">{p.cold_storage_warn}</div>}
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {specialties.map((r) => (
              <div key={r.id} className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{r.name}</span>
                  <span className="text-emerald-300">{r.is_gi_certified ? "✓ 国家地理标志" : "地方特产"}</span>
                </div>
                <div className="text-sky-200">核心正宗产区：{r.province} {r.city} · {r.core_origin}</div>
                <div className="text-slate-200">风味特点：{r.flavor_profile}（推荐入手：{r.best_buy_months.join("、")}月）</div>
                <div className="text-amber-200">防伪避坑：{r.anti_fake_tips}</div>
              </div>
            ))}
          </div>
        )}
      </AdaptiveCard>
    </div>
  );
};
