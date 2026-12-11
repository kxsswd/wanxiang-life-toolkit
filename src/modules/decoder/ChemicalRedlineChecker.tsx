import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface ChemicalIngredient {
  id: string;
  name: string;
  aliases: string[];
  domain: "skincare" | "supplement" | "food_additive" | "household_cleaning";
  unit: string;
  effective_min?: number | null;
  optimal_range: string;
  safe_upper_limit?: number | null;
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

const SEVERITY_STYLE = {
  fatal: { label: "致命高危 · 严禁混用", box: "border-red-500 bg-red-500/15 text-red-700 dark:text-red-300" },
  danger: { label: "高风险冲突", box: "border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-300" },
  caution: { label: "谨慎叠加", box: "border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300" },
};

export function ChemicalRedlineChecker({
  ingredients,
  incompatibilities,
}: {
  ingredients: ChemicalIngredient[];
  incompatibilities: ChemicalIncompatibility[];
}) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [doses, setDoses] = useState<Record<string, string>>({});

  const ingredientMap = useMemo(() => new Map(ingredients.map((item) => [item.id, item])), [ingredients]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const triggeredAlerts = useMemo(() => {
    const idSet = new Set(selectedIds);
    return incompatibilities
      .filter((rule) => idSet.has(rule.ingredient_a_id) && idSet.has(rule.ingredient_b_id))
      .sort((a, b) => ({ fatal: 0, danger: 1, caution: 2 }[a.severity] - { fatal: 0, danger: 1, caution: 2 }[b.severity]));
  }, [selectedIds, incompatibilities]);

  const evaluateDose = (item: ChemicalIngredient, rawValue: string) => {
    const val = Number(rawValue);
    if (!rawValue.trim() || Number.isNaN(val)) return null;
    if (item.safe_upper_limit != null && val > item.safe_upper_limit) {
      return { tone: "text-red-600 dark:text-red-400", text: `已超过安全上限 (${item.safe_upper_limit}${item.unit})，请勿使用该剂量` };
    }
    if (item.effective_min != null && val < item.effective_min) {
      return { tone: "text-amber-600 dark:text-amber-400", text: `低于常规起效阈值 (${item.effective_min}${item.unit})，效果可能不明显` };
    }
    return { tone: "text-emerald-600 dark:text-emerald-400", text: `处于常规有效安全区间（参考：${item.optimal_range}）` };
  };

  return (
    <AdaptiveCard className="flex flex-col gap-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">化学成分剂量与混用红线检测</h3>
          <p className="text-xs opacity-70">勾选 2 项及以上成分自动检测反应禁忌，并可核对具体克数/浓度</p>
        </div>
        {selectedIds.length > 0 && (
          <AdaptiveButton className="px-3 py-1 text-xs" onClick={() => { setSelectedIds([]); setDoses({}); }}>
            清空已选
          </AdaptiveButton>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {ingredients.map((item) => (
          <AdaptiveButton
            key={item.id}
            material={selectedIds.includes(item.id) ? "tinted" : "clear"}
            className="px-3 py-1.5 text-xs"
            onClick={() => toggleSelect(item.id)}
          >
            {item.name}
          </AdaptiveButton>
        ))}
      </div>

      {triggeredAlerts.length > 0 && (
        <div className="flex flex-col gap-2.5">
          {triggeredAlerts.map((alert) => {
            const style = SEVERITY_STYLE[alert.severity];
            const nameA = ingredientMap.get(alert.ingredient_a_id)?.name ?? alert.ingredient_a_id;
            const nameB = ingredientMap.get(alert.ingredient_b_id)?.name ?? alert.ingredient_b_id;
            return (
              <div key={alert.id} role="alert" className={`rounded-2xl border p-4 text-xs ${style.box}`}>
                <div className="flex items-center justify-between font-semibold">
                  <span>{style.label}</span>
                  <span>{nameA} + {nameB}</span>
                </div>
                <p className="mt-1.5 leading-relaxed">{alert.reaction_summary}</p>
                <p className="mt-1.5 font-medium">应急处置：{alert.emergency_action}</p>
              </div>
            );
          })}
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="flex flex-col gap-3">
          {selectedIds.map((id) => {
            const item = ingredientMap.get(id);
            if (!item) return null;
            const inputVal = doses[id] ?? "";
            const verdict = evaluateDose(item, inputVal);
            return (
              <div key={id} className="flex flex-col gap-2.5 rounded-2xl bg-black/[0.03] p-4 dark:bg-white/[0.04]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold">{item.name}</span>
                    <span className="ml-2 text-xs opacity-65">最佳区间：{item.optimal_range}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="any"
                      placeholder="输入含量"
                      value={inputVal}
                      onChange={(e) => setDoses((prev) => ({ ...prev, [id]: e.target.value }))}
                      className="w-24 rounded-xl border border-black/15 bg-white/70 px-2.5 py-1 font-mono text-xs outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30"
                    />
                    <span className="font-mono text-xs opacity-70">{item.unit}</span>
                  </div>
                </div>
                {verdict && <div className={`text-xs font-medium ${verdict.tone}`}>{verdict.text}</div>}
                <div className="flex flex-col gap-1 text-xs opacity-85">
                  {item.dose_effects.map((d, i) => (
                    <div key={i}><span className="font-mono font-semibold">{d.dose}：</span>{d.effect}</div>
                  ))}
                </div>
                <div className="border-t border-black/10 pt-2 text-xs opacity-70 dark:border-white/10">
                  过量风险：{item.overdose_risks}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdaptiveCard>
  );
}
