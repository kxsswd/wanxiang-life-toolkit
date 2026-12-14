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
import { globalSearch, importKnowledgePack } from "@/services/knowledgeService";
import { addPriceAnchor, deletePriceAnchor } from "@/services/marketAnchorService";
import { isTauriRuntime } from "@/services/db";
import { CHINA_SUB_REGIONS, getRegionById } from "@/data/regions";
import {
  CURRENT_APP_VERSION,
  detectClientPlatform,
  getMirrorPrefix,
  runInAppUpdate,
  setMirrorPrefix,
  applyMirrorUrl
} from "@/services/updaterService";
import { loadFavorites, toggleFavoriteKey } from "@/services/webFallbackStore";
import type { GlobalSearchHit, KnowledgePackPayload } from "@/types/knowledgePack";

type TabId = "market" | "decoder" | "almanac" | "survival" | "profile";

interface PackManifestItem {
  id: string;
  filename: string;
  name: string;
  category: string;
  description: string;
  version: string;
  item_count: number;
  size_kb: number;
}

const TABS: Array<{ id: TabId; label: string; icon: string }> = [
  { id: "market", label: "行情电价", icon: "⚡" },
  { id: "decoder", label: "材质成分", icon: "🧪" },
  { id: "almanac", label: "节气物候", icon: "🌾" },
  { id: "survival", label: "应急生存", icon: "🧭" },
  { id: "profile", label: "知识与更新", icon: "📦" },
];

