# 万象生活 · Wanxiang Life Toolkit `v1.0.2`

<p align="left">
  <strong>纯离线优先 · 零广告 · 液态玻璃三端工具箱</strong><br />
  支持 <strong>Windows 桌面端</strong>、<strong>Android 移动端</strong> 与 <strong>iOS 免签网页版 (PWA)</strong>
</p>

[![Release](https://github.com/kxsswd/wanxiang-life-toolkit/actions/workflows/release.yml/badge.svg)](https://github.com/kxsswd/wanxiang-life-toolkit/actions/workflows/release.yml)

---

## v1.0.2 更新日志

1. **三端软件内更新（无需跳转浏览器）**：
   - **Windows**：接入 `tauri-plugin-updater` + `tauri-plugin-process`，配置签名密钥后支持软件内下载、校验并自动重启更新。
   - **Android**：新增原生 `apk-updater` 插件，软件内下载 APK 后通过 `FileProvider` 直接拉起系统安装器（不再跳转浏览器或手动翻找文件）。
   - **iOS Web PWA**：Service Worker 支持页面内一键更新缓存并自动重载；内置**国内 GitHub 镜像加速前缀**设置。
2. **全国 31 省区与省内区域细分联动**：顶栏新增全局地域选择器（涵盖广东珠三角/两翼、蒙西/蒙东电网、河北南网/冀北、川西高原/盆地、南北疆等细分），自动联动电价、油价、充电站与节气物候。
3. **7 大模块化 JSON 知识包选择下载中心**：新增 `public/packs/` 全量资料库，支持按需勾选在线下载或本地导入，以及个人锚点/收藏 JSON 一键备份。
4. **行情全面扩容**：补全 **92#/95#/98#/0#/-10#/-20# 成品油**、**国网 e 充电/特来电/星星/小桔/特斯拉超充**电价与**自定义充电站收藏**，以及 **BTC/ETH/SOL/BNB/XRP/DOGE/USDT** 主流币实时刷新与离线缓存。
5. **布料与成分库扩容**：扩展 15 大类 30+ 市面布料，新增 **GB 2760 食品添加剂（含 E 编码）**、**常见 OTC 药品成分与双硫仑/肝损伤联用红线**、**日化清洁与护肤活性成分**。
6. **24 节气 × 72 候完整物候**：补全全年 24 节气三候、应季果蔬海产、食俗养生与地标特产防伪。
7. **全场景应急生存手册**：覆盖 **行车涉水爆胎、居家燃气油锅、地震避险、野外失温蛇咬、海姆立克/CPR 急救** 与 **120/119/110/122** 热线置顶。

---

## 三端获取与使用方式

| 平台 | 形态 | 获取方式 |
| :--- | :--- | :--- |
| **iOS (免签网页版)** | Safari PWA | 访问 [GitHub Pages 在线版](https://kxsswd.github.io/wanxiang-life-toolkit/) → 底部分享 → **「添加到主屏幕」** |
| **Android** | `.apk` 安装包 | 前往 [Releases](https://github.com/kxsswd/wanxiang-life-toolkit/releases) 下载（v1.0.2 起支持软件内自动更新） |
| **Windows** | `.exe` / `.msi` | 前往 [Releases](https://github.com/kxsswd/wanxiang-life-toolkit/releases) 下载对应安装包 |

---

## 启用 Windows 软件内自动更新签名（只需配置一次）

在本地执行以下命令生成签名密钥对：

```bash
npx tauri signer generate -w ~/.tauri/wanxiang.key
```

将生成的私钥内容、`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` 密码以及 `.pub` 公钥内容分别写入 GitHub 仓库 **Settings → Secrets and variables → Actions** 中的：
- `TAURI_SIGNING_PRIVATE_KEY`
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`
- `TAURI_SIGNING_PUBLIC_KEY`

未配置以上密钥时，工作流仍会正常构建标准 Windows 安装包，不会阻塞发布。
