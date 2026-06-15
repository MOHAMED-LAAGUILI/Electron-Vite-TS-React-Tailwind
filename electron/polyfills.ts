import path from "node:path";
import { fileURLToPath } from "node:url";

// Provide __filename and __dirname for modules that expect CommonJS globals
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type GlobalWithFilename = typeof globalThis & { __filename?: string; __dirname?: string };
const g = global as unknown as GlobalWithFilename;
g.__filename = __filename;
g.__dirname = __dirname;
