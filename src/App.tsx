import React, { useCallback, useEffect, useRef, useState } from "react";
import { AdaptiveCard, AdaptiveButton } from "@/components/adaptive/AdaptiveGlass";
import { useSurfaceMode } from "@/context/SurfaceModeContext";
import { TouClockCard } from "@/modules/market/TouClockCard";
import { PriceAnchorBoard, type NewPriceAnchor } from "@/modules/market/PriceAnchorBoard";
import { FabricBlendCalculator } from "@/modules/decoder/FabricBlendCalculator";
import { ChemicalRedlineChecker } from "@/modules/decoder/ChemicalRedlineChecker";
import { AlmanacRegionalExplorer } from "@/modules/almanac/AlmanacRegionalExplorer";
import { SurvivalToolDeck } from "@/modules/survival/SurvivalToolDeck";
import { loadAppDataset, type AppDataset } from "@/services/dataLoader";
import { importKnowledgePack, searchGlobal } from "@/services/knowledgeService";
import { addPriceAnchor, deletePriceAnchor } from "@/services/marketAnchorService";
import type { GlobalSearchHit, KnowledgePackPayload, SearchModule } from "@/types/knowledgePack";

type NavTab = "market" | "decoder" | "almanac" | "survival" | "profile";

const MODULE_TO_TAB: Record<SearchModule, NavTab> = {
  tariff: "market",
  fabric: "decoder",
  chemical: "decoder",
  produce: "almanac",
  regional: "almanac",
  survival: "survival",
  tool: "survival",
};

const MODULE_LABEL: Record<SearchModule, string> = {
  tariff: "电价",
  fabric: "布料",
  chemical: "成分",
  produce: "节气",
  regional: "产区",
  survival: "急救",
  tool: "工具",
};

const NAV_ITEMS: Array<{ key: NavTab; label: string }> = [
  { key: "market", label: "行情电力" },
  { key: "decoder", label: "材质成分" },
  { key: "almanac", label: "节气风物" },
  { key: "survival", label: "生存工具" },
  { key: "profile", label: "设置与知识包" },
];

