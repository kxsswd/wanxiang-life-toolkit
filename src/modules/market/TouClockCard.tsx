import React, { useEffect, useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export type TariffPeriod = "sharp" | "peak" | "flat" | "valley" | "deep_valley";

export interface TimeSlot {
  period: TariffPeriod;
  start: string;
  end: string;
  price: number;
}

export interface TierRule {
  tier: number;
  max_kwh: number | null;
  surcharge: number;
}

export interface TariffProfile {
  id: string;
  region_name: string;
  user_type: "residential" | "commercial_industrial";
  time_slots: TimeSlot[];
  tiers?: TierRule[] | null;
}

const PERIOD_META: Record<
  TariffPeriod,
  { label: string; color: string; badgeClass: string; tip: string }
> = {
  sharp: {
    label: "尖峰",
    color: "#ef4444",
    badgeClass: "bg-red-500/15 text-red-600 dark:text-red-400",
    tip: "电价最高，建议关闭非必要大功率负荷",
  },
  peak: {
    label: "高峰",
    color: "#f59e0b",
    badgeClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    tip: "高价时段，洗衣烘干/充电桩建议预约至谷段",
  },
  flat: {
    label: "平段",
    color: "#3b82f6",
    badgeClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    tip: "常规电价，可正常使用家用电器",
  },
  valley: {
    label: "低谷",
    color: "#10b981",
    badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    tip: "省钱窗口期，适合电动车充电、热水器加热与洗烘",
  },
  deep_valley: {
    label: "深谷",
    color: "#06b6d4",
    badgeClass: "bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
    tip: "超低谷电价，适合储能满充与高耗能作业",
  },
};

const APPLIANCE_PRESETS = [
  { name: "家充桩", kw: 7.0, hours: 3 },
  { name: "储水热水器", kw: 3.0, hours: 2 },
  { name: "洗烘一体机", kw: 2.2, hours: 2 },
  { name: "立式空调", kw: 1.8, hours: 4 },
];

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function formatCountdown(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = String(Math.floor(safe / 3600)).padStart(2, "0");
  const m = String(Math.floor((safe % 3600) / 60)).padStart(2, "0");
  const s = String(safe % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function resolveCurrentSlot(slots: TimeSlot[], now: Date) {
  const nowSec = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  for (const slot of slots) {
    const startMin = parseMinutes(slot.start);
    const endMin = parseMinutes(slot.end);

    if (startMin < endMin) {
      if (nowMin >= startMin && nowMin < endMin) {
        const durationSec = (endMin - startMin) * 60;
        const remainingSec = endMin * 60 - nowSec;
        return { slot, remainingSec, progress: 1 - remainingSec / durationSec };
      }
    } else if (startMin > endMin) {
      if (nowMin >= startMin || nowMin < endMin) {
        const durationSec = (1440 - startMin + endMin) * 60;
        const remainingSec =
          nowMin >= startMin ? (1440 + endMin) * 60 - nowSec : endMin * 60 - nowSec;
        return { slot, remainingSec, progress: 1 - remainingSec / durationSec };
      }
    }
  }
  return { slot: slots[0], remainingSec: 0, progress: 0 };
}

export function TouClockCard({ tariff }: { tariff: TariffProfile }) {
  const [now, setNow] = useState(() => new Date());
  const [tierIndex, setTierIndex] = useState(0);
  const [powerKw, setPowerKw] = useState(3.0);
  const [hoursPerRun, setHoursPerRun] = useState(2.0);
  const [runsPerMonth, setRunsPerMonth] = useState(25);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const tierSurcharge = tariff.tiers?.[tierIndex]?.surcharge ?? 0;
  const active = useMemo(
    () => resolveCurrentSlot(tariff.time_slots, now),
    [tariff.time_slots, now]
  );

  const meta = PERIOD_META[active.slot.period];
  const currentUnitPrice = active.slot.price + tierSurcharge;

  const { maxPrice, minPrice } = useMemo(() => {
    const prices = tariff.time_slots.map((s) => s.price + tierSurcharge);
    return { maxPrice: Math.max(...prices), minPrice: Math.min(...prices) };
  }, [tariff.time_slots, tierSurcharge]);

  const kwhPerRun = powerKw * hoursPerRun;
  const peakCostMonthly = kwhPerRun * runsPerMonth * maxPrice;
  const valleyCostMonthly = kwhPerRun * runsPerMonth * minPrice;
  const monthlySaved = Math.max(0, peakCostMonthly - valleyCostMonthly);
  const yearlySaved = monthlySaved * 12;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.min(1, Math.max(0, active.progress)));

  return (
    <AdaptiveCard live className="flex flex-col gap-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold tracking-tight">
            {tariff.region_name} · {tariff.user_type === "residential" ? "居民分时电价" : "工商业分时电价"}
          </h3>
          <p className="text-xs opacity-70">{meta.tip}</p>
        </div>
        {tariff.tiers && tariff.tiers.length > 0 && (
          <div className="flex items-center gap-1">
            {tariff.tiers.map((t, idx) => (
              <AdaptiveButton
                key={t.tier}
                material={tierIndex === idx ? "tinted" : "clear"}
                className="px-2.5 py-1 text-xs"
                onClick={() => setTierIndex(idx)}
              >
                {t.tier}档{t.surcharge > 0 ? ` +${t.surcharge}` : ""}
              </AdaptiveButton>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 124 124">
            <circle cx="62" cy="62" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="10" />
            <circle
              cx="62" cy="62" r={radius} fill="none" stroke={meta.color}
              strokeWidth="10" strokeLinecap="round"
              strokeDasharray={circumference} strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute flex flex-col items-center text-center">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}>
              当前{meta.label}
            </span>
            <span className="mt-1 font-mono text-xl font-semibold">
              ¥{currentUnitPrice.toFixed(3)}
            </span>
            <span className="text-[11px] opacity-60">元/度</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="text-xs opacity-70">
            本时段（{active.slot.start} – {active.slot.end}）剩余时间
          </div>
          <div className="font-mono text-3xl font-semibold tracking-wider">
            {formatCountdown(active.remainingSec)}
          </div>
          <div className="flex flex-wrap gap-2 pt-1 text-xs">
            {tariff.time_slots.map((s, i) => (
              <span key={`${s.period}-${i}`} className="rounded-lg bg-black/5 px-2 py-1 dark:bg-white/10">
                {PERIOD_META[s.period].label} {s.start}-{s.end}：¥{(s.price + tierSurcharge).toFixed(3)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl bg-black/[0.04] p-4 dark:bg-white/[0.05]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium">错峰省钱模拟器</span>
          <div className="flex flex-wrap gap-1.5">
            {APPLIANCE_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => {
                  setPowerKw(p.kw);
                  setHoursPerRun(p.hours);
                }}
                className="rounded-full bg-black/5 px-2.5 py-1 text-xs transition hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20"
              >
                {p.name} ({p.kw}kW)
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs">
            <span className="opacity-70">电器功率：{powerKw.toFixed(1)} kW</span>
            <input type="range" min="0.5" max="11" step="0.5" value={powerKw} onChange={(e) => setPowerKw(Number(e.target.value))} className="accent-sky-500" />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="opacity-70">单次时长：{hoursPerRun.toFixed(1)} 小时</span>
            <input type="range" min="0.5" max="10" step="0.5" value={hoursPerRun} onChange={(e) => setHoursPerRun(Number(e.target.value))} className="accent-sky-500" />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="opacity-70">每月频次：{runsPerMonth} 次</span>
            <input type="range" min="1" max="31" step="1" value={runsPerMonth} onChange={(e) => setRunsPerMonth(Number(e.target.value))} className="accent-sky-500" />
          </label>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-black/10 pt-3 dark:border-white/10">
          <div className="text-xs opacity-75">
            月耗电 <strong className="font-mono">{(kwhPerRun * runsPerMonth).toFixed(0)}</strong> 度（峰段 ¥{peakCostMonthly.toFixed(1)} vs 谷段 ¥{valleyCostMonthly.toFixed(1)}）
          </div>
          <div className="text-sm">
            谷段运行每月可省 <strong className="font-mono text-emerald-600 dark:text-emerald-400">¥{monthlySaved.toFixed(1)}</strong>{" "}
            <span className="text-xs opacity-70">（年省 ¥{yearlySaved.toFixed(0)}）</span>
          </div>
        </div>
      </div>
    </AdaptiveCard>
  );
}
