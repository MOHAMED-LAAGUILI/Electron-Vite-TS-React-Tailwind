import Store from "electron-store";
import type { ChatSummary } from "../../shared/ipc";
import { type ChatMessage, type StoredChat, storedChatSchema } from "../../shared/schemas";

const store = new Store<{ chats: unknown[] }>({ defaults: { chats: [] }, name: "chats" });

function read(): StoredChat[] {
   return store.get("chats").flatMap(item => storedChatSchema.safeParse(item).data ?? []);
}

export const chatStore = {
   add(chat: StoredChat): void {
      store.set("chats", [...read(), chat]);
   },
   get(id: string): StoredChat | undefined {
      return read().find(chat => chat.id === id);
   },
   /** The most recently used chat comes first. */
   list(): ChatSummary[] {
      return read()
         .map(({ id, title, updatedAt }) => ({ id, title, updatedAt }))
         .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
   },
   remove(id: string): void {
      store.set(
         "chats",
         read().filter(chat => chat.id !== id)
      );
   },
   rename(id: string, title: string): void {
      store.set(
         "chats",
         read().map(chat => (chat.id === id ? { ...chat, title } : chat))
      );
   },
   /** Does nothing if the chat was removed in the meantime. */
   setMessages(id: string, messages: ChatMessage[]): void {
      store.set(
         "chats",
         read().map(chat => (chat.id === id ? { ...chat, messages, updatedAt: new Date().toISOString() } : chat))
      );
   },
};
