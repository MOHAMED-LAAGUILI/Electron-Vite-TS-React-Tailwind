import { useCallback } from "react";
import type { Chat } from "../../shared/ipc";
import { useLiveValue } from "./use-live-value";

export const useChats = () => useLiveValue(window.api.chat.list, window.api.chat.onListChange);

export const useChatConnection = () => useLiveValue(window.api.chat.getConnection, window.api.chat.onConnectionChange);

/** One chat, including the answer being written. Null if it does not exist. Remount to show another one. */
export function useChat(id: string) {
   const load = useCallback(() => window.api.chat.get(id), [id]);
   const subscribe = useCallback(
      (listener: (chat: Chat | null) => void) =>
         window.api.chat.onChange(changed => {
            if (changed.id === id) listener(changed);
         }),
      [id]
   );
   return useLiveValue(load, subscribe);
}
