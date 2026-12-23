import { safeStorage } from "electron";
import Store from "electron-store";
import { z } from "zod";
import { PROVIDER_IDS, PROVIDERS, type ProviderId } from "../../shared/chat";
import type { ChatProviders } from "../../shared/ipc";
import { type ChatModel, chatModelSchema, chatUrlSchema } from "../../shared/schemas";

export interface ChatServer {
   key: string | null;
   url: string;
}

const entrySchema = z.object({ encryptedKey: z.string().optional(), url: chatUrlSchema });
type Entry = z.infer<typeof entrySchema>;

const store = new Store<{ providers: Partial<Record<ProviderId, unknown>>; selected?: unknown }>({
   defaults: { providers: {} },
   name: "chat-providers",
});

function readEntry(id: ProviderId): Entry | undefined {
   return entrySchema.safeParse(store.get("providers")[id]).data;
}

function getUrl(id: ProviderId, entry: Entry): string {
   return PROVIDERS[id].editableUrl ? entry.url : PROVIDERS[id].url;
}

export const chatProviderStore = {
   get(): ChatProviders {
      const connected = PROVIDER_IDS.flatMap(id => {
         const entry = readEntry(id);
         return entry ? { hasKey: !!entry.encryptedKey, id, url: getUrl(id, entry) } : [];
      });
      const selected = chatModelSchema.safeParse(store.get("selected")).data;
      return { connected, selected: selected && connected.some(({ id }) => id === selected.provider) ? selected : null };
   },
   /** Null if the provider is not connected. The key is null as well when this user account can no longer decrypt it. */
   async getServer(id: ProviderId): Promise<ChatServer | null> {
      const entry = readEntry(id);
      if (!entry) return null;
      const url = getUrl(id, entry);
      if (!entry.encryptedKey) return { key: null, url };
      try {
         return { key: (await safeStorage.decryptStringAsync(Buffer.from(entry.encryptedKey, "base64"))).result, url };
      } catch {
         return { key: null, url };
      }
   },
   remove(id: ProviderId): void {
      const { [id]: _removed, ...others } = store.get("providers");
      store.set("providers", others);
   },
   async save(id: ProviderId, { key, url }: ChatServer): Promise<void> {
      const encryptedKey = key ? (await safeStorage.encryptStringAsync(key)).toString("base64") : undefined;
      store.set("providers", { ...store.get("providers"), [id]: { url, ...(encryptedKey && { encryptedKey }) } });
   },
   select(model: ChatModel): void {
      store.set("selected", model);
   },
};
