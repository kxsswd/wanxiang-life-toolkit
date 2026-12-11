# 万象生活 (Wanxiang Life Toolkit)

离线优先的跨平台多功能生活工具，基于 **Tauri v2 + React 19 + Tailwind CSS v4 + SQLite** 构建。

## 快速开始

```bash
npm install
# 可选：拉取完整 WebGL2 液态玻璃组件替换默认轻量存根
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/liquid-glass.json
npm run tauri dev
```

## 推送标签自动打包多平台安装包

```bash
git add .
git commit -m "feat: initial Wanxiang Life Toolkit"
git push origin main
git tag v0.1.0
git push origin v0.1.0
```
