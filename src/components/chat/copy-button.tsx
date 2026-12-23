import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { attempt } from "@/lib/attempt";

/** `getText` is called on the click, because the text may still be growing. */
export function CopyButton({ getText }: { getText: () => string }) {
   const { t } = useTranslation();
   const [copied, setCopied] = useState(false);
   const label = t(copied ? "chat.copied" : "chat.copy");

   useEffect(() => {
      if (!copied) return;
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
   }, [copied]);

   return (
      <Button
         variant="ghost"
         size="icon"
         aria-label={label}
         title={label}
         className="text-muted-foreground"
         onClick={async () => setCopied(await attempt(() => navigator.clipboard.writeText(getText())))}
      >
         {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      </Button>
   );
}
