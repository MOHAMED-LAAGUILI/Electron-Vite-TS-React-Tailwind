import { useEffect, useState } from "react";
import type { SystemInfo } from "../../shared/ipc";

const REFRESH_MS = 5000;

export function useSystemInfo(): SystemInfo | undefined {
   const [info, setInfo] = useState<SystemInfo>();

   useEffect(() => {
      let active = true;
      const refresh = async () => {
         // Nobody is looking while the window is hidden, so do not wake the main process.
         if (document.hidden) return;
         try {
            const next = await window.api.system.getInfo();
            if (active) setInfo(next);
         } catch (error) {
            console.error("Could not refresh system information", error);
         }
      };
      void refresh();
      const timer = setInterval(refresh, REFRESH_MS);
      return () => {
         active = false;
         clearInterval(timer);
      };
   }, []);

   return info;
}
