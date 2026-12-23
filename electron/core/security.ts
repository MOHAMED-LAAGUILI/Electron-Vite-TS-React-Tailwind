import { app, session, shell } from "electron";
import { APP_ORIGIN } from "./app-protocol";
import { DEV_SERVER_URL } from "./paths";

const CLIPBOARD_WRITE = "clipboard-sanitized-write";

/** True only for pages this app ships itself. */
export function isTrustedUrl(url: string): boolean {
   if (!URL.canParse(url)) return false;
   const { host, protocol } = new URL(url);
   const trusted = new URL(DEV_SERVER_URL ?? APP_ORIGIN);
   return protocol === trusted.protocol && host === trusted.host;
}

export function openExternal(url: string): void {
   if (URL.canParse(url) && new URL(url).protocol === "https:") void shell.openExternal(url);
}

/** Applies to every window: no foreign pages, no popups, no webviews and no device permissions. Only copying text is allowed. */
export function hardenApp(): void {
   app.on("web-contents-created", (_event, contents) => {
      contents.on("will-navigate", event => {
         if (!isTrustedUrl(event.url)) event.preventDefault();
      });
      contents.on("will-attach-webview", event => event.preventDefault());
      contents.setWindowOpenHandler(({ url }) => {
         openExternal(url);
         return { action: "deny" };
      });
   });
   session.defaultSession.setPermissionRequestHandler((_contents, permission, callback) => callback(permission === CLIPBOARD_WRITE));
   session.defaultSession.setPermissionCheckHandler((_contents, permission) => permission === CLIPBOARD_WRITE);
}
