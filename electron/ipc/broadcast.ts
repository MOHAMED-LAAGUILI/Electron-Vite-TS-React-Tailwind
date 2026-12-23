import { BrowserWindow } from "electron";
import type { EventChannel, EventChannels } from "../../shared/ipc";

export function broadcast<C extends EventChannel>(channel: C, payload: EventChannels[C]): void {
   for (const window of BrowserWindow.getAllWindows()) window.webContents.send(channel, payload);
}
