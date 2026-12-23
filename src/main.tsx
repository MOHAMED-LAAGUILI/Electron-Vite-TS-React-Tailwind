import "./index.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import i18n, { initI18n } from "./lib/i18n";

/** The main process opens two windows on this page and tells them apart by the URL hash. */
const loadRoot = () => (window.location.hash === "#activity-bar" ? import("./app/activity-bar") : import("./app/app"));

async function start(container: HTMLElement): Promise<void> {
   const [{ default: Root }, { language }] = await Promise.all([loadRoot(), window.api.settings.get()]);
   await initI18n(language);
   window.api.settings.onChange(settings => void i18n.changeLanguage(settings.language));

   createRoot(container).render(
      <StrictMode>
         <Root />
      </StrictMode>
   );
}

const container = document.getElementById("root");
if (!container) throw new Error("index.html has no #root element");
void start(container);
