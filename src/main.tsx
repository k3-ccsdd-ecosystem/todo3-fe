import { BrowserAgent } from "@newrelic/browser-agent/loaders/browser-agent";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import { newRelicApplicationId, newRelicLicenseKey } from "./config.ts";

// 計装: ビルド時の値がそろうときだけブラウザエージェントを初期化する（画面の描画の前）。
// 値が無いビルド（手元・E2E・CI）では初期化しない。
if (newRelicApplicationId && newRelicLicenseKey) {
  new BrowserAgent({
    info: { applicationID: newRelicApplicationId, licenseKey: newRelicLicenseKey },
  });
}

const root = document.getElementById("root");
if (!root) {
  throw new Error("index.html に #root が無い");
}
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
