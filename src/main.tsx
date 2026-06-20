//import "ldrs/react/Ring2.css";
import "./index.css";

import React, { Suspense } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.tsx";
import Spinner from "./components/layout/Spinner.tsx";
import { TooltipProvider } from "./components/ui/tooltip.tsx";
import i18n from "./i18n";
import { NetworkProvider } from "./lib/network-context.tsx";
import ActivityBarPage from "./pages/ActivityBarPage.tsx";

const isActivityBar = window.location.hash.includes("activity-bar");

if (isActivityBar) {
   createRoot(document.getElementById("root")!).render(
      <React.StrictMode>
         <ActivityBarPage />
      </React.StrictMode>
   );
} else {
   // Listen for language changes from the Electron main/menu and update i18n
   if (window.translationAPI?.onLanguageChanged) {
      window.translationAPI.onLanguageChanged((lng: string) => {
         i18n.changeLanguage(lng);
      });
   }

   createRoot(document.getElementById("root")!).render(
      <React.StrictMode>
         <HashRouter>
            <NetworkProvider>
               <Suspense fallback={<Spinner />}>
                  <TooltipProvider>
                     <App />
                  </TooltipProvider>
               </Suspense>
            </NetworkProvider>
         </HashRouter>
      </React.StrictMode>
   );

   // Use contextBridge
   window.ipcRenderer.on("main-process-message", (_event, message) => {
      console.log(message);
   });
}
