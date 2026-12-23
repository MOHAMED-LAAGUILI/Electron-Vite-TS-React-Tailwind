import { randomUUID } from "node:crypto";
import log from "electron-log/main";
import type { Chat } from "../../shared/ipc";
import type { ChatInput, ChatMessage } from "../../shared/schemas";
import { broadcast } from "../ipc/broadcast";
import { chatConnectionStore } from "../store/chat-connection-store";
import { chatStore } from "../store/chat-store";
import { ChatApiError, fetchModels, streamAnswer } from "./chat-api";

/** Often enough to look live, without redrawing the page for every word. */
const UPDATE_INTERVAL_MS = 50;
const TITLE_LENGTH = 60;

/** The answers being written. They are saved once they end. */
const running = new Map<string, { abort: AbortController; chat: Chat }>();

export function getChat(id: string): Chat | null {
   const live = running.get(id);
   if (live) return live.chat;
   const chat = chatStore.get(id);
   return chat ? { id, messages: chat.messages, streaming: false } : null;
}

/** Saves the message, in a new chat if none is given, and starts the answer. Returns the id of the chat. */
export function sendMessage({ chatId, content }: ChatInput): string {
   const message: ChatMessage = { content, id: randomUUID(), role: "user" };
   if (chatId) {
      const messages = [...getIdleMessages(chatId), message];
      chatStore.setMessages(chatId, messages);
      void answer(chatId, messages);
      return chatId;
   }
   const id = randomUUID();
   const title = content.replace(/\s+/g, " ");
   chatStore.add({
      id,
      messages: [message],
      title: title.length > TITLE_LENGTH ? `${title.slice(0, TITLE_LENGTH).trimEnd()}…` : title,
      updatedAt: new Date().toISOString(),
   });
   void answer(id, [message]);
   return id;
}

/** Replaces the last answer, or writes the one that is missing. */
export function retryAnswer(id: string): void {
   const messages = getIdleMessages(id);
   const question = messages.findLastIndex(({ role }) => role === "user");
   void answer(id, messages.slice(0, question + 1));
}

export function stopAnswer(id: string): void {
   running.get(id)?.abort.abort();
}

export function renameChat(id: string, title: string): void {
   chatStore.rename(id, title);
   publishList();
}

export function removeChat(id: string): void {
   stopAnswer(id);
   chatStore.remove(id);
   publishList();
}

export async function listModels(): Promise<string[]> {
   const key = await chatConnectionStore.getKey();
   return key ? fetchModels(chatConnectionStore.get().url, key) : [];
}

function getIdleMessages(id: string): ChatMessage[] {
   const chat = getChat(id);
   if (!chat || chat.streaming) throw new Error("The chat is gone or still being answered");
   return chat.messages;
}

function publishList(): void {
   broadcast("chat:list-changed", chatStore.list());
}

async function answer(id: string, messages: ChatMessage[]): Promise<void> {
   const abort = new AbortController();
   const reply: ChatMessage = { content: "", id: randomUUID(), role: "assistant" };
   const publish = (streaming: boolean) => {
      const chat = { id, messages: [...messages, { ...reply }], streaming };
      if (streaming) running.set(id, { abort, chat });
      broadcast("chat:changed", chat);
   };
   publish(true);
   publishList();

   try {
      const { model, url } = chatConnectionStore.get();
      const key = await chatConnectionStore.getKey();
      if (!key) throw new ChatApiError("unauthorized");
      let publishedAt = 0;
      for await (const text of streamAnswer({ key, messages, model, signal: abort.signal, url })) {
         reply.content += text;
         if (Date.now() - publishedAt >= UPDATE_INTERVAL_MS) {
            publish(true);
            publishedAt = Date.now();
         }
      }
      if (!reply.content && !abort.signal.aborted) throw new ChatApiError("other", "The answer was empty");
   } catch (error) {
      if (!abort.signal.aborted) {
         log.error("[chat] no answer", error);
         reply.failure = error instanceof ChatApiError ? error.failure : "other";
      }
   }

   running.delete(id);
   // Stopped before the first word: there is nothing to keep.
   const final = reply.content || reply.failure ? [...messages, reply] : messages;
   chatStore.setMessages(id, final);
   broadcast("chat:changed", { id, messages: final, streaming: false });
   publishList();
}
