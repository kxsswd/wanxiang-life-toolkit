import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export type SurfaceMode = "webgl" | "css-frost" | "solid-eco";

interface SurfaceModeContextValue {
  mode: SurfaceMode;
  effectiveMode: SurfaceMode;
  webgl2Supported: boolean;
  setMode: (mode: SurfaceMode) => void;
  toggleEcoMode: (enabled: boolean) => void;
}

const STORAGE_KEY = "wanxiang_surface_mode";

function detectWebGL2(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    return Boolean(gl);
  } catch {
    return false;
  }
}

const SurfaceModeContext = createContext<SurfaceModeContextValue | null>(null);

export function SurfaceModeProvider({ children }: { children: React.ReactNode }) {
  const webgl2Supported = useMemo(() => detectWebGL2(), []);

  const [mode, setModeState] = useState<SurfaceMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as SurfaceMode | null;
    if (saved === "webgl" || saved === "css-frost" || saved === "solid-eco") {
      return saved;
    }
    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return "solid-eco";
    return webgl2Supported ? "webgl" : "css-frost";
  });

  const effectiveMode: SurfaceMode =
    mode === "webgl" && !webgl2Supported ? "css-frost" : mode;

  const setMode = (next: SurfaceMode) => {
    setModeState(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  const toggleEcoMode = (enabled: boolean) => {
    setMode(enabled ? "solid-eco" : webgl2Supported ? "webgl" : "css-frost");
  };

  useEffect(() => {
    document.documentElement.dataset.surfaceMode = effectiveMode;
  }, [effectiveMode]);

  return (
    <SurfaceModeContext.Provider
      value={{ mode, effectiveMode, webgl2Supported, setMode, toggleEcoMode }}
    >
      {children}
    </SurfaceModeContext.Provider>
  );
}

export function useSurfaceMode() {
  const ctx = useContext(SurfaceModeContext);
  if (!ctx) {
    throw new Error("useSurfaceMode must be used within SurfaceModeProvider");
  }
  return ctx;
}
