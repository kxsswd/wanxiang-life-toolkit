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
    compileOnly("com.fasterxml.jackson.core:jackson-core:2.18.2")
    compileOnly("com.fasterxml.jackson.core:jackson-databind:2.18.2")
    implementation(project(":tauri-android"))
}
