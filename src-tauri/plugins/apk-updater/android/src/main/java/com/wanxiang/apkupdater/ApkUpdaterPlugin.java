package com.wanxiang.apkupdater;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import app.tauri.annotation.Command;
import app.tauri.annotation.InvokeArg;
import app.tauri.annotation.TauriPlugin;
import app.tauri.plugin.Invoke;
import app.tauri.plugin.JSObject;
import app.tauri.plugin.Plugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@TauriPlugin
public class ApkUpdaterPlugin extends Plugin {

    @InvokeArg
    public static class DownloadApkArgs {
        public String url;
    }

    private final Activity activity;

    public ApkUpdaterPlugin(Activity activity) {
        super(activity);
        this.activity = activity;
    }

    @Command
    public void downloadAndInstallApk(Invoke invoke) {
        DownloadApkArgs args;
        try {
            args = invoke.parseArgs(DownloadApkArgs.class);
        } catch (Exception e) {
            invoke.reject("参数解析失败: " + e.getMessage());
            return;
        }

        if (args == null || args.url == null || args.url.trim().isEmpty()) {
            invoke.reject("缺少 APK 下载地址");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !activity.getPackageManager().canRequestPackageInstalls()) {
            Intent intent = new Intent(
                    Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                    Uri.parse("package:" + activity.getPackageName())
            );
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            activity.startActivity(intent);
            JSObject res = new JSObject();
            res.put("status", "needs_permission");
            res.put("message", "请在系统设置中允许安装未知应用后，再次点击安装更新。");
            invoke.resolve(res);
            return;
        }

        final String initialUrl = args.url;
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                File updatesDir = new File(activity.getCacheDir(), "apk_updates");
                if (!updatesDir.exists()) {
                    updatesDir.mkdirs();
                }
                File apkFile = new File(updatesDir, "wanxiang-update.apk");
                if (apkFile.exists()) {
                    apkFile.delete();
                }

                String currentUrl = initialUrl;
                int redirects = 0;
                while (true) {
                    conn = (HttpURLConnection) new URL(currentUrl).openConnection();
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(20000);
                    conn.setReadTimeout(30000);
                    conn.setRequestProperty("User-Agent", "Wanxiang-Life-Toolkit-Updater");
                    int code = conn.getResponseCode();
                    if (code >= 300 && code < 400) {
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null) break;
                        currentUrl = new URL(new URL(currentUrl), loc).toString();
                        redirects++;
                        if (redirects > 6) {
                            throw new RuntimeException("Too many redirects");
                        }
                    } else {
                        break;
                    }
                }

                int code = conn.getResponseCode();
                if (code < 200 || code >= 300) {
                    throw new RuntimeException("HTTP " + code);
                }

                long totalBytes = conn.getContentLengthLong();
                long downloadedBytes = 0L;
                int lastPct = -1;

                try (InputStream input = conn.getInputStream();
                     FileOutputStream output = new FileOutputStream(apkFile)) {
                    byte[] buffer = new byte[16384];
                    int read;
                    while ((read = input.read(buffer)) > 0) {
                        output.write(buffer, 0, read);
                        downloadedBytes += read;
                        if (totalBytes > 0) {
                            int pct = (int) ((downloadedBytes * 100L) / totalBytes);
                            if (pct != lastPct && (pct % 5 == 0 || pct == 100)) {
                                lastPct = pct;
                                JSObject evt = new JSObject();
                                evt.put("progress", pct);
                                evt.put("downloaded", downloadedBytes);
                                evt.put("total", totalBytes);
                                trigger("apk-download-progress", evt);
                            }
                        }
                    }
                }
                conn.disconnect();

                Uri contentUri = ApkUpdaterFileProvider.getUriForFile(
                        activity,
                        activity.getPackageName() + ".apkupdater.fileprovider",
                        apkFile
                );

                Intent installIntent = new Intent(Intent.ACTION_VIEW);
                installIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
                installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.runOnUiThread(() -> activity.startActivity(installIntent));

                JSObject res = new JSObject();
                res.put("status", "installing");
                res.put("message", "安装包已下载完成，正在拉起系统安装器。");
                invoke.resolve(res);
            } catch (Exception e) {
                if (conn != null) conn.disconnect();
                invoke.reject("APK 下载或安装失败: " + e.getMessage());
            }
        }).start();
    }
}
