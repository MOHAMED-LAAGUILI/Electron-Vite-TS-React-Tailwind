import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { app, dialog } from "electron";
import type { ImageData } from "../../shared/ipc";
import i18n from "../core/i18n";
import { getMainWindow } from "../windows/main-window";

const MIME_TYPES: Record<string, string> = {
   gif: "image/gif",
   jpeg: "image/jpeg",
   jpg: "image/jpeg",
   png: "image/png",
   webp: "image/webp",
};

/** Kept here so that saving never writes bytes supplied by the renderer. */
let current: { bytes: Buffer; extension: string } | null = null;

function setCurrent(bytes: Buffer, extension: string): ImageData {
   current = { bytes, extension };
   return { bytes: new Uint8Array(bytes), mimeType: MIME_TYPES[extension] ?? "image/png" };
}

function timestampedName(date: Date, extension: string): string {
   const pad = (value: number) => String(value).padStart(2, "0");
   const day = [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
   const time = [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join("-");
   return `screenshot-${day}_${time}.${extension}`;
}

export async function capture(): Promise<ImageData> {
   const window = getMainWindow();
   if (!window) throw new Error("There is no window to capture");
   return setCurrent((await window.webContents.capturePage()).toPNG(), "png");
}

/** Resolves to null when the user cancels. */
export async function pick(): Promise<ImageData | null> {
   const { filePaths } = await dialog.showOpenDialog({
      filters: [{ extensions: Object.keys(MIME_TYPES), name: i18n.t("image.fileType") }],
      properties: ["openFile"],
   });
   const [file] = filePaths;
   if (!file) return null;

   const extension = path.extname(file).slice(1).toLowerCase();
   if (!(extension in MIME_TYPES)) throw new Error(`Unsupported image type: ${extension}`);
   return setCurrent(await readFile(file), extension);
}

/** Resolves to the saved path, or to null when the user cancels. */
export async function save(): Promise<string | null> {
   if (!current) throw new Error("There is no image to save");
   const { bytes, extension } = current;

   const { filePath } = await dialog.showSaveDialog({
      defaultPath: path.join(app.getPath("downloads"), timestampedName(new Date(), extension)),
      filters: [{ extensions: [extension], name: i18n.t("image.fileType") }],
   });
   if (!filePath) return null;

   await writeFile(filePath, bytes);
   return filePath;
}
