package com.wanxiang.apkupdater

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

@InvokeArg
class DownloadApkArgs {
    lateinit var url: String
}

@TauriPlugin
class ApkUpdaterPlugin(private val activity: Activity) : Plugin(activity) {

    @Command
    fun downloadAndInstallApk(invoke: Invoke) {
        val args = invoke.parseArgs(DownloadApkArgs::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !activity.packageManager.canRequestPackageInstalls()) {
            val intent = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${activity.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity.startActivity(intent)
            val res = JSObject()
            res.put("status", "needs_permission")
            res.put("message", "请在系统设置中允许安装未知应用后，再次点击安装更新。")
            invoke.resolve(res)
            return
        }

        CoroutineScope(Dispatchers.IO).launch {
            try {
                val updatesDir = File(activity.cacheDir, "apk_updates")
                if (!updatesDir.exists()) updatesDir.mkdirs()
                val apkFile = File(updatesDir, "wanxiang-update.apk")
                if (apkFile.exists()) apkFile.delete()

                var currentUrl = args.url
                var conn: HttpURLConnection
                var redirects = 0
                while (true) {
                    conn = (URL(currentUrl).openConnection() as HttpURLConnection).apply {
                        instanceFollowRedirects = false
                        connectTimeout = 20000
                        readTimeout = 30000
                        setRequestProperty("User-Agent", "Wanxiang-Life-Toolkit-Updater")
                    }
                    val code = conn.responseCode
                    if (code in 300..399) {
                        val loc = conn.getHeaderField("Location") ?: break
                        conn.disconnect()
                        currentUrl = URL(URL(currentUrl), loc).toString()
                        redirects++
                        if (redirects > 6) throw RuntimeException("Too many redirects")
                    } else {
                        break
                    }
                }

                if (conn.responseCode !in 200..299) {
                    throw RuntimeException("HTTP ${conn.responseCode}")
                }

                val totalBytes = conn.contentLengthLong
                var downloadedBytes = 0L
                var lastPct = -1

                conn.inputStream.use { input ->
                    FileOutputStream(apkFile).use { output ->
                        val buffer = ByteArray(16384)
                        while (true) {
                            val read = input.read(buffer)
                            if (read <= 0) break
                            output.write(buffer, 0, read)
                            downloadedBytes += read
                            if (totalBytes > 0) {
                                val pct = ((downloadedBytes * 100) / totalBytes).toInt()
                                if (pct != lastPct && (pct % 5 == 0 || pct == 100)) {
                                    lastPct = pct
                                    val evt = JSObject()
                                    evt.put("progress", pct)
                                    evt.put("downloaded", downloadedBytes)
                                    evt.put("total", totalBytes)
                                    trigger("apk-download-progress", evt)
                                }
                            }
                        }
                    }
                }
                conn.disconnect()

                val contentUri = FileProvider.getUriForFile(
                    activity,
                    "${activity.packageName}.apkupdater.fileprovider",
                    apkFile
                )

                val installIntent = Intent(Intent.ACTION_VIEW).apply {
                    setDataAndType(contentUri, "application/vnd.android.package-archive")
                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                activity.startActivity(installIntent)

                val res = JSObject()
                res.put("status", "installing")
                res.put("message", "安装包已下载完成，正在拉起系统安装器。")
                invoke.resolve(res)
            } catch (e: Exception) {
                invoke.reject("APK 下载或安装失败: ${e.message}")
            }
        }
    }
}
