# 万象生活 · Wanxiang Life Toolkit

<p align="center">
  <strong>离线优先 · 零广告 · 跨平台多功能生活工具</strong><br/>
  <sub>支持 Windows 桌面端 · Android 客户端 · iOS 免签网页版 (PWA)</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-v1.0.1-0284c7?style=flat-square" alt="Version" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20Android%20%7C%20iOS%20PWA-059669?style=flat-square" alt="Platforms" />
  <img src="https://img.shields.io/badge/design-Atmospheric%20Glass%20%2B%20DESIGN.md-6366f1?style=flat-square" alt="Design" />
  <img src="https://img.shields.io/badge/license-MIT-slate?style=flat-square" alt="License" />
</p>

<p align="center">
  <a href="https://kxsswd.github.io/wanxiang-life-toolkit/"><strong>🌐 立即打开 iOS 免签网页版 (PWA)</strong></a> ·
  <a href="../../releases"><strong>📦 下载各平台安装包 (Releases)</strong></a> ·
  <a href="./DESIGN.md"><strong>🎨 查看 DESIGN.md 视觉规范</strong></a>
</p>

---

## 核心功能模块

1. **每日行情与峰谷电力管家**
   - **峰谷电价实时时钟**：支持居民阶梯与工商业分时电价配置，实时倒计时当前时段并内置大功率电器错峰省钱模拟器。
   - **行情与价格锚点账本**：覆盖当日金价、铜价、油价、虚拟币，支持多笔价格锚点录入，自动计算加权均价、浮盈亏与目标预警线。
2. **材质与化学成分解码器**
   - **布料混纺计算器**：支持电商营销商品名（天丝、莱卡、冰丝等）反查国标纤维，实时评估五维体感评分与最严洗涤禁忌。
   - **化学成分红线检测**：覆盖护肤浓度、膳食补剂、食品添加剂与居家消杀，提示起效阈值与安全上限，并内置高危混用警报（如 84 消毒液 + 洁厕灵）。
3. **二十四节气风物与产地溯源**
   - **节气应季菜篮子**：根据当前节气与四大气候带（华南/长江/华北/东北）物候偏移，推荐当季水果、蔬菜与海鲜及挑选口诀。
   - **地方风物三级产区**：区分地理标志核心产区、周边辐射产区与集散地，支持按省市与特产名双向检索及防伪避坑。
4. **100% 离线生存技能与工具手册**
   - **应急处置卡**：内置黄金处置窗口与顶部红线禁区置顶（如油锅起火禁泼水）。
   - **工具实操手册**：支持按症状反向检索，电工/五金类工具强制完成 PPE 安全确认后解锁标准步骤与规格表。

---

## 下载与使用（v1.0.1）

| 平台 | 获取方式 | 使用说明 |
| :--- | :--- | :--- |
| **Windows** | [Releases](../../releases) `.exe` / `.msi` | 下载安装即可使用，数据存储于本地 SQLite。 |
| **Android** | [Releases](../../releases) `.apk` | 下载 ARM64 安装包直接安装，离线可用。 |
| **iOS (免签版)** | [在线打开网页版](https://kxsswd.github.io/wanxiang-life-toolkit/) | 使用 iPhone **Safari** 打开链接 → 点击底部分享按钮 → **「添加到主屏幕」**，全屏免签、支持离线缓存。 |

---

## 在 GitHub 内一键发布新版本

无需在本地命令行手动打标签，直接通过 GitHub 网页即可发布新版本：

1. 打开仓库顶部 **Actions** → 左侧选择 **Release (Windows / Android / iOS Web)**。
2. 点击右侧 **Run workflow**，在 `release_version` 中填入新版本号（例如 `v1.0.1`），勾选是否立即公开发布，点击 **Run workflow**。
3. 流水线会自动打 Tag、并行构建 **Windows + Android + iOS Web PWA**、按 `.github/release.yml` 分类生成更新日志、上传全平台产物至 **Releases**，并同步刷新 GitHub Pages 网页版。

*(也同样支持本地推送标签 `git tag v1.0.1 && git push origin v1.0.1` 自动触发。)*

---

## 视觉设计与现代 Web 工程实践

- **规范化设计系统 (`DESIGN.md`)**：遵循 Google [`DESIGN.md`](https://github.com/google-labs-code/design.md) 规范，融合 **Atmospheric Glass** 与 [`bilalgursen/liquid-glass`](https://github.com/bilalgursen/liquid-glass) 玻璃层次，内置三级省电降级（`WebGL2` → `CSS 毛玻璃` → `纯色省电`）。
- **现代 Web 动效与无障碍优化**：采用原生 **View Transitions API** 模块转场、中文输入法防抖保护（IME-safe）、`env(safe-area-inset-bottom)` iOS 底部安全区适配、`min-h-dvh` 动态视口及 WCAG AA 焦点环与 44px 触控热区。

---

## 更新日志 (Changelog)

### v1.0.1
- **新增 GitHub 内一键发版**：支持在 Actions 页面直接输入版本号自动打 Tag、生成分类更新日志并发布三端产物（新增 `.github/release.yml`）。
- **引入 `DESIGN.md` 与 Atmospheric Glass 视觉升级**：建立机器可读设计规范文件，优化玻璃高光边框、暗黑对比度与无障碍焦点环。
- **现代 Web 与 iOS PWA 体验增强**：接入原生 View Transitions 模块切页动效、中文输入法组合防误触发搜索、`dvh` 与 iOS 底部安全区适配。
- **修复网页版白屏与兼容性**：固定 `vite.config.ts` 相对路径 `base: "./"`，并将 `@tauri-apps/plugin-sql` 改为按需动态导入，确保纯浏览器与 iOS Safari 零报错启动；工作流全面升级至 Node 24 原生 Actions。

### v1.0.0
- 首个三端统一版本，支持 Windows、Android 与免签 iOS Web PWA。
