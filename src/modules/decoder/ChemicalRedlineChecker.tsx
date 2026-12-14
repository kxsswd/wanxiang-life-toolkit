import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface ChemicalIngredient {
  id: string;
  name: string;
  aliases: string[];
  domain: string;
  unit: string;
  effective_min: number | null;
  optimal_range: string;
  safe_upper_limit: number | null;
  dose_effects: Array<{ dose: string; effect: string }>;
  overdose_risks: string;
}

export interface ChemicalIncompatibility {
  id: string;
  ingredient_a_id: string;
  ingredient_b_id: string;
  severity: "fatal" | "danger" | "caution";
  reaction_summary: string;
  emergency_action: string;
}

const DOMAIN_LABELS: Record<string, string> = {
  all: "全部成分",
  food_additive: "食品与添加剂",
  pharma_otc: "常见OTC药品",
  household_cleaning: "日化清洁消毒",
  skincare: "护肤功效",
  supplement: "膳食营养",
};

export const ChemicalRedlineChecker: React.FC<{
  ingredients: ChemicalIngredient[];
  incompatibilities: ChemicalIncompatibility[];
}> = ({ ingredients, incompatibilities }) => {
  const [domain, setDomain] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [doseInput, setDoseInput] = useState<string>("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ingredients.filter((c) => {
      if (domain !== "all" && c.domain !== domain) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.aliases.some((a) => a.toLowerCase().includes(q)) ||
        c.overdose_risks.toLowerCase().includes(q)
      );
    });
  }, [ingredients, domain, query]);

  const toggle = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const alerts = useMemo(() => {
    const set = new Set(selectedIds);
    return incompatibilities.filter(
      (inc) => set.has(inc.ingredient_a_id) && set.has(inc.ingredient_b_id)
    );
  }, [selectedIds, incompatibilities]);

  const activeDetails = ingredients.filter((c) => selectedIds.includes(c.id));

  return (
    <AdaptiveCard className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-white">食品 · 药品 · 日化成分与混用红线</h2>
          <p className="text-xs text-slate-300">勾选多种成分或输入添加剂 E 编码，实时核验剂量区间与配伍禁忌</p>
        </div>
        <div className="rounded-xl bg-amber-500/20 border border-amber-400/40 px-3 py-1.5 text-[11px] text-amber-100">
          提示：药品与健康成分仅作科普检索，不替代执业医师或药师处方
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {Object.entries(DOMAIN_LABELS).map(([k, label]) => (
          <AdaptiveButton
            key={k}
            onClick={() => setDomain(k)}
            className={domain === k ? "bg-sky-500/40 border-sky-300/60" : ""}
          >
            {label}
          </AdaptiveButton>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索成分名、药品名或 E 编码 (如 E211、对乙酰氨基酚、84)..."
          className="md:col-span-2 rounded-xl bg-slate-900/70 border border-white/15 px-3 py-2 text-sm text-white min-h-[44px]"
        />
        <input
          type="number"
          value={doseInput}
          onChange={(e) => setDoseInput(e.target.value)}
          placeholder="输入待核验含量/剂量数值..."
          className="rounded-xl bg-slate-900/70 border border-white/15 px-3 py-2 text-sm text-white min-h-[44px]"
        />
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a) => (
            <div
              key={a.id}
              role="alert"
              className={`rounded-2xl border p-4 space-y-1 ${
                a.severity === "fatal"
                  ? "bg-rose-600/30 border-rose-400 text-rose-100"
                  : a.severity === "danger"
                  ? "bg-orange-500/25 border-orange-400 text-orange-100"
                  : "bg-amber-500/20 border-amber-300 text-amber-100"
              }`}
            >
              <div className="font-bold text-sm">
                {a.severity === "fatal" ? "⛔ 致命混用红线" : a.severity === "danger" ? "⚠️ 危险配伍" : "⚡ 谨慎叠加"}：{a.reaction_summary}
              </div>
              <div className="text-xs opacity-95">应急处置：{a.emergency_action}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {filtered.map((c) => {
          const picked = selectedIds.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggle(c.id)}
              className={`px-3 py-2 rounded-xl text-xs border transition min-h-[40px] ${
                picked
                  ? "bg-sky-500/35 border-sky-300 text-white font-semibold"
                  : "bg-white/5 border-white/10 text-slate-200 hover:bg-white/10"
              }`}
            >
              {picked ? "✓ " : "+ "}{c.name}
            </button>
          );
        })}
      </div>

      {activeDetails.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeDetails.map((c) => {
            const val = Number(doseInput);
            const isOver = doseInput !== "" && c.safe_upper_limit != null && val > c.safe_upper_limit;
            return (
              <div key={c.id} className="rounded-xl bg-white/5 border border-white/15 p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white text-sm">{c.name}</span>
                  <span className="text-slate-300">{DOMAIN_LABELS[c.domain] ?? c.domain}</span>
                </div>
                <div className="text-emerald-300">推荐/安全区间：{c.optimal_range}</div>
                {c.safe_upper_limit != null && (
                  <div className={isOver ? "text-rose-300 font-bold" : "text-slate-300"}>
                    安全上限：{c.safe_upper_limit} {c.unit} {isOver ? "（⚠️ 已超出安全上限！）" : ""}
                  </div>
                )}
                <div className="text-amber-200 leading-relaxed">过量与禁忌：{c.overdose_risks}</div>
              </div>
            );
          })}
        </div>
      )}
    </AdaptiveCard>
  );
};