export function App() {
  const { mode, setUserPreference, preference } = useSurfaceMode();
  const [tab, setTab] = useState<TabId>("market");
  const [dataset, setDataset] = useState<AppDataset | null>(null);
  const [regionId, setRegionId] = useState<string>(() => localStorage.getItem("wanxiang_region_id") ?? "gd-prd");
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());

  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<GlobalSearchHit[]>([]);
  const [packManifest, setPackManifest] = useState<PackManifestItem[]>([]);
  const [selectedPacks, setSelectedPacks] = useState<string[]>([]);
  const [packStatus, setPackStatus] = useState("");
  const [importingPacks, setImportingPacks] = useState(false);

  const [mirrorInput, setMirrorInput] = useState(() => getMirrorPrefix());
  const [updateMsg, setUpdateMsg] = useState("");
  const [updatePct, setUpdatePct] = useState<number | undefined>(undefined);
  const [updating, setUpdating] = useState(false);
  const isComposingRef = useRef(false);

  const currentRegion = getRegionById(regionId);

  const reload = useCallback(async () => {
    const data = await loadAppDataset();
    setDataset(data);
  }, []);

  useEffect(() => {
    void reload();
    fetch("./packs/manifest.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((m) => {
        if (m?.packs) {
          setPackManifest(m.packs);
          setSelectedPacks(m.packs.map((x: PackManifestItem) => x.filename));
        }
      })
      .catch(() => {});
  }, [reload]);

  const handleRegionChange = (id: string) => {
    setRegionId(id);
    localStorage.setItem("wanxiang_region_id", id);
  };

  const handleTabChange = (nextTab: TabId) => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (doc.startViewTransition && !reduced) {
      doc.startViewTransition(() => setTab(nextTab));
    } else {
      setTab(nextTab);
    }
  };

  const runSearch = async (val: string) => {
    setQuery(val);
    if (!val.trim()) {
      setHits([]);
      return;
    }
    const res = await globalSearch(val);
    setHits(res);
  };

  const handleDownloadPacks = async (filenames: string[]) => {
    if (filenames.length === 0) return;
    setImportingPacks(true);
    setPackStatus(`正在下载并导入 ${filenames.length} 个知识包...`);
    let okCount = 0;
    try {
      for (const fname of filenames) {
        let res = await fetch(`./packs/${fname}`);
        if (!res.ok) {
          const remoteRaw = `https://kxsswd.github.io/wanxiang-life-toolkit/packs/${fname}`;
          res = await fetch(applyMirrorUrl(remoteRaw, mirrorInput));
        }
        if (!res.ok) throw new Error(`${fname} 下载失败 (HTTP ${res.status})`);
        const payload = (await res.json()) as KnowledgePackPayload;
        await importKnowledgePack(payload);
        okCount++;
      }
      await reload();
      setPackStatus(`成功导入 ${okCount} 个知识包，所有模块数据已刷新！`);
    } catch (err) {
      setPackStatus(`导入中断：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setImportingPacks(false);
    }
  };

  const handleLocalFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const payload = JSON.parse(await file.text()) as KnowledgePackPayload;
      const summary = await importKnowledgePack(payload);
      await reload();
      setPackStatus(`本地导入成功：${summary.packId} (v${summary.version})`);
    } catch (err) {
      setPackStatus(`本地导入失败：${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handleCheckUpdate = async () => {
    setUpdating(true);
    setUpdatePct(undefined);
    setUpdateMsg("正在连接更新服务器...");
    try {
      const res = await runInAppUpdate((msg, pct) => {
        setUpdateMsg(msg);
        if (pct !== undefined) setUpdatePct(pct);
      });
      setUpdateMsg(res.message);
    } catch (err) {
      setUpdateMsg(`检查更新失败：${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleExportBackup = () => {
    const backup = {
      exported_at: new Date().toISOString(),
      version: CURRENT_APP_VERSION,
      region_id: regionId,
      favorites,
      anchors: dataset?.anchors ?? [],
      custom_ev: localStorage.getItem("wanxiang_custom_ev_stations_v1") ?? "[]",
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `wanxiang-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleJumpHit = (h: GlobalSearchHit) => {
    if (h.module === "tariff") setTab("market");
    else if (h.module === "fabric" || h.module === "chemical") setTab("decoder");
    else if (h.module === "produce" || h.module === "regional") setTab("almanac");
    else setTab("survival");
    setHits([]);
  };

  const handleAddAnchor = async (a: NewPriceAnchor) => {
    await addPriceAnchor(a);
    await reload();
  };

  const handleDeleteAnchor = async (id: number) => {
    await deletePriceAnchor(id);
    await reload();
  };

  const platformName = detectClientPlatform();

  return (
    <div className="min-h-dvh pb-24 sm:pb-8 flex flex-col">
      <header className="sticky top-0 z-30 backdrop-blur-2xl bg-slate-950/65 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 flex items-center justify-center text-white font-bold shadow-lg shadow-sky-500/20">
              万
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">万象生活</h1>
              <p className="text-[11px] text-slate-300">
                v{CURRENT_APP_VERSION} · {isTauriRuntime() ? (platformName === "android" ? "Android 原生版" : "Windows 桌面版") : "iOS / 网页免签版"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 max-w-2xl justify-end">
            <select
              value={regionId}
              onChange={(e) => handleRegionChange(e.target.value)}
              aria-label="选择所在省份与省内区域"
              className="rounded-xl bg-slate-900/80 border border-white/15 px-2.5 py-2 text-xs text-sky-200 outline-none min-h-[40px]"
            >
              {CHINA_SUB_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  📍 {r.label}
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <input
                value={query}
                onCompositionStart={() => { isComposingRef.current = true; }}
                onCompositionEnd={(e) => {
                  isComposingRef.current = false;
                  void runSearch(e.currentTarget.value);
                }}
                onChange={(e) => {
                  const v = e.target.value;
                  setQuery(v);
                  if (!isComposingRef.current) void runSearch(v);
                }}
                placeholder="全局搜索：电价/油价/E211/天丝/地震..."
                aria-label="全局离线知识搜索"
                className="w-full rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-400 outline-none focus:border-sky-400 min-h-[40px]"
              />
              {hits.length > 0 && (
                <div role="listbox" className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-slate-950/95 border border-white/15 shadow-2xl max-h-80 overflow-y-auto z-50 divide-y divide-white/10">
                  {hits.map((h) => (
                    <button
                      key={`${h.module}-${h.record_id}`}
                      type="button"
                      onClick={() => handleJumpHit(h)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-white/10 transition flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-semibold text-white">{h.title}</div>
                        <div className="text-[11px] text-slate-300 line-clamp-1">{h.snippet}</div>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 shrink-0">{h.module}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <nav className="hidden sm:flex items-center gap-1.5" aria-label="主导航">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTabChange(t.id)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition min-h-[40px] ${
                  tab === t.id
                    ? "bg-sky-500/30 border border-sky-300/50 text-white"
                    : "text-slate-300 hover:bg-white/10 border border-transparent"
                }`}
              >
                {t.icon} {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5 space-y-5">
        {!dataset ? (
          <AdaptiveCard className="p-8 text-center text-sm text-slate-200">正在装载本地离线数据库...</AdaptiveCard>
        ) : (
          <>
            {tab === "market" && (
              <div className="space-y-5">
                <TouClockCard tariffs={dataset.tariffs} currentRegion={currentRegion} />
                <PriceAnchorBoard
                  quotes={dataset.quotes}
                  anchors={dataset.anchors}
                  currentRegion={currentRegion}
                  onAddAnchor={handleAddAnchor}
                  onDeleteAnchor={handleDeleteAnchor}
                />
              </div>
            )}

            {tab === "decoder" && (
              <div className="space-y-5">
                <FabricBlendCalculator fibers={dataset.fibers} />
                <ChemicalRedlineChecker ingredients={dataset.chemicals} incompatibilities={dataset.incompatibilities} />
              </div>
            )}

            {tab === "almanac" && (
              <AlmanacRegionalExplorer
                produce={dataset.produce}
                specialties={dataset.specialties}
                defaultZone={currentRegion.climateZone}
              />
            )}

            {tab === "survival" && (
              <SurvivalToolDeck guides={dataset.guides} manuals={dataset.manuals} />
            )}

            {tab === "profile" && (
              <div className="space-y-5">
                {/* 软件内自动更新卡片 */}
                <AdaptiveCard className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold text-white">软件内版本更新（v{CURRENT_APP_VERSION}）</h2>
                      <p className="text-xs text-slate-300">
                        {platformName === "windows"
                          ? "Windows 支持软件内签名下载与自动覆盖重启"
                          : platformName === "android"
                          ? "Android 支持软件内直接下载 APK 并拉起系统安装器（无需跳转浏览器）"
                          : "iOS 网页版支持 Service Worker 页面内热更新缓存"}
                      </p>
                    </div>
                    <AdaptiveButton onClick={handleCheckUpdate} disabled={updating}>
                      {updating ? "处理中..." : "检查并应用更新"}
                    </AdaptiveButton>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-300">国内下载加速前缀（可选）：</span>
                    <input
                      value={mirrorInput}
                      onChange={(e) => {
                        setMirrorInput(e.target.value);
                        setMirrorPrefix(e.target.value);
                      }}
                      placeholder="留空直连，或填如 https://gh-proxy.com/"
                      className="flex-1 min-w-[220px] rounded-xl bg-slate-900/70 border border-white/15 px-3 py-2 text-white"
                    />
                  </div>
                  {updateMsg && (
                    <div className="rounded-xl bg-sky-500/15 border border-sky-400/30 p-3 text-xs text-sky-100 space-y-1.5">
                      <div>{updateMsg}</div>
                      {updatePct !== undefined && (
                        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                          <div className="h-full bg-sky-400 transition-all" style={{ width: `${updatePct}%` }} />
                        </div>
                      )}
                    </div>
                  )}
                </AdaptiveCard>

                {/* 在线选择下载 JSON 知识包中心 */}
                <AdaptiveCard className="p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold text-white">JSON 知识包选择下载中心</h2>
                      <p className="text-xs text-slate-300">按需勾选下载官方全量离线资料包，或导入本地自定义 JSON</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <AdaptiveButton
                        onClick={() => handleDownloadPacks(selectedPacks)}
                        disabled={importingPacks || selectedPacks.length === 0}
                      >
                        {importingPacks ? "导入中..." : `下载并导入选中 (${selectedPacks.length})`}
                      </AdaptiveButton>
                      <label className="cursor-pointer inline-flex items-center px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-white hover:bg-white/20 min-h-[40px]">
                        从本地导入 .json
                        <input type="file" accept=".json,application/json" onChange={handleLocalFileImport} className="hidden" />
                      </label>
                    </div>
                  </div>

                  {packStatus && (
                    <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">
                      {packStatus}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {packManifest.map((item) => {
                      const checked = selectedPacks.includes(item.filename);
                      const installed = dataset.packs.some((p) => p.id === item.id);
                      return (
                        <label
                          key={item.id}
                          className={`rounded-xl border p-3 flex items-start gap-2.5 cursor-pointer transition ${
                            checked ? "bg-sky-500/15 border-sky-400/40" : "bg-white/5 border-white/10"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedPacks((prev) =>
                                e.target.checked ? [...prev, item.filename] : prev.filter((x) => x !== item.filename)
                              )
                            }
                            className="mt-1 w-4 h-4 accent-sky-400"
                          />
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-white">{item.name}</span>
                              <span className={`px-1.5 py-0.5 rounded text-[10px] ${installed ? "bg-emerald-500/25 text-emerald-200" : "bg-white/10 text-slate-300"}`}>
                                {installed ? "已装载" : `${item.size_kb} KB`}
                              </span>
                            </div>
                            <div className="text-slate-300">{item.description}</div>
                            <div className="text-[11px] text-slate-400">包含 {item.item_count} 条记录 · v{item.version}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </AdaptiveCard>

                {/* 渲染模式与个人数据备份 */}
                <AdaptiveCard className="p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-white">视觉省电模式与个人数据备份</h3>
                      <p className="text-xs text-slate-300">当前渲染模式：{mode}（可一键导出价格锚点与收藏站点备份）</p>
                    </div>
                    <AdaptiveButton onClick={handleExportBackup}>导出个人数据备份 (.json)</AdaptiveButton>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {(["auto", "webgl", "css-frost", "solid-eco"] as const).map((m) => (
                      <AdaptiveButton
                        key={m}
                        onClick={() => setUserPreference(m)}
                        className={preference === m ? "bg-sky-500/40 border-sky-300/60" : ""}
                      >
                        {m === "auto" ? "自动侦测" : m === "webgl" ? "WebGL 液态玻璃" : m === "css-frost" ? "CSS 磨砂省电" : "纯色极简零耗电"}
                      </AdaptiveButton>
                    ))}
                  </div>
                  {favorites.length > 0 && (
                    <div className="text-xs text-slate-300">
                      已收藏条目数：{favorites.length}
                      <button type="button" onClick={() => setFavorites(toggleFavoriteKey(favorites[0]))} className="ml-2 text-sky-300 underline">
                        管理
                      </button>
                    </div>
                  )}
                </AdaptiveCard>
              </div>
            )}
          </>
        )}
      </main>

      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-2xl bg-slate-950/85 border-t border-white/10 pb-safe px-2 py-1.5 flex justify-around" aria-label="移动端导航">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => handleTabChange(t.id)}
            className={`flex flex-col items-center justify-center px-3 py-1.5 rounded-xl text-[11px] min-h-[44px] min-w-[56px] ${
              tab === t.id ? "text-sky-300 bg-sky-500/20 font-semibold" : "text-slate-300"
            }`}
          >
            <span className="text-base">{t.icon}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
