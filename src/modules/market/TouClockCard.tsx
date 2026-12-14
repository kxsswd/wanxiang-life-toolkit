import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";
import { EV_OPERATORS, type SubRegionOption } from "@/data/regions";
import {
  loadCustomEvStations,
  saveCustomEvStation,
  deleteCustomEvStation,
  type CustomEvStation
} from "@/services/webFallbackStore";

export interface TimeSlot {
  period: "peak" | "flat" | "valley" | "sharp" | string;
  start: string;
  end: string;
  price: number;
}

export interface TariffProfile {
  id: string;
  region_name: string;
  user_type: "residential" | "commercial_industrial";
  time_slots: TimeSlot[];
  tiers?: Array<{ tier: number; max_kwh: number | null; surcharge: number }> | null;
}

const PERIOD_META: Record<string, { label: string; color: string; bg: string }> = {
  sharp: { label: "尖峰", color: "text-rose-200", bg: "bg-rose-500/30 border-rose-400/50" },
  peak: { label: "峰段", color: "text-amber-200", bg: "bg-amber-500/25 border-amber-400/40" },
  flat: { label: "平段", color: "text-sky-200", bg: "bg-sky-500/20 border-sky-400/40" },
  valley: { label: "谷段", color: "text-emerald-200", bg: "bg-emerald-500/25 border-emerald-400/40" },
};

