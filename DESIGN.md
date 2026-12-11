---
version: "alpha"
name: "Wanxiang Atmospheric Glass"
description: "Offline-first life toolkit visual system blending Atmospheric Glass depth, Liquid Glass refraction, and WCAG AA eco-mode readability."
colors:
  primary: "#0284c7"
  on-primary: "#ffffff"
  primary-container: "#e0f2fe"
  surface: "#f8fafc"
  surface-glass: "oklch(99% 0.004 240 / 0.72)"
  surface-dark: "#09090b"
  surface-glass-dark: "oklch(19% 0.01 250 / 0.74)"
  ink: "#0f172a"
  ink-muted: "#475569"
  ink-dark: "#f1f5f9"
  danger: "#dc2626"
  success: "#059669"
  warning: "#d97706"
typography:
  display:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
  heading:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "system-ui, -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  mono-metric:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.2
rounded:
  sm: "12px"
  md: "16px"
  lg: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
motion:
  tab-transition:
    duration: "220ms"
    timingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
  press-spring:
    duration: "120ms"
    timingFunction: "ease-out"
components:
  card-glass:
    backgroundColor: "{colors.surface-glass}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.pill}"
    padding: "10px 16px"
---

## Overview

**Wanxiang Atmospheric Glass** balances tactile glass depth with crisp, scannable utility. Every screen anchors on calm atmospheric gradients and frosted glass layers while guaranteeing instant legibility during high-urgency scenarios (electricity peak alerts, chemical redlines, and offline emergency guides).

## Colors

- **Primary (`#0284c7`)**: Atmospheric sky-blue reserved for active navigation tabs, primary save actions, and key focus rings.
- **Semantic Status**: Emerald (`#059669`) for off-peak valley power and in-season produce; Amber (`#d97706`) for peak pricing and care warnings; Crimson (`#dc2626`) strictly reserved for chemical fatality/emergency redlines.
- **Adaptive Surfaces**: Three-tier rendering (`webgl` → `css-frost` → `solid-eco`) preserves WCAG AA contrast (≥ 4.5:1) in every mode and color scheme.

## Typography

- Headings apply `text-wrap: balance` and body prose applies `text-wrap: pretty` to prevent awkward single-character orphans in Chinese and English.
- Numeric metrics (prices, electricity rates, countdowns, blend percentages) always use `tabular-nums` monospace styling to avoid layout jitter while ticking.

## Layout

- Mobile-first fluid layout (`min-h-dvh`) with iOS safe-area insets (`env(safe-area-inset-bottom)`), scaling cleanly from 380px iPhone Safari PWA to 1440px Windows desktop.
- Interactive touch targets maintain a minimum 44px hit height on mobile navigation and primary controls.

## Elevation & Depth

- Glass surfaces use dual-layer depth: translucent atmospheric fill + `backdrop-filter: blur(20px) saturate(165%)` + subtle 1px top specular rim highlight (`inset 0 1px 0`) rather than heavy dark drop shadows.

## Shapes

- Outer cards use `24px` (`rounded-3xl`), inner grouped panels use `16px` (`rounded-2xl`), and interactive actions/badges use full pills (`9999px`) for nested concentric harmony.

## Motion & Micro-interaction

- Module switching uses the native **View Transitions API** (`document.startViewTransition`) when available, and automatically disables non-essential motion when `prefers-reduced-motion: reduce` is enabled.

## Voice & Content Strategy

- Direct, actionable, zero fluff: lead with safety redlines first in emergency/tool cards, and convert raw numbers into immediate decisions (e.g., monthly savings, weighted cost, in-season status).

## Components

- **Adaptive Surfaces** → `@src/components/adaptive/AdaptiveGlass.tsx` — `card-glass`, `button-primary`
- **Market & Power** → `@src/modules/market/TouClockCard.tsx`, `@src/modules/market/PriceAnchorBoard.tsx`
- **Material & Chemical Decoder** → `@src/modules/decoder/FabricBlendCalculator.tsx`, `@src/modules/decoder/ChemicalRedlineChecker.tsx`
- **Almanac & Survival** → `@src/modules/almanac/AlmanacRegionalExplorer.tsx`, `@src/modules/survival/SurvivalToolDeck.tsx`

## Do's and Don'ts

- **Do** keep `scrollbar-gutter: stable` and `touch-action: manipulation` across interactive controls.
- **Do** guard Chinese IME input (`compositionstart`/`compositionend`) before firing live search queries.
- **Don't** stack more than one WebGL2 glass surface per list row; reserve WebGL2 for top-level shells and focal cards.
- **Don't** hide safety redlines behind accordions or low-contrast text.
