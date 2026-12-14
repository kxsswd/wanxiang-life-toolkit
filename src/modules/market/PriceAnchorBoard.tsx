import React, { useMemo, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";
import type { SubRegionOption } from "@/data/regions";

export interface MarketQuote {
  category: string;
  symbol: string;
  name: string;
  price: number;
  unit: string;
  change_pct: number;
  updated_at: string;
}

export interface PriceAnchor {
  id: number;
  category: string;
  symbol: string;
  item_name: string;
  target_buy_price: number | null;
  target_sell_price: number | null;
  hold_qty: number | null;
  hold_cost: number | null;
  unit: string;
  recorded_at: string;
  note?: string;
}

export interface NewPriceAnchor {
  category: string;
  symbol: string;
  item_name: string;
  target_buy_price: number | null;
  target_sell_price: number | null;
  hold_qty: number | null;
  hold_cost: number | null;
  unit: string;
  note?: string;
}

export const PriceAnchorBoard: React.FC<{
  quotes: MarketQuote[];
  anchors: PriceAnchor[];
  currentRegion: SubRegionOption;
  onAddAnchor: (a: NewPriceAnchor) => Promise<void>;
  onDeleteAnchor: (id: number) => Promise<void>;
}> = ({ quotes, anchors, currentRegion, onAddAnchor, onDeleteAnchor }) => {
  const [filterCat, setFilterCat] = useState<"all" | "metal" | "oil" | "crypto">("all");
  const [liveCrypto, setLiveCrypto] = useState<Record<string, { price: number; change: number; ts: string }>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [refreshHint, setRefreshHint] = useState("");

  const [symbol, setSymbol] = useState("AU9999");
  const [itemName, setItemName] = useState("沪金 Au99.99");
  const [holdQty, setHoldQty] = useState("10");
  const [holdCost, setHoldCost] = useState("612");
  const [buyTarget, setBuyTarget] = useState("595");
  const [sellTarget, setSellTarget] = useState("665");

  const displayQuotes = useMemo(() => {
    return quotes
      .filter((q) => filterCat === "all" || q.category === filterCat)
      .map((q) => {
        if (q.category === "oil") {
          return {
            ...q,
            name: q.name.replace("（全国参考）", `（${currentRegion.province}参考）`).replace("（参考）", `（${currentRegion.province}）`),
            price: +(q.price + currentRegion.fuelOffset92).toFixed(2)
          };
        }
        if (q.category === "crypto" && liveCrypto[q.symbol]) {
          return {
            ...q,
            price: liveCrypto[q.symbol].price,
            change_pct: liveCrypto[q.symbol].change,
            updated_at: liveCrypto[q.symbol].ts
          };
        }
        return q;
      });
  }, [quotes, filterCat, currentRegion, liveCrypto]);

  const handleRefreshCrypto = async () => {
    setRefreshing(true);
    setRefreshHint("");
    try {
      const ids = "bitcoin,ethereum,solana,binancecoin,ripple,dogecoin,tether";
      const res = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd,cny&include_24hr_change=true`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const ts = new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" }) + " 实时";
      setLiveCrypto({
        BTC: { price: data.bitcoin.usd, change: +(data.bitcoin.usd_24h_change ?? 0).toFixed(2), ts },
        ETH: { price: data.ethereum.usd, change: +(data.ethereum.usd_24h_change ?? 0).toFixed(2), ts },
        SOL: { price: data.solana.usd, change: +(data.solana.usd_24h_change ?? 0).toFixed(2), ts },
        BNB: { price: data.binancecoin.usd, change: +(data.binancecoin.usd_24h_change ?? 0).toFixed(2), ts },
        XRP: { price: data.ripple.usd, change: +(data.ripple.usd_24h_change ?? 0).toFixed(2), ts },
        DOGE: { price: data.dogecoin.usd, change: +(data.dogecoin.usd_24h_change ?? 0).toFixed(2), ts },
        USDT: { price: data.tether.cny, change: +(data.tether.cny_24h_change ?? 0).toFixed(2), ts },
      });
      setRefreshHint("已同步最新公开市场行情");
    } catch {
      setRefreshHint("当前离线或网络受限，已保留本地缓存快照");
    } finally {
      setRefreshing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const matched = displayQuotes.find((q) => q.symbol === symbol);
    await onAddAnchor({
      category: matched?.category ?? "metal",
      symbol,
      item_name: itemName || matched?.name || symbol,
      hold_qty: holdQty ? Number(holdQty) : null,
      hold_cost: holdCost ? Number(holdCost) : null,
      target_buy_price: buyTarget ? Number(buyTarget) : null,
      target_sell_price: sellTarget ? Number(sellTarget) : null,
      unit: matched?.unit ?? "元/克",
    });
  };

  const quoteMap = new Map(displayQuotes.map((q) => [q.symbol, q]));

  return (
    <div className="space-y-4">
      <AdaptiveCard className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-white">大宗 / 成品油 / 主流加密货币行情</h2>
            <p className="text-xs text-slate-300">
              油价已自动按 <span className="text-sky-300">{currentRegion.province}</span> 区域浮动偏移；无网时自动显示本地快照
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(["all", "oil", "metal", "crypto"] as const).map((cat) => (
              <AdaptiveButton
                key={cat}
                onClick={() => setFilterCat(cat)}
                className={filterCat === cat ? "bg-sky-500/40 border-sky-300/60" : ""}
              >
                {cat === "all" ? "全部" : cat === "oil" ? "成品油" : cat === "metal" ? "贵金属/铜" : "加密货币"}
              </AdaptiveButton>
            ))}
            <AdaptiveButton onClick={handleRefreshCrypto} disabled={refreshing}>
              {refreshing ? "刷新中..." : "↻ 刷新币价"}
            </AdaptiveButton>
          </div>
        </div>
        {refreshHint && <div className="text-xs text-sky-200">{refreshHint}</div>}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {displayQuotes.map((q) => (
            <div key={q.symbol} className="rounded-xl bg-white/5 border border-white/10 p-3 flex flex-col justify-between gap-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-medium text-slate-200 truncate">{q.name}</span>
                <span className={`text-[11px] font-mono ${q.change_pct >= 0 ? "text-rose-300" : "text-emerald-300"}`}>
                  {q.change_pct >= 0 ? "+" : ""}{q.change_pct}%
                </span>
              </div>
              <div className="text-base font-bold font-mono text-white">
                {q.price} <span className="text-[11px] font-normal text-slate-300">{q.unit}</span>
              </div>
              <div className="text-[10px] text-slate-400">{q.updated_at}</div>
            </div>
          ))}
        </div>
      </AdaptiveCard>

      <AdaptiveCard className="p-5 space-y-4">
        <h3 className="text-base font-semibold text-white">个人成本锚点账本（多笔加权均价 & 目标提醒）</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 md:grid-cols-6 gap-2 text-xs">
          <select
            value={symbol}
            onChange={(e) => {
              setSymbol(e.target.value);
              const q = quoteMap.get(e.target.value);
              if (q) setItemName(q.name);
            }}
            className="bg-slate-900/70 border border-white/15 rounded-xl px-2.5 py-2 text-white min-h-[44px]"
          >
            {displayQuotes.map((q) => (
              <option key={q.symbol} value={q.symbol}>{q.name}</option>
            ))}
          </select>
          <input value={holdQty} onChange={(e) => setHoldQty(e.target.value)} placeholder="持有数量" className="bg-slate-900/70 border border-white/15 rounded-xl px-2.5 py-2 text-white min-h-[44px]" />
          <input value={holdCost} onChange={(e) => setHoldCost(e.target.value)} placeholder="买入均价" className="bg-slate-900/70 border border-white/15 rounded-xl px-2.5 py-2 text-white min-h-[44px]" />
          <input value={buyTarget} onChange={(e) => setBuyTarget(e.target.value)} placeholder="低吸目标" className="bg-slate-900/70 border border-white/15 rounded-xl px-2.5 py-2 text-white min-h-[44px]" />
          <input value={sellTarget} onChange={(e) => setSellTarget(e.target.value)} placeholder="止盈目标" className="bg-slate-900/70 border border-white/15 rounded-xl px-2.5 py-2 text-white min-h-[44px]" />
          <AdaptiveButton type="submit">+ 记录锚点</AdaptiveButton>
        </form>

        <div className="space-y-2">
          {anchors.map((a) => {
            const spot = quoteMap.get(a.symbol)?.price;
            const pnl = spot != null && a.hold_cost != null && a.hold_qty != null
              ? +((spot - a.hold_cost) * a.hold_qty).toFixed(2)
              : null;
            return (
              <div key={a.id} className="rounded-xl bg-white/5 border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-semibold text-white">{a.item_name}</span>
                  <span className="ml-2 text-slate-300">持仓 {a.hold_qty ?? "-"} · 成本 {a.hold_cost ?? "-"} {a.unit}</span>
                </div>
                <div className="flex items-center gap-3">
                  {pnl !== null && (
                    <span className={`font-mono font-semibold ${pnl >= 0 ? "text-rose-300" : "text-emerald-300"}`}>
                      浮动盈亏 {pnl >= 0 ? "+" : ""}{pnl}
                    </span>
                  )}
                  <button type="button" onClick={() => onDeleteAnchor(a.id)} className="text-rose-300 hover:underline min-h-[36px] px-2">
                    移除
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </AdaptiveCard>
    </div>
  );
};
