import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useChatConnection } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";

/** `auto` lets the server pick the model. The others are listed by the server. */
export function ModelSelect() {
   const { t } = useTranslation();
   const connection = useChatConnection();
   const [models, setModels] = useState<string[]>([]);

   useEffect(() => {
      if (!connection?.hasKey) return;
      // Without a list, the current model can still be used, and sending a message shows what is wrong.
      window.api.chat.listModels().then(setModels, console.error);
   }, [connection?.hasKey]);

   if (!connection) return null;
   return (
      <Select
         value={connection.model}
         onValueChange={model => attempt(() => window.api.chat.updateConnection({ model }))}
      >
         <SelectTrigger
            aria-label={t("chat.model")}
            className="max-w-56 bg-transparent text-muted-foreground"
         >
            <SelectValue />
         </SelectTrigger>
         <SelectContent
            position="popper"
            align="end"
            className="max-h-72"
         >
            {[...new Set(["auto", connection.model, ...models])].map(model => (
               <SelectItem
                  key={model}
                  value={model}
                  className="pe-8"
               >
                  {model === "auto" ? t("chat.autoModel") : model}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
}
