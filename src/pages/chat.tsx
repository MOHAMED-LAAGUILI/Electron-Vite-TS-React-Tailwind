import { Sparkle } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useParams } from "react-router";
import { useUser } from "@/app/session";
import { Composer } from "@/components/chat/composer";
import { ConnectionForm } from "@/components/chat/connection-form";
import { Answer, RetryButton, UserMessage } from "@/components/chat/message";
import { useChat, useChatConnection, useChats } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";

/** This close to the end, the page keeps following the answer. */
const FOLLOW_DISTANCE_PX = 60;

export default function ChatPage() {
   const { chatId } = useParams();
   return chatId ? (
      <Conversation
         key={chatId}
         id={chatId}
      />
   ) : (
      <NewChat />
   );
}

function NewChat() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const user = useUser();
   const connection = useChatConnection();
   if (!connection) return null;

   const send = (content: string) =>
      attempt(async () => {
         const id = await window.api.chat.send({ content });
         await navigate(`/chat/${id}`);
      });

   return (
      <div className="flex min-h-full animate-page-in flex-col justify-center px-8 pt-8 pb-28">
         <div className="mx-auto w-full max-w-2xl">
            <h1 className="mb-8 flex items-center justify-center gap-3 text-center font-heading text-3xl tracking-tight">
               <Sparkle
                  aria-hidden
                  className="size-7 shrink-0 fill-primary text-primary"
               />
               {t("chat.greeting", { name: user.name.split(" ")[0] })}
            </h1>
            {connection.hasKey ? (
               <Composer onSend={send} />
            ) : (
               <div className="mx-auto max-w-md rounded-2xl panel p-6">
                  <h2 className="font-semibold">{t("chat.connection.title")}</h2>
                  <p className="mt-1 mb-5 text-sm text-muted-foreground">{t("chat.connection.hint")}</p>
                  <ConnectionForm />
               </div>
            )}
         </div>
      </div>
   );
}

function Conversation({ id }: { id: string }) {
   const { t } = useTranslation();
   const chat = useChat(id);
   const title = useChats()?.find(summary => summary.id === id)?.title;
   const scroller = useRef<HTMLDivElement>(null);
   const following = useRef(true);
   const messages = chat?.messages;

   // biome-ignore lint/correctness/useExhaustiveDependencies: runs for every new piece of the answer
   useLayoutEffect(() => {
      if (following.current && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
   }, [messages]);

   if (chat === null)
      return (
         <Navigate
            to="/chat"
            replace
         />
      );
   if (!chat || !messages) return null;

   const retry = () => attempt(() => window.api.chat.retry(id));
   const last = messages.at(-1);

   return (
      <div className="flex h-full flex-col">
         <h1 className="shrink-0 truncate px-6 py-3 text-sm font-medium">{title}</h1>
         <div
            ref={scroller}
            className="min-h-0 flex-1 overflow-y-auto px-8 [scrollbar-gutter:stable_both-edges] [scrollbar-width:thin]"
            onScroll={({ currentTarget: { clientHeight, scrollHeight, scrollTop } }) => {
               following.current = scrollHeight - scrollTop - clientHeight < FOLLOW_DISTANCE_PX;
            }}
         >
            <div className="mx-auto max-w-2xl space-y-7 pt-4 pb-10">
               {messages.map(message =>
                  message.role === "user" ? (
                     <UserMessage
                        key={message.id}
                        content={message.content}
                     />
                  ) : (
                     <Answer
                        key={message.id}
                        message={message}
                        streaming={chat.streaming && message === last}
                        onRetry={message === last ? retry : undefined}
                     />
                  )
               )}
               {last?.role === "user" && !chat.streaming && <RetryButton onRetry={retry} />}
            </div>
         </div>
         <div className="shrink-0 px-8 pb-3">
            <div className="mx-auto max-w-2xl">
               <Composer
                  streaming={chat.streaming}
                  onStop={() => attempt(() => window.api.chat.stop(id))}
                  onSend={content => {
                     following.current = true;
                     return attempt(() => window.api.chat.send({ chatId: id, content }));
                  }}
               />
               <p className="mt-2 text-center text-xs text-muted-foreground">{t("chat.disclaimer")}</p>
            </div>
            <p
               role="status"
               className="sr-only"
            >
               {chat.streaming && t("chat.answering")}
            </p>
         </div>
      </div>
   );
}
