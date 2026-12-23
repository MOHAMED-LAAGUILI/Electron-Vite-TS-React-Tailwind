import { safeStorage } from "electron";
import Store from "electron-store";
import { DEFAULT_CHAT_URL } from "../../shared/chat";
import type { ChatConnection } from "../../shared/ipc";
import { type ChatConnectionPatch, chatConnectionPatchSchema } from "../../shared/schemas";

const store = new Store<Record<string, unknown>>({ name: "chat-connection" });
const { model, url } = chatConnectionPatchSchema.shape;

function get(): ChatConnection {
   return {
      hasKey: typeof store.get("encryptedKey") === "string",
      model: model.safeParse(store.get("model")).data ?? "auto",
      url: url.safeParse(store.get("url")).data ?? DEFAULT_CHAT_URL,
   };
}

export const chatConnectionStore = {
   get,
   /** Null without a key, or when this user account can no longer decrypt it. */
   async getKey(): Promise<string | null> {
      const encrypted = store.get("encryptedKey");
      if (typeof encrypted !== "string") return null;
      try {
         return (await safeStorage.decryptStringAsync(Buffer.from(encrypted, "base64"))).result;
      } catch {
         return null;
      }
   },
   async update({ key, ...patch }: ChatConnectionPatch): Promise<void> {
      // Encrypted before anything is saved, so that a failure changes nothing.
      const encryptedKey = key && (await safeStorage.encryptStringAsync(key)).toString("base64");
      // The key and the model belong to the server they were chosen for.
      if (patch.url && new URL(patch.url).origin !== new URL(get().url).origin) store.clear();
      store.set({ ...patch, ...(encryptedKey && { encryptedKey }) });
   },
};
