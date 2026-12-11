import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export interface SurvivalGuide {
  id: string;
  title: string;
  scenario: "home_emergency" | "first_aid" | "outdoor" | "driving";
  symptom_keywords: string[];
  golden_window?: string | null;
  redlines: string[];
  steps: Array<{ step: number; title: string; detail: string }>;
  kit_checklist?: string[] | null;
}

export interface ToolManual {
  id: string;
  tool_name: string;
  category: "electrical" | "hardware" | "measurement" | "knot" | "automotive";
  symptom_keywords: string[];
  ppe_checklist: string[];
  safety_redlines: string[];
  steps: Array<{ step: number; title: string; detail: string }>;
  spec_table?: Array<{ item: string; spec: string }> | null;
}

export function SurvivalToolDeck({ guides, manuals }: { guides: SurvivalGuide[]; manuals: ToolManual[] }) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"survival" | "tool">("survival");
  const [checkedPpe, setCheckedPpe] = useState<Record<string, boolean>>({});
  const [checkedKit, setCheckedKit] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();
  const visibleGuides = useMemo(
    () => (!q ? guides : guides.filter((g) => g.title.toLowerCase().includes(q) || g.symptom_keywords.some((k) => k.toLowerCase().includes(q)))),
    [guides, q]
  );
  const visibleManuals = useMemo(
    () => (!q ? manuals : manuals.filter((m) => m.tool_name.toLowerCase().includes(q) || m.symptom_keywords.some((k) => k.toLowerCase().includes(q)))),
    [manuals, q]
  );

  return (
    <div className="flex flex-col gap-5">
      <AdaptiveCard className="flex flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <AdaptiveButton material={mode === "survival" ? "tinted" : "clear"} className="px-3.5 py-1.5 text-xs" onClick={() => setMode("survival")}>
              应急与生存急救（{visibleGuides.length}）
            </AdaptiveButton>
            <AdaptiveButton material={mode === "tool" ? "tinted" : "clear"} className="px-3.5 py-1.5 text-xs" onClick={() => setMode("tool")}>
              工具实操手册（{visibleManuals.length}）
            </AdaptiveButton>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            100% 离线可用
          </span>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="输入突发状况或工具名反向搜索，如：油锅起火、跳闸、测电压、万用表..."
          className="w-full rounded-2xl border border-black/15 bg-black/[0.03] px-4 py-2 text-sm outline-none focus:border-sky-500 dark:border-white/15 dark:bg-white/[0.05]"
        />
      </AdaptiveCard>

      {mode === "survival" && (
        <div className="flex flex-col gap-4">
          {visibleGuides.map((guide) => (
            <AdaptiveCard key={guide.id} className="flex flex-col gap-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold">{guide.title}</h3>
                {guide.golden_window && (
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                    黄金窗口：{guide.golden_window}
                  </span>
                )}
              </div>
              <div role="alert" className="rounded-2xl border border-red-500/60 bg-red-500/15 p-3.5 text-xs text-red-700 dark:text-red-300">
                <div className="font-semibold">绝对禁止操作（红线禁区）</div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  {guide.redlines.map((line, i) => (<li key={i}>{line}</li>))}
                </ul>
              </div>
              <ol className="flex flex-col gap-2.5">
                {guide.steps.map((s) => (
                  <li key={s.step} className="flex gap-3 rounded-2xl bg-black/[0.03] p-3 text-xs dark:bg-white/[0.04]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-600 font-mono text-xs font-semibold text-white">{s.step}</span>
                    <div>
                      <div className="font-semibold">{s.title}</div>
                      <p className="mt-0.5 leading-relaxed opacity-85">{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {guide.kit_checklist && guide.kit_checklist.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 border-t border-black/10 pt-3 text-xs dark:border-white/10">
                  <span className="font-medium opacity-70">家庭常备物资核对：</span>
                  {guide.kit_checklist.map((item) => {
                    const key = `${guide.id}-${item}`;
                    return (
                      <label key={key} className="flex cursor-pointer items-center gap-1.5">
                        <input type="checkbox" checked={Boolean(checkedKit[key])} onChange={(e) => setCheckedKit((prev) => ({ ...prev, [key]: e.target.checked }))} className="accent-sky-500" />
                        <span className={checkedKit[key] ? "line-through opacity-55" : ""}>{item}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </AdaptiveCard>
          ))}
        </div>
      )}

      {mode === "tool" && (
        <div className="flex flex-col gap-4">
          {visibleManuals.map((manual) => {
            const ppeConfirmed = manual.ppe_checklist.every((_, idx) => checkedPpe[`${manual.id}-ppe-${idx}`]);
            return (
              <AdaptiveCard key={manual.id} className="flex flex-col gap-4 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold">{manual.tool_name}</h3>
                  <div className="flex flex-wrap gap-1">
                    {manual.symptom_keywords.map((kw) => (
                      <span key={kw} className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] opacity-75 dark:bg-white/10">{kw}</span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-red-500/50 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300">
                  <div className="font-semibold">安全红线（操作前必读）</div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4">
                    {manual.safety_redlines.map((r, i) => (<li key={i}>{r}</li>))}
                  </ul>
                </div>
                <div className="flex flex-col gap-2 rounded-2xl bg-amber-500/10 p-3.5 text-xs">
                  <div className="font-semibold text-amber-800 dark:text-amber-300">前置安全确认（全部勾选后解锁实操步骤）</div>
                  {manual.ppe_checklist.map((item, idx) => {
                    const key = `${manual.id}-ppe-${idx}`;
                    return (
                      <label key={key} className="flex cursor-pointer items-start gap-2">
                        <input type="checkbox" checked={Boolean(checkedPpe[key])} onChange={(e) => setCheckedPpe((prev) => ({ ...prev, [key]: e.target.checked }))} className="mt-0.5 accent-amber-600" />
                        <span>{item}</span>
                      </label>
                    );
                  })}
                </div>
                {ppeConfirmed ? (
                  <>
                    <ol className="flex flex-col gap-2">
                      {manual.steps.map((s) => (
                        <li key={s.step} className="flex gap-3 rounded-2xl bg-black/[0.03] p-3 text-xs dark:bg-white/[0.04]">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-xs font-semibold text-white">{s.step}</span>
                          <div>
                            <div className="font-semibold">{s.title}</div>
                            <p className="mt-0.5 opacity-85">{s.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                    {manual.spec_table && manual.spec_table.length > 0 && (
                      <div className="overflow-hidden rounded-2xl border border-black/10 text-xs dark:border-white/10">
                        <table className="w-full text-left">
                          <thead className="bg-black/5 dark:bg-white/5">
                            <tr><th className="px-3 py-2 font-medium">项目</th><th className="px-3 py-2 font-medium">参考标准 / 规格</th></tr>
                          </thead>
                          <tbody>
                            {manual.spec_table.map((row, idx) => (
                              <tr key={idx} className="border-t border-black/10 dark:border-white/10">
                                <td className="px-3 py-2 font-medium">{row.item}</td>
                                <td className="px-3 py-2 font-mono opacity-85">{row.spec}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-black/20 p-4 text-center text-xs opacity-65 dark:border-white/20">
                    请先完成上方安全防护核对，以解锁 {manual.tool_name} 标准实操步骤与参数表
                  </div>
                )}
              </AdaptiveCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
