import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useReveal } from "@/hooks/use-reveal";
import type { ChatMessage } from "../../../shared/schemas";
import { CopyButton } from "./copy-button";
import { Markdown } from "./markdown";
import { Spark } from "./spark";

export function UserMessage({ content }: { content: string }) {
   return (
      <div className="ms-auto w-fit animate-page-in max-w-[85%] rounded-2xl bg-secondary px-4 py-2.5 text-[0.9375rem] leading-relaxed wrap-anywhere whitespace-pre-wrap">
         {content}
      </div>
   );
}

interface AnswerProps {
   message: ChatMessage;
   /** Only for the last answer, once it has ended. */
   onRetry?: () => void;
   streaming: boolean;
}

export function Answer({ message: { content, failure }, onRetry, streaming }: AnswerProps) {
   const { t } = useTranslation();
   const shown = useReveal(content);
   const writing = streaming || shown !== content;
   // Stays on after the end, so that the last words finish their motion.
   const [animated, setAnimated] = useState(writing);
   if (writing && !animated) setAnimated(true);
   return (
      <div>
         {shown && <Markdown animated={animated}>{shown}</Markdown>}
         {writing && (
            <p className="mt-4 flex animate-page-in items-center gap-3 text-sm">
               <Spark active />
               {!shown && <span className="shimmer">{t("chat.thinking")}</span>}
            </p>
         )}
         {!writing && failure && <Failure failure={failure} />}
         {!writing && (
            <div className="mt-2 -ms-1.5 flex animate-page-in gap-0.5">
               {content && <CopyButton getText={() => content} />}
               {onRetry && <RetryButton onRetry={onRetry} />}
            </div>
         )}
      </div>
   );
}

export function RetryButton({ onRetry }: { onRetry: () => void }) {
   const { t } = useTranslation();
   return (
      <Button
         variant="ghost"
         size="icon"
         aria-label={t("chat.retry")}
         title={t("chat.retry")}
         className="text-muted-foreground"
         onClick={onRetry}
      >
         <RotateCcw aria-hidden />
      </Button>
   );
}

function Failure({ failure }: { failure: NonNullable<ChatMessage["failure"]> }) {
   const { t } = useTranslation();
   return (
      <p
         role="alert"
         className="mt-2 animate-page-in rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive-foreground"
      >
         {t(`chat.failure.${failure}`)}
      </p>
   );
}
