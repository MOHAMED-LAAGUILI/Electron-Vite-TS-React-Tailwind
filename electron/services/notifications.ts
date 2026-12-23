import { Notification } from "electron";
import { APP_INFO } from "../../shared/app-info";
import { publicFile } from "../core/paths";
import { showMainWindow } from "../windows/main-window";

// Keeps shown notifications alive: a garbage-collected one never fires its click event.
const active = new Set<Notification>();

/** Shows a notification; a click opens the app unless told otherwise. Returns false when the operating system does not support notifications. */
export function notify(body: string, onClick: () => void = showMainWindow): boolean {
   if (!Notification.isSupported()) return false;

   const notification = new Notification({ body, icon: publicFile("icons", "256x256.png"), title: APP_INFO.name });
   active.add(notification);
   notification.on("click", onClick);
   notification.on("close", () => active.delete(notification));
   notification.show();
   return true;
}