export default function App() {
  const { effectiveMode, webgl2Supported, setMode } = useSurfaceMode();
  const [activeTab, setActiveTab] = useState<NavTab>("market");
  const [data, setData] = useState<AppDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [searchHits, setSearchHits] = useState<GlobalSearchHit[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const reloadAll = useCallback(async () => {
    const next = await loadAppDataset();
    setData(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    reloadAll().catch((err) => {
      console.error("初始化读取 SQLite 失败:", err);
      setLoading(false);
    });
  }, [reloadAll]);

  useEffect(() => {
    const q = searchText.trim();
    if (!q) {
      setSearchHits([]);
      return;
    }
    const timer = window.setTimeout(() => {
      searchGlobal(q, { limit: 12 })
        .then((hits) => {
          setSearchHits(hits);
          setSearchOpen(true);
        })
        .catch(console.error);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchText]);

  const handleAddAnchor = async (entry: NewPriceAnchor) => {
    await addPriceAnchor(entry);
    await reloadAll();
  };

  const handleDeleteAnchor = async (id: number) => {
    await deletePriceAnchor(id);
    await reloadAll();
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImportStatus("正在校验并写入本地 SQLite...");
      const text = await file.text();
      const payload = JSON.parse(text) as KnowledgePackPayload;
      const summary = await importKnowledgePack(payload);
      const total = Object.values(summary.counts).reduce((a, b) => a + b, 0);
      setImportStatus(`导入成功：${summary.packId} (v${summary.version})，共更新 ${total} 条记录。`);
      await reloadAll();
    } catch (err) {
      setImportStatus(`导入失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-slate-50 to-indigo-50 px-4 py-5 text-slate-900 dark:from-zinc-950 dark:via-slate-950 dark:to-zinc-900 dark:text-slate-100">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 pb-20 sm:pb-6">
        <header className="sticky top-3 z-30 flex flex-col gap-3">
          <AdaptiveCard className="relative flex flex-col gap-3 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight">万象生活</span>
                <span className="rounded-full bg-black/5 px-2 py-0.5 text-[11px] opacity-70 dark:bg-white/10">
                  {effectiveMode === "webgl" ? "液态玻璃" : effectiveMode === "css-frost" ? "轻量毛玻璃" : "省电纯色"}
                </span>
              </div>

              <div className="relative flex-1 sm:max-w-md">
                <input
                  type="search"
                  value={searchText}
                  onFocus={() => searchHits.length > 0 && setSearchOpen(true)}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="搜一切：天丝、84消毒液、陈皮、油锅起火、万用表..."
                  className="w-full rounded-full border border-black/15 bg-white/70 px-4 py-1.5 text-sm outline-none focus:border-sky-500 dark:border-white/15 dark:bg-black/30"
                />

                {searchOpen && searchHits.length > 0 && (
                  <div className="absolute right-0 left-0 top-11 z-40 max-h-80 overflow-y-auto rounded-2xl border border-black/10 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-zinc-900/95">
                    {searchHits.map((hit) => (
                      <button
                        key={`${hit.module}-${hit.record_id}`}
                        type="button"
                        onClick={() => {
                          setActiveTab(MODULE_TO_TAB[hit.module]);
                          setSearchOpen(false);
                        }}
                        className="flex w-full flex-col gap-0.5 rounded-xl px-3 py-2 text-left transition hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[10px] font-medium text-sky-700 dark:text-sky-300">
                            {MODULE_LABEL[hit.module]}
                          </span>
                          <span className="text-xs font-semibold">{hit.title}</span>
                        </div>
                        <span className="line-clamp-1 text-[11px] opacity-65">{hit.snippet}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <nav className="hidden gap-1.5 sm:flex">
              {NAV_ITEMS.map((item) => (
                <AdaptiveButton
                  key={item.key}
                  material={activeTab === item.key ? "tinted" : "clear"}
                  className="px-3.5 py-1.5 text-xs"
                  onClick={() => {
                    setActiveTab(item.key);
                    setSearchOpen(false);
                  }}
                >
                  {item.label}
                </AdaptiveButton>
              ))}
            </nav>
          </AdaptiveCard>
        </header>

        {loading || !data ? (
          <AdaptiveCard className="p-8 text-center text-sm opacity-70">正在加载本地离线数据库...</AdaptiveCard>
        ) : (
          <main className="flex flex-col gap-5">
            {activeTab === "market" && (
              <>
                {data.tariffs[0] ? (
                  <TouClockCard tariff={data.tariffs[0]} />
                ) : (
                  <AdaptiveCard className="p-5 text-xs opacity-75">
                    尚未导入电价规则，请前往「设置与知识包」导入基础 JSON 知识包（knowledge_pack_v1.json）。
                  </AdaptiveCard>
                )}
                <PriceAnchorBoard quotes={data.quotes} anchors={data.anchors} onAddAnchor={handleAddAnchor} onDeleteAnchor={handleDeleteAnchor} />
              </>
            )}

            {activeTab === "decoder" && (
              <>
                <FabricBlendCalculator fibers={data.fibers} />
                <ChemicalRedlineChecker ingredients={data.chemicals} incompatibilities={data.incompatibilities} />
              </>
            )}

            {activeTab === "almanac" && (
              <AlmanacRegionalExplorer produceList={data.produce} specialties={data.specialties} />
            )}

            {activeTab === "survival" && (
              <SurvivalToolDeck guides={data.guides} manuals={data.manuals} />
            )}

            {activeTab === "profile" && (
              <div className="flex flex-col gap-4">
                <AdaptiveCard className="flex flex-col gap-3 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">视觉渲染与省电降级</h3>
                    <span className="text-xs opacity-65">
                      {webgl2Supported ? "当前设备支持 WebGL2" : "设备不支持 WebGL2，已自动降级"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <AdaptiveButton material={effectiveMode === "webgl" ? "tinted" : "clear"} disabled={!webgl2Supported} onClick={() => setMode("webgl")}>
                      液态玻璃 (WebGL2)
                    </AdaptiveButton>
                    <AdaptiveButton material={effectiveMode === "css-frost" ? "tinted" : "clear"} onClick={() => setMode("css-frost")}>
                      轻量毛玻璃 (CSS)
                    </AdaptiveButton>
                    <AdaptiveButton material={effectiveMode === "solid-eco" ? "tinted" : "clear"} onClick={() => setMode("solid-eco")}>
                      纯色省电 / 应急模式
                    </AdaptiveButton>
                  </div>
                </AdaptiveCard>

                <AdaptiveCard className="flex flex-col gap-3 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold">离线知识包导入与管理</h3>
                      <p className="text-xs opacity-70">支持导入标准 JSON 知识包，自动增量更新且保留个人价格锚点记录</p>
                    </div>
                    <input ref={fileInputRef} type="file" accept=".json,application/json" onChange={handleFileImport} className="hidden" />
                    <AdaptiveButton material="tinted" className="px-4 py-1.5 text-xs" onClick={() => fileInputRef.current?.click()}>
                      选择 JSON 知识包导入
                    </AdaptiveButton>
                  </div>
                  {importStatus && (
                    <div className="rounded-xl bg-sky-500/10 px-3 py-2 text-xs text-sky-700 dark:text-sky-300">{importStatus}</div>
                  )}
                  <div className="flex flex-col gap-2 pt-1">
                    {data.packs.length === 0 ? (
                      <div className="text-xs opacity-60">暂未导入任何知识包</div>
                    ) : (
                      data.packs.map((p) => (
                        <div key={p.id} className="flex items-center justify-between rounded-xl bg-black/[0.03] px-3 py-2 text-xs dark:bg-white/[0.04]">
                          <div>
                            <span className="font-medium">{p.name}</span>
                            <span className="ml-2 font-mono opacity-65">v{p.version}</span>
                          </div>
                          <span className="opacity-55">{p.imported_at}</span>
                        </div>
                      ))
                    )}
                  </div>
                </AdaptiveCard>
              </div>
            )}
          </main>
        )}
      </div>

      <nav className="fixed right-3 bottom-3 left-3 z-30 flex justify-around rounded-full border border-black/10 bg-white/85 p-1.5 shadow-lg backdrop-blur-xl sm:hidden dark:border-white/15 dark:bg-zinc-900/85">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActiveTab(item.key)}
            className={`rounded-full px-2.5 py-1.5 text-[11px] font-medium transition ${activeTab === item.key ? "bg-sky-600 text-white" : "text-slate-600 dark:text-slate-300"}`}
          >
            {item.label.slice(0, 2)}
          </button>
        ))}
      </nav>
    </div>
  );
}
