import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { SurfaceModeProvider } from "@/context/SurfaceModeContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <SurfaceModeProvider>
      <App />
    </SurfaceModeProvider>
  </React.StrictMode>
);
