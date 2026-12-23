import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useParams } from "react-router";
import { useUser } from "@/app/session";
import { Composer } from "@/components/chat/composer";
import { Answer, RetryButton, UserMessage } from "@/components/chat/message";
import { ProviderButton } from "@/components/chat/provider-button";
import { Spark } from "@/components/chat/spark";
import { useChat, useChatProviders, useChats } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";
import { PROVIDER_IDS, PROVIDERS } from "../../shared/chat";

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
   const providers = useChatProviders();
   if (!providers) return null;

   const send = (content: string) =>
      attempt(async () => {
         const id = await window.api.chat.send({ content });
         await navigate(`/chat/${id}`);
      });

   return (
      <div className="flex min-h-full animate-page-in flex-col justify-center px-8 py-10">
         <div className="mx-auto w-full max-w-2xl">
            <h1 className="mb-8 flex items-center justify-center gap-3 text-center font-heading text-3xl tracking-tight">
               <Spark className="size-8" />
               {t("chat.greeting", { name: user.name.split(" ")[0] })}
            </h1>
            {providers.connected.length > 0 ? (
               <Composer onSend={send} />
            ) : (
               <section
                  aria-labelledby="connect"
                  className="rounded-2xl panel px-6 pt-6 pb-2 text-sm"
               >
                  <h2
                     id="connect"
                     className="text-base font-semibold"
                  >
                     {t("chat.provider.title")}
                  </h2>
                  <p className="mt-1 mb-3 text-muted-foreground">{t("chat.provider.description")}</p>
                  <ul className="divide-y">
                     {PROVIDER_IDS.map(id => (
                        <li
                           key={id}
                           className="flex items-center justify-between gap-6 py-3"
                        >
                           <div>
                              <p>{PROVIDERS[id].name ?? t("chat.provider.custom")}</p>
                              <p className="text-xs text-muted-foreground">{t(`chat.provider.hint.${id}`)}</p>
                           </div>
                           <ProviderButton id={id} />
                        </li>
                     ))}
                  </ul>
               </section>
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

   const followContent = useCallback((content: HTMLDivElement) => {
      const observer = new ResizeObserver(() => {
         if (following.current && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
      });
      observer.observe(content);
      return () => observer.disconnect();
   }, []);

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
            <div
               ref={followContent}
               className="mx-auto max-w-2xl space-y-7 pt-4 pb-10"
            >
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
         <div className="shrink-0 animate-page-in px-8 pb-3">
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
