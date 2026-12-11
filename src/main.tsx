import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { SurfaceModeProvider } from "@/context/SurfaceModeContext";
import "./index.css";

if (
  typeof window !== "undefined" &&
  "serviceWorker" in navigator &&
  !(window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <SurfaceModeProvider>
      <App />
    </SurfaceModeProvider>
  </React.StrictMode>
);
