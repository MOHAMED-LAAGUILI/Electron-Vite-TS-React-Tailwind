import { app } from "electron";
import { showNotification } from "./notification";
import { getMainWindow } from "./window-manager";

export const startProgressBar = (
   INCREMENT = 0.03,
   INTERVAL_DELAY = 100,
   MODE: "none" | "normal" | "indeterminate" | "error" | "paused" = "none"
) => {
   showNotification("Starting progress bar demo...");
   let c = 0;
   const progressInterval = setInterval(() => {
      // update progress bar to next value
      // values between 0 and 1 will show progress, >1 will show indeterminate or stick at 100%
      getMainWindow()?.setProgressBar(c, {
         mode: MODE, // "normal", "indeterminate", "error", "paused"
      });

      // increment or reset progress bar
      if (c < 2) {
         c += INCREMENT;
      } else {
         c = -INCREMENT * 5; // reset to a bit less than 0 to show reset state
      }
   }, INTERVAL_DELAY);

   // before the app is terminated, clear both timers
   app.on("before-quit", () => {
      clearInterval(progressInterval);
   });
};
