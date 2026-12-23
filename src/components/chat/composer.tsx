import { ArrowUp, Square } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { ModelSelect } from "./model-select";

interface ComposerProps {
   /** Resolves to whether the message was sent. If not, the text stays. */
   onSend: (content: string) => Promise<boolean>;
   onStop?: () => void;
   streaming?: boolean;
}

/** Enter sends, Shift+Enter starts a new line. */
export function Composer({ onSend, onStop, streaming = false }: ComposerProps) {
   const { t } = useTranslation();
   const [text, setText] = useState("");
   const [sending, setSending] = useState(false);
   const canSend = !streaming && !sending && text.trim() !== "";

   const send = async () => {
      if (!canSend) return;
      setSending(true);
      if (await onSend(text.trim())) setText("");
      setSending(false);
   };

   return (
      <form
         className="rounded-2xl panel p-2.5 shadow-md transition duration-200 ease-soft focus-within:shadow-lg focus-within:border-ring/60"
         onSubmit={event => {
            event.preventDefault();
            void send();
         }}
      >
         <textarea
            // biome-ignore lint/a11y/noAutofocus: writing is what this page is for
            autoFocus
            rows={1}
            maxLength={100_000}
            aria-label={t("chat.placeholder")}
            placeholder={t("chat.placeholder")}
            value={text}
            className="field-sizing-content max-h-60 min-h-12 w-full resize-none bg-transparent px-2 py-1.5 text-[0.9375rem] leading-relaxed outline-none [scrollbar-width:thin] placeholder:text-muted-foreground"
            onChange={event => setText(event.target.value)}
            onKeyDown={event => {
               // While composing, for example in Japanese, Enter only accepts the word.
               if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
               event.preventDefault();
               void send();
            }}
         />
         <div className="flex items-center justify-end gap-2">
            <ModelSelect />
            {streaming ? (
               <Button
                  key="stop"
                  size="icon-lg"
                  className="animate-in fade-in-0 zoom-in-75"
                  aria-label={t("chat.stop")}
                  title={t("chat.stop")}
                  onClick={onStop}
               >
                  <Square
                     aria-hidden
                     className="size-3 fill-current"
                  />
               </Button>
            ) : (
               <Button
                  key="send"
                  type="submit"
                  size="icon-lg"
                  className="animate-in fade-in-0 zoom-in-75"
                  aria-label={t("chat.send")}
                  title={t("chat.send")}
                  disabled={!canSend}
               >
                  <ArrowUp aria-hidden />
               </Button>
            )}
         </div>
      </form>
   );
}
