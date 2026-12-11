import React from "react";
import { GlassCard, GlassButton } from "@/components/liquid-glass";
import { useSurfaceMode } from "@/context/SurfaceModeContext";

interface AdaptiveCardProps extends React.HTMLAttributes<HTMLDivElement> {
  live?: boolean;
  children: React.ReactNode;
}

export function AdaptiveCard({
  live = false,
  className = "",
  children,
  ...rest
}: AdaptiveCardProps) {
  const { effectiveMode } = useSurfaceMode();

  if (effectiveMode === "webgl") {
    return (
      <GlassCard live={live} className={className} {...rest}>
        {children}
      </GlassCard>
    );
  }

  const fallbackClass =
    effectiveMode === "css-frost" ? "surface-css-frost" : "surface-solid-eco";

  return (
    <div className={`rounded-3xl p-4 transition-colors ${fallbackClass} ${className}`} {...rest}>
      {children}
    </div>
  );
}

interface AdaptiveButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  material?: "clear" | "tinted";
  children: React.ReactNode;
}

export function AdaptiveButton({
  material = "clear",
  className = "",
  children,
  ...rest
}: AdaptiveButtonProps) {
  const { effectiveMode } = useSurfaceMode();

  if (effectiveMode === "webgl") {
    return (
      <GlassButton material={material} className={className} {...rest}>
        {children}
      </GlassButton>
    );
  }

  const fallbackBase =
    material === "tinted"
      ? "bg-sky-600 text-white hover:bg-sky-700"
      : effectiveMode === "css-frost"
        ? "surface-css-frost text-slate-900 dark:text-slate-100 hover:opacity-90"
        : "surface-solid-eco text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-zinc-800";

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors active:scale-[0.98] disabled:opacity-50 ${fallbackBase} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
