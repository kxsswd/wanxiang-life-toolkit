import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";

export type MarketCategory = "gold" | "copper" | "oil" | "crypto";

export interface MarketQuote {
  symbol: string;
  category: MarketCategory;
  display_name: string;
  price: number;
  unit: string;
  retail_ref?: number | null;
  change_pct?: number | null;
  updated_at: string;
}

export interface PriceAnchor {
  id: number;
  symbol: string;
  category: MarketCategory | "other";
  label: string;
  anchor_price: number;
  quantity: number;
  unit: string;
  action_type: "buy" | "sell" | "watch";
  alert_low?: number | null;
  alert_high?: number | null;
  recorded_at: string;
  note?: string | null;
}

export type NewPriceAnchor = Omit<PriceAnchor, "id" | "recorded_at">;

const CATEGORY_TABS: Array<{ key: MarketCategory | "all"; label: string }> = [
  { key: "all", label: "全部" },
  { key: "gold", label: "金价" },
  { key: "copper", label: "铜价" },
  { key: "oil", label: "油价" },
  { key: "crypto", label: "虚拟币" },
];

export function PriceAnchorBoard({
  quotes,
  anchors,
  onAddAnchor,
  onDeleteAnchor,
  onRefreshQuotes,
  refreshing = false,
}: {
  quotes: MarketQuote[];
  anchors: PriceAnchor[];
  onAddAnchor: (entry: NewPriceAnchor) => Promise<void> | void;
  onDeleteAnchor: (id: number) => Promise<void> | void;
  onRefreshQuotes?: () => Promise<void> | void;
  refreshing?: boolean;
}) {
  const [activeCat, setActiveCat] = useState<MarketCategory | "all">("all");
  const [selectedSymbol, setSelectedSymbol] = useState<string>(quotes[0]?.symbol ?? "");
  const [actionType, setActionType] = useState<"buy" | "sell" | "watch">("buy");
  const [label, setLabel] = useState("");
  const [anchorPrice, setAnchorPrice] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [alertLow, setAlertLow] = useState("");
  const [alertHigh, setAlertHigh] = useState("");
  const [note, setNote] = useState("");

  const quoteMap = useMemo(() => new Map(quotes.map((q) => [q.symbol, q])), [quotes]);
  const visibleQuotes = useMemo(
    () => (activeCat === "all" ? quotes : quotes.filter((q) => q.category === activeCat)),
    [quotes, activeCat]
  );

  const summaryBySymbol = useMemo(() => {
    const map = new Map<string, {
      avgBuyCost: number | null;
      netQty: number;
      pnl: number | null;
      diffPct: number | null;
      hitLow: boolean;
      hitHigh: boolean;
      records: PriceAnchor[];
    }>();

    for (const q of quotes) {
      const list = anchors.filter((a) => a.symbol === q.symbol);
      let buyCostSum = 0;
      let buyQtySum = 0;
      let sellQtySum = 0;
      let hitLow = false;
      let hitHigh = false;

      for (const r of list) {
        if (r.action_type === "buy") {
          buyCostSum += r.anchor_price * r.quantity;
          buyQtySum += r.quantity;
        } else if (r.action_type === "sell") {
          sellQtySum += r.quantity;
        }
        if (r.alert_low != null && q.price <= r.alert_low) hitLow = true;
        if (r.alert_high != null && q.price >= r.alert_high) hitHigh = true;
      }

      const avgBuyCost = buyQtySum > 0 ? buyCostSum / buyQtySum : null;
      const netQty = Math.max(0, buyQtySum - sellQtySum);
      const diffPct = avgBuyCost && avgBuyCost > 0 ? ((q.price - avgBuyCost) / avgBuyCost) * 100 : null;
      const pnl = avgBuyCost != null && netQty > 0 ? (q.price - avgBuyCost) * netQty : null;

      map.set(q.symbol, { avgBuyCost, netQty, pnl, diffPct, hitLow, hitHigh, records: list });
    }
    return map;
  }, [quotes, anchors]);

  const currentQuote = quoteMap.get(selectedSymbol) ?? quotes[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentQuote) return;
    const priceNum = Number(anchorPrice);
    const qtyNum = Number(quantity);
    if (!priceNum || priceNum <= 0 || Number.isNaN(qtyNum) || qtyNum <= 0) return;

    await onAddAnchor({
      symbol: currentQuote.symbol,
      category: currentQuote.category,
      label: label.trim() || `${currentQuote.display_name}记录`,
      anchor_price: priceNum,
      quantity: qtyNum,
      unit: currentQuote.unit.split("/")[1] || "份",
      action_type: actionType,
      alert_low: alertLow.trim() ? Number(alertLow) : null,
      alert_high: alertHigh.trim() ? Number(alertHigh) : null,
      note: note.trim() || null,
    });

    setLabel("");
    setAnchorPrice("");
    setQuantity("1");
    setAlertLow("");
    setAlertHigh("");
    setNote("");
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_TABS.map((tab) => (
            <AdaptiveButton
              key={tab.key}
              material={activeCat === tab.key ? "tinted" : "clear"}
              className="px-3 py-1 text-xs"
              onClick={() => setActiveCat(tab.key)}
            >
              {tab.label}
            </AdaptiveButton>
          ))}
        </div>
        {onRefreshQuotes && (
          <AdaptiveButton className="px-3 py-1 text-xs" disabled={refreshing} onClick={onRefreshQuotes}>
            {refreshing ? "同步中..." : "刷新最新行情"}
          </AdaptiveButton>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleQuotes.map((q) => {
          const stat = summaryBySymbol.get(q.symbol);
          const isSelected = currentQuote?.symbol === q.symbol;
          const up = (q.change_pct ?? 0) >= 0;

          return (
            <AdaptiveCard
              key={q.symbol}
              onClick={() => setSelectedSymbol(q.symbol)}
              className={`cursor-pointer p-4 transition ${isSelected ? "ring-2 ring-sky-500/70" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{q.display_name}</span>
                    {stat?.hitLow && (
                      <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        触及低价线
                      </span>
                    )}
                    {stat?.hitHigh && (
                      <span className="rounded-full bg-red-500/15 px-2 py-0.5 text-[11px] font-medium text-red-600 dark:text-red-400">
                        触及目标线
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-60">缓存于 {q.updated_at}</div>
                </div>
                {q.change_pct != null && (
                  <span className={`rounded-full px-2 py-0.5 font-mono text-xs font-medium ${up ? "bg-red-500/15 text-red-600 dark:text-red-400" : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"}`}>
                    {up ? "+" : ""}{q.change_pct.toFixed(2)}%
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-2xl font-semibold">{q.price.toLocaleString()}</span>
                <span className="text-xs opacity-70">{q.unit}</span>
                {q.retail_ref != null && (
                  <span className="ml-auto text-xs opacity-70">零售/折算参考：{q.retail_ref.toLocaleString()}</span>
                )}
              </div>

              {stat?.avgBuyCost != null && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/10 pt-2.5 text-xs dark:border-white/10">
                  <span>加权均价 <strong className="font-mono">{stat.avgBuyCost.toFixed(2)}</strong>（持仓 {stat.netQty}）</span>
                  <span className={`font-mono font-semibold ${(stat.diffPct ?? 0) >= 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                    {stat.diffPct != null ? `${stat.diffPct >= 0 ? "+" : ""}${stat.diffPct.toFixed(2)}%` : ""}
                    {stat.pnl != null ? ` (${stat.pnl >= 0 ? "+" : ""}${stat.pnl.toFixed(1)})` : ""}
                  </span>
                </div>
              )}
            </AdaptiveCard>
          );
        })}
      </div>

      {currentQuote && (
        <AdaptiveCard className="flex flex-col gap-4 p-5">
          <h3 className="text-sm font-semibold">
            记录价格锚点 · {currentQuote.display_name}（当前 {currentQuote.price} {currentQuote.unit}）
          </h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-6">
            <select value={actionType} onChange={(e) => setActionType(e.target.value as "buy" | "sell" | "watch")} className="rounded-xl border border-black/15 bg-transparent px-3 py-2 text-xs dark:border-white/15">
              <option value="buy">买入建仓</option>
              <option value="watch">心理锚点</option>
              <option value="sell">卖出减仓</option>
            </select>
            <input type="text" placeholder="备注标签（如：银行金条）" value={label} onChange={(e) => setLabel(e.target.value)} className="rounded-xl border border-black/15 bg-transparent px-3 py-2 text-xs sm:col-span-2 dark:border-white/15" />
            <input type="number" step="any" required placeholder={`单价 (${currentQuote.unit})`} value={anchorPrice} onChange={(e) => setAnchorPrice(e.target.value)} className="rounded-xl border border-black/15 bg-transparent px-3 py-2 font-mono text-xs dark:border-white/15" />
            <input type="number" step="any" required placeholder="数量" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="rounded-xl border border-black/15 bg-transparent px-3 py-2 font-mono text-xs dark:border-white/15" />
            <AdaptiveButton material="tinted" type="submit" className="py-2 text-xs">保存锚点</AdaptiveButton>
            <input type="number" step="any" placeholder="低价提醒线（可选）" value={alertLow} onChange={(e) => setAlertLow(e.target.value)} className="rounded-xl border border-black/15 bg-transparent px-3 py-1.5 font-mono text-xs sm:col-span-2 dark:border-white/15" />
            <input type="number" step="any" placeholder="高价提醒线（可选）" value={alertHigh} onChange={(e) => setAlertHigh(e.target.value)} className="rounded-xl border border-black/15 bg-transparent px-3 py-1.5 font-mono text-xs sm:col-span-2 dark:border-white/15" />
            <input type="text" placeholder="补充说明（可选）" value={note} onChange={(e) => setNote(e.target.value)} className="rounded-xl border border-black/15 bg-transparent px-3 py-1.5 text-xs sm:col-span-2 dark:border-white/15" />
          </form>

          <div className="flex flex-col gap-2 border-t border-black/10 pt-3 dark:border-white/10">
            {(summaryBySymbol.get(currentQuote.symbol)?.records ?? []).map((rec) => {
              const deltaPct = ((currentQuote.price - rec.anchor_price) / rec.anchor_price) * 100;
              return (
                <div key={rec.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/[0.03] px-3 py-2 text-xs dark:bg-white/[0.04]">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-black/10 px-1.5 py-0.5 text-[11px] dark:bg-white/15">
                      {rec.action_type === "buy" ? "买入" : rec.action_type === "sell" ? "卖出" : "关注"}
                    </span>
                    <span className="font-medium">{rec.label}</span>
                    <span className="font-mono opacity-75">{rec.anchor_price} × {rec.quantity}</span>
                    <span className="opacity-50">{rec.recorded_at.slice(0, 10)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-mono font-medium ${deltaPct >= 0 ? "text-red-600 dark:text-red-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                      较记录 {deltaPct >= 0 ? "+" : ""}{deltaPct.toFixed(2)}%
                    </span>
                    <button type="button" onClick={() => onDeleteAnchor(rec.id)} className="opacity-50 hover:text-red-500 hover:opacity-100">
                      删除
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </AdaptiveCard>
      )}
    </div>
  );
}
