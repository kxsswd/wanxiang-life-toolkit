plugins {
    id("com.android.library")
}

android {
    namespace = "com.wanxiang.apkupdater"
    compileSdk = 36

    defaultConfig {
        minSdk = 24
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.core:core:1.13.1")
    implementation(project(":tauri-android"))
}
