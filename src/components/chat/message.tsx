import { RotateCcw, Sparkle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import type { ChatMessage } from "../../../shared/schemas";
import { CopyButton } from "./copy-button";
import { Markdown } from "./markdown";

export function UserMessage({ content }: { content: string }) {
   return (
      <div className="ms-auto w-fit max-w-[85%] rounded-2xl bg-secondary px-4 py-2.5 text-[0.9375rem] leading-relaxed wrap-anywhere whitespace-pre-wrap">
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
   return (
      <div className="group/answer">
         {content && <Markdown>{content}</Markdown>}
         {streaming && (
            <Sparkle
               aria-hidden
               className="mt-3 size-5 animate-pulse fill-primary text-primary"
            />
         )}
         {failure && <Failure failure={failure} />}
         {!streaming && (
            <div className="mt-2 -ms-1.5 flex gap-0.5">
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
         className="mt-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive-foreground"
      >
         {t(`chat.failure.${failure}`)}
      </p>
   );
}
