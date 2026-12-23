import path from "node:path";
import { pathToFileURL } from "node:url";
import { net, protocol } from "electron";
import { RENDERER_DIR } from "./paths";

const SCHEME = "app";
export const APP_ORIGIN = `${SCHEME}://renderer`;

/** Resolves a request path inside `root`, or returns null when it would escape it. */
export function resolveInside(root: string, pathname: string): string | null {
   const file = path.resolve(root, `.${path.posix.normalize(`/${decodeURIComponent(pathname)}`)}`);
   const relative = path.relative(root, file);
   return relative.startsWith("..") || path.isAbsolute(relative) ? null : file;
}

/** Must run before the app is ready. */
export function registerAppScheme(): void {
   protocol.registerSchemesAsPrivileged([{ privileges: { secure: true, standard: true, supportFetchAPI: true }, scheme: SCHEME }]);
}

/** Serves the built renderer from app://, so that it has a real origin and needs no file:// access. */
export function handleAppScheme(): void {
   protocol.handle(SCHEME, request => {
      const { host, pathname } = new URL(request.url);
      const file = host === "renderer" ? resolveInside(RENDERER_DIR, pathname) : null;
      return file ? net.fetch(pathToFileURL(file).href) : new Response("Not found", { status: 404 });
   });
}
