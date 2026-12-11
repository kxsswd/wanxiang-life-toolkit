import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface FabricFiber {
  id: string;
  standard_name: string;
  category: "natural" | "regenerated" | "synthetic";
  trade_aliases: string[];
  craft_variants?: string[];
  scores: {
    breathability: number;
    wrinkle_resist: number;
    pilling_resist: number;
    shrink_resist: number;
    elasticity: number;
  };
  blend_rules: Array<{ min_pct: number; max_pct: number; effect: string }>;
  care_warnings: string[];
  summary: string;
}

interface BlendItem {
  fiberId: string;
  pct: number;
}

const SCORE_LABELS: Array<{ key: keyof FabricFiber["scores"]; label: string }> = [
  { key: "breathability", label: "透气排湿" },
  { key: "wrinkle_resist", label: "抗皱免烫" },
  { key: "pilling_resist", label: "抗起球度" },
  { key: "shrink_resist", label: "抗缩水度" },
  { key: "elasticity", label: "弹性回弹" },
];

export function FabricBlendCalculator({ fibers }: { fibers: FabricFiber[] }) {
  const [query, setQuery] = useState("");
  const [blend, setBlend] = useState<BlendItem[]>(() =>
    fibers.length >= 2
      ? [{ fiberId: fibers[0].id, pct: 95 }, { fiberId: fibers[1].id, pct: 5 }]
      : fibers.length === 1
        ? [{ fiberId: fibers[0].id, pct: 100 }]
        : []
  );

  const fiberMap = useMemo(() => new Map(fibers.map((f) => [f.id, f])), [fibers]);
  const filteredFibers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return fibers;
    return fibers.filter(
      (f) =>
        f.standard_name.toLowerCase().includes(q) ||
        f.trade_aliases.some((a) => a.toLowerCase().includes(q))
    );
  }, [fibers, query]);

  const totalPct = useMemo(() => blend.reduce((sum, item) => sum + item.pct, 0), [blend]);

  const addFiber = (fiberId: string) => {
    if (blend.some((b) => b.fiberId === fiberId) || blend.length >= 4) return;
    const remain = Math.max(0, 100 - totalPct);
    setBlend((prev) => [...prev, { fiberId, pct: remain || 10 }]);
  };

  const updatePct = (fiberId: string, pct: number) => {
    setBlend((prev) => prev.map((b) => (b.fiberId === fiberId ? { ...b, pct } : b)));
  };

  const removeFiber = (fiberId: string) => {
    setBlend((prev) => prev.filter((b) => b.fiberId !== fiberId));
  };

  const normalizeTo100 = () => {
    if (totalPct <= 0 || blend.length === 0) return;
    let allocated = 0;
    setBlend((prev) =>
      prev.map((item, idx) => {
        if (idx === prev.length - 1) return { ...item, pct: Math.max(0, 100 - allocated) };
        const scaled = Math.round((item.pct / totalPct) * 100);
        allocated += scaled;
        return { ...item, pct: scaled };
      })
    );
  };

  const analysis = useMemo(() => {
    const base = totalPct > 0 ? totalPct : 1;
    const weighted = { breathability: 0, wrinkle_resist: 0, pilling_resist: 0, shrink_resist: 0, elasticity: 0 };
    const matchedRules: Array<{ fiberName: string; pct: number; effect: string }> = [];
    const warnings = new Set<string>();

    for (const item of blend) {
      const f = fiberMap.get(item.fiberId);
      if (!f || item.pct <= 0) continue;
      const ratio = item.pct / base;
      weighted.breathability += f.scores.breathability * ratio;
      weighted.wrinkle_resist += f.scores.wrinkle_resist * ratio;
      weighted.pilling_resist += f.scores.pilling_resist * ratio;
      weighted.shrink_resist += f.scores.shrink_resist * ratio;
      weighted.elasticity += f.scores.elasticity * ratio;
      for (const rule of f.blend_rules) {
        if (item.pct >= rule.min_pct && item.pct <= rule.max_pct) {
          matchedRules.push({ fiberName: f.standard_name, pct: item.pct, effect: rule.effect });
        }
      }
      f.care_warnings.forEach((w) => warnings.add(w));
    }
    return { weighted, matchedRules, warnings: Array.from(warnings) };
  }, [blend, fiberMap, totalPct]);

  return (
    <AdaptiveCard className="flex flex-col gap-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">布料混纺解码与特性评估</h3>
          <p className="text-xs opacity-70">输入吊牌成分或电商商品名（如天丝、莱卡、冰丝）</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-medium ${totalPct === 100 ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"}`}>
            合计 {totalPct}%
          </span>
          {totalPct !== 100 && blend.length > 0 && (
            <AdaptiveButton className="px-3 py-1 text-xs" onClick={normalizeTo100}>一键归一 100%</AdaptiveButton>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索纤维学名或商品名，如：天丝、莱卡、氨纶..."
          className="w-full rounded-2xl border border-black/10 bg-black/[0.03] px-3.5 py-2 text-sm outline-none focus:border-sky-500 dark:border-white/15 dark:bg-white/[0.05]"
        />
        <div className="flex flex-wrap gap-1.5">
          {filteredFibers.slice(0, 8).map((f) => {
            const added = blend.some((b) => b.fiberId === f.id);
            return (
              <button
                key={f.id}
                type="button"
                disabled={added || blend.length >= 4}
                onClick={() => addFiber(f.id)}
                className="rounded-full bg-black/5 px-2.5 py-1 text-xs transition hover:bg-black/10 disabled:opacity-40 dark:bg-white/10 dark:hover:bg-white/20"
              >
                + {f.standard_name}{f.trade_aliases[0] ? ` (${f.trade_aliases[0]})` : ""}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {blend.map((item) => {
          const f = fiberMap.get(item.fiberId);
          if (!f) return null;
          return (
            <div key={item.fiberId} className="flex flex-col gap-1.5 rounded-2xl bg-black/[0.03] p-3 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium">{f.standard_name}</span>
                  <span className="ml-2 text-xs opacity-65">别名：{f.trade_aliases.join(" / ")}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold">{item.pct}%</span>
                  <button type="button" onClick={() => removeFiber(item.fiberId)} className="text-xs opacity-50 hover:text-red-500 hover:opacity-100">移除</button>
                </div>
              </div>
              <input type="range" min={0} max={100} step={1} value={item.pct} onChange={(e) => updatePct(item.fiberId, Number(e.target.value))} className="accent-sky-500" />
            </div>
          );
        })}
      </div>

      {blend.length > 0 && (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {SCORE_LABELS.map(({ key, label }) => {
            const val = analysis.weighted[key];
            return (
              <div key={key} className="flex flex-col gap-1">
                <div className="flex justify-between text-xs">
                  <span className="opacity-75">{label}</span>
                  <span className="font-mono font-medium">{val.toFixed(1)} / 5.0</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div className="h-full rounded-full bg-sky-500 transition-all duration-300" style={{ width: `${(val / 5) * 100}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {analysis.matchedRules.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-2xl bg-sky-500/10 p-3 text-xs">
          <div className="font-semibold text-sky-700 dark:text-sky-300">配比特性解读</div>
          {analysis.matchedRules.map((r, i) => (
            <div key={i}><strong>{r.fiberName} ({r.pct}%)：</strong>{r.effect}</div>
          ))}
        </div>
      )}

      {analysis.warnings.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-2xl bg-amber-500/10 p-3 text-xs">
          <div className="font-semibold text-amber-700 dark:text-amber-300">洗涤与护理禁忌（遵循最严原则）</div>
          <ul className="list-disc space-y-1 pl-4">
            {analysis.warnings.map((w, i) => (<li key={i}>{w}</li>))}
          </ul>
        </div>
      )}
    </AdaptiveCard>
  );
}
