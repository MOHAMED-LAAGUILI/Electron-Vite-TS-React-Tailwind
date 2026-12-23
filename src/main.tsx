import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import type { Settings } from "../shared/schemas";
import i18n, { initI18n } from "./lib/i18n";

/** The main process opens two windows on this page and tells them apart by the URL hash. */
const loadRoot = () => (window.location.hash === "#activity-bar" ? import("./app/activity-bar") : import("./app/app"));

/** src/index.css picks the primary color by this attribute. */
function applyPrimaryColor({ primaryColor }: Settings): void {
   document.documentElement.dataset.primary = primaryColor;
}

async function start(container: HTMLElement): Promise<void> {
   const [{ default: Root }, settings] = await Promise.all([loadRoot(), window.api.settings.get()]);
   applyPrimaryColor(settings);
   await initI18n(settings.language);
   window.api.settings.onChange(changed => {
      applyPrimaryColor(changed);
      void i18n.changeLanguage(changed.language);
   });

   createRoot(container).render(
      <StrictMode>
         <Root />
      </StrictMode>
   );
}

const container = document.getElementById("root");
if (!container) throw new Error("index.html has no #root element");
void start(container);
