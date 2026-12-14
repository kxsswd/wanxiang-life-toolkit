import { isTauriRuntime } from "./db";

export const CURRENT_APP_VERSION = "1.0.2";
const VERSION_MANIFEST_URL = "https://github.com/kxsswd/wanxiang-life-toolkit/releases/latest/download/version.json";
const MIRROR_KEY = "wanxiang_github_mirror_prefix";

export interface RemoteVersionInfo {
  version: string;
  tag: string;
  published_at?: string;
  android_apk_url?: string;
  windows_installer_url?: string;
  notes?: string;
}

export function getMirrorPrefix(): string {
  return localStorage.getItem(MIRROR_KEY) ?? "";
}

export function setMirrorPrefix(prefix: string): void {
  localStorage.setItem(MIRROR_KEY, prefix.trim());
}

export function applyMirrorUrl(rawUrl: string, mirrorPrefix = getMirrorPrefix()): string {
  if (!mirrorPrefix) return rawUrl;
  const normalized = mirrorPrefix.endsWith("/") ? mirrorPrefix : `${mirrorPrefix}/`;
  return `${normalized}${rawUrl}`;
}

export function isNewerVersion(remote: string, current = CURRENT_APP_VERSION): boolean {
  const a = remote.replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  const b = current.replace(/^v/i, "").split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    if (diff > 0) return true;
    if (diff < 0) return false;
  }
  return false;
}

export function detectClientPlatform(): "windows" | "android" | "web" {
  if (!isTauriRuntime()) return "web";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("android")) return "android";
  return "windows";
}

export async function checkRemoteVersion(): Promise<RemoteVersionInfo | null> {
  const target = applyMirrorUrl(VERSION_MANIFEST_URL);
  const res = await fetch(target, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as RemoteVersionInfo;
}

export async function runInAppUpdate(
  onProgress: (msg: string, pct?: number) => void
): Promise<{ status: "updated" | "up_to_date" | "needs_permission" | "fallback"; message: string }> {
  const platform = detectClientPlatform();

  if (platform === "web") {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.update();
        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
          onProgress("正在应用新版本网页缓存...", 100);
          setTimeout(() => window.location.reload(), 600);
          return { status: "updated", message: "网页版新缓存已就绪，即将自动刷新。" };
        }
      }
    }
    return { status: "up_to_date", message: "当前 iOS/网页版已是最新缓存版本。" };
  }

  if (platform === "windows") {
    try {
      onProgress("正在检查 Windows 签名更新清单...");
      const { check } = await import("@tauri-apps/plugin-updater");
      const { relaunch } = await import("@tauri-apps/plugin-process");
      const update = await check();
      if (!update) {
        return { status: "up_to_date", message: `当前 v${CURRENT_APP_VERSION} 已是最新版本。` };
      }
      let downloaded = 0;
      let total = 0;
      await update.downloadAndInstall((event) => {
        if (event.event === "Started") {
          total = event.data.contentLength ?? 0;
          onProgress(`发现新版本 v${update.version}，开始下载...`, 5);
        } else if (event.event === "Progress") {
          downloaded += event.data.chunkLength;
          const pct = total > 0 ? Math.min(99, Math.round((downloaded / total) * 100)) : undefined;
          onProgress(`正在下载更新包 v${update.version}...`, pct);
        } else if (event.event === "Finished") {
          onProgress("下载完成，正在安装并重启...", 100);
        }
      });
      await relaunch();
      return { status: "updated", message: `已更新至 v${update.version}。` };
    } catch {
      const info = await checkRemoteVersion();
      if (!info || !isNewerVersion(info.version)) {
        return { status: "up_to_date", message: `当前 v${CURRENT_APP_VERSION} 已是最新版本。` };
      }
      return {
        status: "fallback",
        message: `检测到新版本 v${info.version}，但当前构建未配置自动更新签名密钥（请在仓库配置 TAURI_SIGNING_PRIVATE_KEY 后发版启用静默更新）。`
      };
    }
  }

  // Android: native FileProvider APK download & install
  onProgress("正在检查 Android 新版本...");
  const info = await checkRemoteVersion();
  if (!info || !isNewerVersion(info.version)) {
    return { status: "up_to_date", message: `当前 v${CURRENT_APP_VERSION} 已是最新版本。` };
  }
  if (!info.android_apk_url) {
    return { status: "fallback", message: `发现 v${info.version}，但发布清单中暂未包含 APK 下载地址。` };
  }

  const { invoke } = await import("@tauri-apps/api/core");
  const { listen } = await import("@tauri-apps/api/event");
  const unlisten = await listen<{ progress: number }>("apk-download-progress", (e) => {
    onProgress(`正在应用内下载 APK v${info.version} (${e.payload.progress}%)...`, e.payload.progress);
  });

  try {
    const apkUrl = applyMirrorUrl(info.android_apk_url);
    onProgress(`正在连接下载新版本 v${info.version}...`, 1);
    const result = await invoke<{ status: string; message?: string }>(
      "plugin:apk-updater|download_and_install_apk",
      { url: apkUrl }
    );
    if (result.status === "needs_permission") {
      return {
        status: "needs_permission",
        message: result.message ?? "请在系统设置中允许安装未知应用后再次点击更新。"
      };
    }
    return {
      status: "updated",
      message: result.message ?? `v${info.version} 下载完成，正在拉起系统安装器。`
    };
  } finally {
    unlisten();
  }
}