const toMins = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const TouClockCard: React.FC<{
  tariffs: TariffProfile[];
  currentRegion: SubRegionOption;
}> = ({ tariffs, currentRegion }) => {
  const [selectedId, setSelectedId] = useState<string>(tariffs[0]?.id ?? "");
  const [monthlyKwh, setMonthlyKwh] = useState<number>(280);
  const [applianceKw, setApplianceKw] = useState<number>(2.0);
  const [hours, setHours] = useState<number>(2);
  const [customEvs, setCustomEvs] = useState<CustomEvStation[]>(() => loadCustomEvStations());
  const [showAddEv, setShowAddEv] = useState(false);
  const [evName, setEvName] = useState("");
  const [evPeak, setEvPeak] = useState("1.15");
  const [evFlat, setEvFlat] = useState("0.72");
  const [evValley, setEvValley] = useState("0.35");
  const [evService, setEvService] = useState("0.40");

  const active = useMemo(() => {
    const exact = tariffs.find((t) => t.id === selectedId);
    if (exact) return exact;
    return tariffs.find((t) => t.id.includes(currentRegion.gridCode.toLowerCase())) ?? tariffs[0];
  }, [tariffs, selectedId, currentRegion]);

  const nowInfo = useMemo(() => {
    if (!active) return null;
    const now = new Date();
    const curMin = now.getHours() * 60 + now.getMinutes();
    let currentSlot = active.time_slots[0];
    for (const s of active.time_slots) {
      const st = toMins(s.start);
      const ed = toMins(s.end);
      if (st < ed ? curMin >= st && curMin < ed : curMin >= st || curMin < ed) {
        currentSlot = s;
        break;
      }
    }
    const tierExtra =
      active.tiers?.find((t) => t.max_kwh === null || monthlyKwh <= t.max_kwh)?.surcharge ?? 0;
    const peakPrice = Math.max(...active.time_slots.map((s) => s.price)) + tierExtra;
    const valleyPrice = Math.min(...active.time_slots.map((s) => s.price)) + tierExtra;
    const saving = Math.max(0, (peakPrice - valleyPrice) * applianceKw * hours);

    return {
      slot: currentSlot,
      effectivePrice: +(currentSlot.price + tierExtra).toFixed(4),
      tierExtra,
      saving: +saving.toFixed(2),
      valleyPrice: +valleyPrice.toFixed(4),
    };
  }, [active, monthlyKwh, applianceKw, hours]);

  const handleSaveEv = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evName.trim()) return;
    setCustomEvs(
      saveCustomEvStation({
        name: evName.trim(),
        peakPrice: Number(evPeak) || 1.1,
        flatPrice: Number(evFlat) || 0.7,
        valleyPrice: Number(evValley) || 0.35,
        serviceFee: Number(evService) || 0.4,
      })
    );
    setEvName("");
    setShowAddEv(false);
  };

  if (!active || !nowInfo) return null;
  const meta = PERIOD_META[nowInfo.slot.period] ?? PERIOD_META.flat;

  return (
    <div className="space-y-4">
      <AdaptiveCard className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">分时电价时钟与省钱测算</h2>
            <p className="text-xs text-slate-300">
              当前地域：<span className="text-sky-300 font-medium">{currentRegion.label}</span>（{currentRegion.note}）
            </p>
          </div>
          <select
            value={active.id}
            onChange={(e) => setSelectedId(e.target.value)}
            aria-label="选择电网电价方案"
            className="rounded-xl bg-slate-900/70 border border-white/15 px-3 py-2 text-sm text-white outline-none min-h-[44px]"
          >
            {tariffs.map((t) => (
              <option key={t.id} value={t.id}>
                {t.region_name}
              </option>
            ))}
          </select>
        </div>

        <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-4 ${meta.bg}`}>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-200/80">
              当前时段（{nowInfo.slot.start} - {nowInfo.slot.end}）
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${meta.color}`}>{meta.label}</span>
              <span className="text-2xl font-mono font-bold text-white">¥{nowInfo.effectivePrice}/kWh</span>
            </div>
          </div>
          <div className="text-right text-xs text-slate-200 space-y-1">
            <div>阶梯加价：+¥{nowInfo.tierExtra.toFixed(2)}/度</div>
            <div>最低谷段电价：¥{nowInfo.valleyPrice}/度</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <label className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
            <span className="text-slate-300">本月累计用电（kWh）</span>
            <input
              type="number"
              value={monthlyKwh}
              onChange={(e) => setMonthlyKwh(Number(e.target.value) || 0)}
              className="w-full bg-slate-900/60 border border-white/15 rounded-lg px-2.5 py-2 text-white text-sm"
            />
          </label>
          <label className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-1">
            <span className="text-slate-300">大功率电器/充电功率（kW）</span>
            <input
              type="number"
              step="0.5"
              value={applianceKw}
              onChange={(e) => setApplianceKw(Number(e.target.value) || 0)}
              className="w-full bg-slate-900/60 border border-white/15 rounded-lg px-2.5 py-2 text-white text-sm"
            />
          </label>
          <div className="bg-emerald-500/15 border border-emerald-400/30 rounded-xl p-3 flex flex-col justify-between">
            <span className="text-emerald-200">避峰挪谷运行 {hours} 小时可省</span>
            <div className="flex items-center justify-between mt-1">
              <span className="text-xl font-bold text-emerald-300">¥{nowInfo.saving}</span>
              <input
                type="range"
                min={1}
                max={10}
                value={hours}
                onChange={(e) => setHours(Number(e.target.value))}
                aria-label="运行小时数"
                className="w-24 accent-emerald-400"
              />
            </div>
          </div>
        </div>
      </AdaptiveCard>

      {/* 新能源充电站分品牌对比 */}
      <AdaptiveCard className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">
              新能源充电站电价参考（{currentRegion.province}·{currentRegion.subName}）
            </h3>
            <p className="text-xs text-slate-300">展示各主流运营商“基准电费 + 服务费”综合参考单价（元/度）</p>
          </div>
          <AdaptiveButton onClick={() => setShowAddEv(!showAddEv)}>
            {showAddEv ? "收起" : "+ 收藏常去站点"}
          </AdaptiveButton>
        </div>

        {showAddEv && (
          <form onSubmit={handleSaveEv} className="grid grid-cols-2 md:grid-cols-6 gap-2 bg-slate-900/60 p-3 rounded-xl border border-white/15 text-xs">
            <input placeholder="站点名称 (如公司楼下特来电)" value={evName} onChange={(e) => setEvName(e.target.value)} className="col-span-2 bg-slate-800 border border-white/15 rounded-lg px-2.5 py-2 text-white" />
            <input placeholder="峰电费" type="number" step="0.01" value={evPeak} onChange={(e) => setEvPeak(e.target.value)} className="bg-slate-800 border border-white/15 rounded-lg px-2.5 py-2 text-white" />
            <input placeholder="平电费" type="number" step="0.01" value={evFlat} onChange={(e) => setEvFlat(e.target.value)} className="bg-slate-800 border border-white/15 rounded-lg px-2.5 py-2 text-white" />
            <input placeholder="谷电费" type="number" step="0.01" value={evValley} onChange={(e) => setEvValley(e.target.value)} className="bg-slate-800 border border-white/15 rounded-lg px-2.5 py-2 text-white" />
            <div className="flex gap-1">
              <input placeholder="服务费" type="number" step="0.01" value={evService} onChange={(e) => setEvService(e.target.value)} className="w-full bg-slate-800 border border-white/15 rounded-lg px-2 py-2 text-white" />
              <AdaptiveButton type="submit">保存</AdaptiveButton>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {customEvs.map((c) => (
            <div key={c.id} className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-3 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sky-200">★ {c.name}</span>
                <button type="button" onClick={() => setCustomEvs(deleteCustomEvStation(c.id))} className="text-rose-300 hover:underline">删除</button>
              </div>
              <div className="grid grid-cols-3 gap-1 text-center bg-slate-950/40 rounded-lg p-1.5">
                <div><div className="text-slate-400">峰综合</div><div className="text-amber-300 font-mono">¥{(c.peakPrice + c.serviceFee).toFixed(2)}</div></div>
                <div><div className="text-slate-400">平综合</div><div className="text-sky-200 font-mono">¥{(c.flatPrice + c.serviceFee).toFixed(2)}</div></div>
                <div><div className="text-slate-400">谷综合</div><div className="text-emerald-300 font-mono">¥{(c.valleyPrice + c.serviceFee).toFixed(2)}</div></div>
              </div>
              <div className="text-[11px] text-slate-300">其中固定服务费：¥{c.serviceFee.toFixed(2)}/度</div>
            </div>
          ))}

          {EV_OPERATORS.map((op) => {
            const svc = Math.max(0.15, currentRegion.evServiceFee + op.serviceFeeAdjust);
            return (
              <div key={op.id} className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{op.operator}</span>
                  <span className="text-[11px] text-slate-300">服务费约 ¥{svc.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-3 gap-1 text-center bg-slate-950/40 rounded-lg p-1.5">
                  <div><div className="text-slate-400">峰综合</div><div className="text-amber-300 font-mono">¥{(currentRegion.evPeakPrice + svc).toFixed(2)}</div></div>
                  <div><div className="text-slate-400">平综合</div><div className="text-sky-200 font-mono">¥{(currentRegion.evFlatPrice + svc).toFixed(2)}</div></div>
                  <div><div className="text-slate-400">谷综合</div><div className="text-emerald-300 font-mono">¥{(currentRegion.evValleyPrice + svc).toFixed(2)}</div></div>
                </div>
                <div className="text-[11px] text-slate-300">{op.note}</div>
              </div>
            );
          })}
        </div>
      </AdaptiveCard>
    </div>
  );
};
