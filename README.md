# 万象生活 · Wanxiang Life Toolkit

<p align="center">
  <strong>离线优先 · 零广告 · 跨平台多功能生活工具</strong><br/>
  <sub>支持 Windows 桌面端 · Android 客户端 · iOS 免签网页版 (PWA)</sub>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-v1.0.0-0ea5e9?style=flat-square" alt="Version" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20Android%20%7C%20iOS%20PWA-10b981?style=flat-square" alt="Platforms" />
  <img src="https://img.shields.io/badge/stack-Tauri%20v2%20%2B%20React%2019-6366f1?style=flat-square" alt="Tech Stack" />
  <img src="https://img.shields.io/badge/license-MIT-slate?style=flat-square" alt="License" />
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

## 下载与使用（v1.0.0）

前往仓库右侧 [**Releases**](../../releases) 页面下载对应平台产物：

| 平台 | 产物格式 | 使用方式 |
| :--- | :--- | :--- |
| **Windows** | `.exe` / `.msi` | 下载安装包直接安装运行，数据本地 SQLite 离线存储。 |
| **Android** | `.apk` | 下载 APK 安装包直接安装（支持 ARM64 现代机型）。 |
| **iOS (免签版)** | `ios-web-pwa.zip` 或 GitHub Pages | **无需企业签名或越狱**：用 iPhone **Safari** 打开网页版地址，点击底部分享按钮 → **「添加到主屏幕」**，即可获得全屏、离线可用的类原生体验。 |

> **如何一键开启 iOS 免签网页版在线地址？**  
> 在仓库 `Settings → Pages` 中将 `Source` 设为 **GitHub Actions**，推送 `v1.0.0` 标签或手动运行工作流后，GitHub 会自动部署网页版并生成 `https://<你的用户名>.github.io/wanxiang-life-toolkit/` 专属链接。

---

## 视觉设计与省电降级

UI 参考 [`bilalgursen/liquid-glass`](https://github.com/bilalgursen/liquid-glass) 的玻璃拟态设计语言，并内置三级自适应渲染引擎：**液态玻璃 (WebGL2) → 轻量毛玻璃 (CSS) → 纯色省电/应急模式**，在低电量或不支持 WebGL2 的设备上自动无感降级。

---

## 本地开发与发版

```bash
# 1. 安装依赖
npm install

# 2. (可选) 拉取完整 WebGL2 Liquid Glass 组件替换轻量存根
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/liquid-glass.json

# 3. 启动桌面端开发调试 / 启动网页版预览
npm run tauri dev
npm run dev
```

推送版本标签即可自动触发 **Windows + Android + iOS PWA** 三端构建并生成 Release：

```bash
git tag v1.0.0
git push origin v1.0.0
```
