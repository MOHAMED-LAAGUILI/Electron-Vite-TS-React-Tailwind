import fs from "node:fs";
import path from "node:path";
import { app, desktopCapturer, dialog, ipcMain } from "electron";
import { getMainWindow } from "../config/window-manager";

export function registerScreenShotIpcHandlers() {
   // Screen Capture
   ipcMain.handle("SCREENSHOT", async () => {
      // Try to get window sources first, then fallback to screen sources
      const sources = await desktopCapturer.getSources({
         thumbnailSize: { height: 1080, width: 1920 },
         types: ["window", "screen"],
      });

      // Prefer the app window if available
      const appWindow = sources.find(source => source.name === getMainWindow()?.getTitle());

      const chosen = appWindow || sources[0] || null;

      if (!chosen) return null;

      try {
         let thumb = chosen.thumbnail;
         // resize if possible
         if (thumb.isEmpty() && typeof thumb.resize === "function") {
            // if empty, attempt without resize
         } else if (typeof thumb.resize === "function") {
            thumb = thumb.resize({ height: 1080, width: 1920 });
         }

         // Ensure we return a proper PNG data URL
         const pngBuf = thumb.toPNG();
         const dataUrl = `data:image/png;base64,${pngBuf.toString("base64")}`;
         return dataUrl;
      } catch (err) {
         console.error("screenshot generation failed", err);
         return null;
      }
   });

   // Save Screen Capture
   ipcMain.handle("save-screenshot", async (_, data) => {
      if (typeof data !== "string" || !data.startsWith("data:image/")) {
         throw new Error("Invalid screenshot data");
      }
      const now = new Date();

      const timestamp =
         [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-") +
         "_" +
         [
            String(now.getHours()).padStart(2, "0"),
            String(now.getMinutes()).padStart(2, "0"),
            String(now.getSeconds()).padStart(2, "0"),
         ].join("-");

      const match = /^data:(image\/\w+);base64,(.+)$/.exec(data);
      if (!match) throw new Error("Invalid data URL");
      const mime = match[1];
      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, "base64");
      const ext = mime.split("/")[1] === "jpeg" ? "jpg" : mime.split("/")[1];
      const defaultPath = path.join(app.getPath("downloads"), `screenshot-${timestamp}.${ext}`);

      const { canceled, filePath } = await dialog.showSaveDialog({
         defaultPath,
         filters: [{ extensions: ["png"], name: "PNG Image" }],
         title: "Save Screenshot",
      });

      if (canceled || !filePath) {
         return null;
      }

      await fs.promises.writeFile(filePath, buffer);
      return filePath;
   });

   // Let user pick an image file and return a data URL
   ipcMain.handle("get-image-url", async () => {
      const { canceled, filePaths } = await dialog.showOpenDialog({
         filters: [{ extensions: ["png", "jpg", "jpeg", "gif", "webp"], name: "Images" }],
         properties: ["openFile"],
         title: "Select an image",
      });

      if (canceled || !filePaths || filePaths.length === 0) return null;

      const file = filePaths[0];
      try {
         const buffer = await fs.promises.readFile(file);
         const ext = path.extname(file).slice(1).toLowerCase();
         const mime = ext === "jpg" ? "image/jpeg" : `image/${ext}`;
         const dataUrl = `data:${mime};base64,${buffer.toString("base64")}`;
         return dataUrl;
      } catch (err) {
         console.error("get-image-url failed", err);
         return null;
      }
   });
}
