import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface SurvivalGuide {
  id: string;
  title: string;
  scenario: string;
  symptom_keywords: string[];
  golden_window: string | null;
  redlines: string[];
  steps: Array<{ step: number; title: string; detail: string }>;
  kit_checklist: string[];
}

export interface ToolManual {
  id: string;
  tool_name: string;
  category: string;
  symptom_keywords: string[];
  ppe_checklist: string[];
  safety_redlines: string[];
  steps: Array<{ step: number; title: string; detail: string }>;
  spec_table: Array<{ item: string; spec: string }>;
}

const SCENARIO_LABELS: Record<string, string> = {
  all: "全部场景",
  driving: "行车驾驶",
  home_emergency: "居家室内",
  earthquake: "地震避险",
  wilderness: "户外野外",
  first_aid: "院前急救",
};

export const SurvivalToolDeck: React.FC<{
  guides: SurvivalGuide[];
  manuals: ToolManual[];
}> = ({ guides, manuals }) => {
  const [scenario, setScenario] = useState<string>("all");
  const [tab, setTab] = useState<"survival" | "tools">("survival");
  const [confirmedPpe, setConfirmedPpe] = useState<Record<string, boolean>>({});

  const visibleGuides = useMemo(
    () => guides.filter((g) => scenario === "all" || g.scenario === scenario),
    [guides, scenario]
  );

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-rose-600/25 border border-rose-400/50 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-100">
        <span className="font-semibold">紧急救援生命热线：急救 120 · 火警 119 · 报警 110 · 交警 122 · 高速救援 12122</span>
        <span>离线手册仅供现场自救参考</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <AdaptiveButton onClick={() => setTab("survival")} className={tab === "survival" ? "bg-sky-500/40 border-sky-300/60" : ""}>
          多场景应急生存 ({guides.length})
        </AdaptiveButton>
        <AdaptiveButton onClick={() => setTab("tools")} className={tab === "tools" ? "bg-sky-500/40 border-sky-300/60" : ""}>
          五金/电工工具安全 ({manuals.length})
        </AdaptiveButton>
      </div>

      {tab === "survival" ? (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {Object.entries(SCENARIO_LABELS).map(([k, label]) => (
              <AdaptiveButton
                key={k}
                onClick={() => setScenario(k)}
                className={scenario === k ? "bg-emerald-500/35 border-emerald-300/60" : ""}
              >
                {label}
              </AdaptiveButton>
            ))}
          </div>
          {visibleGuides.map((g) => (
            <AdaptiveCard key={g.id} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-white">{g.title}</h3>
                <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-sky-200">
                  {SCENARIO_LABELS[g.scenario] ?? g.scenario}
                </span>
              </div>
              {g.golden_window && (
                <div className="text-xs text-amber-200 font-medium">⏱ 黄金处置窗口：{g.golden_window}</div>
              )}
              <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 p-3 space-y-1 text-xs text-rose-100">
                <div className="font-semibold">⛔ 致命操作红线：</div>
                {g.redlines.map((r, i) => (
                  <div key={i}>• {r}</div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                {g.steps.map((s) => (
                  <div key={s.step} className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1">
                    <div className="font-semibold text-sky-200">步骤 {s.step}：{s.title}</div>
                    <div className="text-slate-200 leading-relaxed">{s.detail}</div>
                  </div>
                ))}
              </div>
              {g.kit_checklist && g.kit_checklist.length > 0 && (
                <div className="text-xs text-slate-300">建议常备物资：{g.kit_checklist.join(" / ")}</div>
              )}
            </AdaptiveCard>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {manuals.map((m) => {
            const ok = Boolean(confirmedPpe[m.id]);
            return (
              <AdaptiveCard key={m.id} className="p-5 space-y-3">
                <h3 className="text-base font-bold text-white">{m.tool_name}</h3>
                <div className="rounded-xl bg-rose-500/20 border border-rose-400/40 p-3 space-y-1 text-xs text-rose-100">
                  {m.safety_redlines.map((r, i) => <div key={i}>⛔ {r}</div>)}
                </div>
                <label className="flex items-start gap-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 p-3 text-xs text-amber-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ok}
                    onChange={(e) => setConfirmedPpe((p) => ({ ...p, [m.id]: e.target.checked }))}
                    className="mt-0.5 w-4 h-4 accent-emerald-400"
                  />
                  <span>
                    我已确认佩戴/核查安全防护：{m.ppe_checklist.join("；")}
                  </span>
                </label>
                {ok && (
                  <div className="space-y-2 text-xs">
                    {m.steps.map((s) => (
                      <div key={s.step} className="rounded-xl bg-white/5 border border-white/10 p-3">
                        <span className="font-semibold text-sky-200">第 {s.step} 步 {s.title}：</span>
                        <span className="text-slate-200">{s.detail}</span>
                      </div>
                    ))}
                  </div>
                )}
              </AdaptiveCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
