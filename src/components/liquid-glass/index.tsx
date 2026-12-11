import React from "react";

export function GlassCard({
  live: _live,
  className = "",
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement> & { live?: boolean }) {
  return (
    <div className={`rounded-3xl surface-css-frost ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function GlassButton({
  material = "clear",
  className = "",
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { material?: "clear" | "tinted" }) {
  const base =
    material === "tinted"
      ? "bg-sky-600 text-white hover:bg-sky-700"
      : "surface-css-frost text-slate-900 dark:text-slate-100 hover:opacity-90";
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition active:scale-[0.98] disabled:opacity-50 ${base} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
