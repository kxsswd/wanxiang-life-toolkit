use serde::{Deserialize, Serialize};
#[cfg(target_os = "android")]
use tauri::plugin::PluginHandle;
#[cfg(target_os = "android")]
use tauri::Manager;
use tauri::{
    plugin::{Builder, TauriPlugin},
    Runtime,
};

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallApkArgs {
    pub url: String,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstallApkResult {
    pub status: String,
    pub message: Option<String>,
}

#[cfg(target_os = "android")]
struct ApkUpdaterHandle<R: Runtime>(PluginHandle<R>);

#[tauri::command]
async fn download_and_install_apk<R: Runtime>(
    app: tauri::AppHandle<R>,
    url: String,
) -> Result<InstallApkResult, String> {
    #[cfg(target_os = "android")]
    {
        let handle = app.state::<ApkUpdaterHandle<R>>();
        return handle
            .0
            .run_mobile_plugin::<InstallApkResult>("downloadAndInstallApk", InstallApkArgs { url })
            .map_err(|e| e.to_string());
    }
    #[cfg(not(target_os = "android"))]
    {
        let _ = (app, url);
        Ok(InstallApkResult {
            status: "unsupported".into(),
            message: Some("APK installer is only available on Android.".into()),
        })
    }
}

pub fn init<R: Runtime>() -> TauriPlugin<R> {
    Builder::new("apk-updater")
        .invoke_handler(tauri::generate_handler![download_and_install_apk])
        .setup(|app, api| {
            #[cfg(target_os = "android")]
            {
                let handle = api
                    .register_android_plugin("com.wanxiang.apkupdater", "ApkUpdaterPlugin")?;
                app.manage(ApkUpdaterHandle(handle));
            }
            #[cfg(not(target_os = "android"))]
            {
                let _ = (app, api);
            }
            Ok(())
        })
        .build()
}
