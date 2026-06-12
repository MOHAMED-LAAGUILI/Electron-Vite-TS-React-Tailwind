import { systemPreferences } from "electron";
import log from "electron-log";

const logger = log.scope("APP");

export function Logger(info: unknown): void {
   logger.info({
      accentColor: systemPreferences.getAccentColor(),
      aeroGlass: systemPreferences.isAeroGlassEnabled(),
      animationSettings: systemPreferences.getAnimationSettings(),
      cameraAccess: systemPreferences.getMediaAccessStatus("camera"),
      message: info,
      timestamp: new Date().toISOString().replace("T", " ").replace("Z", ""),
   });
}
