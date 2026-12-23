import log from "electron-log/main";
import { PROVIDERS, type ProviderId } from "../../shared/chat";
import type { ProviderModels } from "../../shared/ipc";
import type { ChatFailure, ChatModel, ConnectInput } from "../../shared/schemas";
import { broadcast } from "../ipc/broadcast";
import { type ChatServer, chatProviderStore } from "../store/chat-provider-store";
import { checkOpenRouterKey, fetchModels, toFailure } from "./chat-api";

/** Tries the provider first, and saves it only if it works. Returns what is wrong otherwise. */
export async function connect({ key, provider, url }: ConnectInput): Promise<ChatFailure | null> {
   const server = await getNewServer({ key, provider, url });
   if (PROVIDERS[provider].key === "required" && !server.key) return "unauthorized";
   let models: string[];
   try {
      if (provider === "openrouter") await checkOpenRouterKey(server);
      models = await fetchModels(provider, server);
   } catch (error) {
      log.warn(`[chat] ${provider} is not connected`, error);
      return toFailure(error);
   }

   const { selected } = chatProviderStore.get();
   const keepsModel = selected?.provider === provider && models.includes(selected.model);
   const model = keepsModel ? selected.model : pickModel(models);
   if (!model) return "noModels";
   await chatProviderStore.save(provider, server);
   chatProviderStore.select({ model, provider });
   publish();
   return null;
}

export async function disconnect(provider: ProviderId): Promise<void> {
   const wasSelected = chatProviderStore.get().selected?.provider === provider;
   chatProviderStore.remove(provider);
   publish();
   if (!wasSelected) return;
   // Falls back to another provider that answers.
   const next = (await listModels()).find(({ models }) => models.length > 0);
   const model = next && pickModel(next.models);
   if (!model || chatProviderStore.get().selected) return;
   chatProviderStore.select({ model, provider: next.provider });
   publish();
}

export function selectModel(model: ChatModel): void {
   chatProviderStore.select(model);
   publish();
}

/** The models of every connected provider. One that does not answer has none. */
export async function listModels(): Promise<ProviderModels[]> {
   return Promise.all(
      chatProviderStore.get().connected.map(async ({ id }) => {
         try {
            const server = await chatProviderStore.getServer(id);
            return { models: server ? await fetchModels(id, server) : [], provider: id };
         } catch (error) {
            log.warn(`[chat] no models from ${id}`, error);
            return { models: [], provider: id };
         }
      })
   );
}

async function getNewServer({ key = "", provider, url }: ConnectInput): Promise<ChatServer> {
   const preset = PROVIDERS[provider];
   const newUrl = (preset.editableUrl && url) || preset.url;
   if (key) return { key, url: newUrl };
   // A stored key belongs to the server it was entered for.
   const current = await chatProviderStore.getServer(provider);
   const sameServer = current && new URL(current.url).origin === new URL(newUrl).origin;
   return { key: sameServer ? current.key : null, url: newUrl };
}

/** Lets the server choose if it can. Otherwise a fast model, whose free limits are usually the highest. */
function pickModel(models: string[]): string | undefined {
   return (
      models.find(model => model === "auto" || model === "openrouter/free") ??
      models.find(model => /flash-latest|flash|instant|small/.test(model)) ??
      models[0]
   );
}

function publish(): void {
   broadcast("chat:providers-changed", chatProviderStore.get());
}
