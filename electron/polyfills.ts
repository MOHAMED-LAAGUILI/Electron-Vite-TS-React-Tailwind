/* eslint-disable @typescript-eslint/no-explicit-any */
import path from "node:path";
import { fileURLToPath } from "node:url";

// Provide __filename and __dirname for modules that expect CommonJS globals
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

(global as any).__filename = __filename;
(global as any).__dirname = __dirname;

export {};
