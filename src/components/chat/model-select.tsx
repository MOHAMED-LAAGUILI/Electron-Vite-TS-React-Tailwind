import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useChatProviders } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";
import { PROVIDERS, type ProviderId } from "../../../shared/chat";
import type { ProviderModels } from "../../../shared/ipc";

/** The models of every connected provider. */
export function ModelSelect() {
   const { t } = useTranslation();
   const providers = useChatProviders();
   const [lists, setLists] = useState<ProviderModels[]>();
   const connected = providers?.connected.map(({ id, url }) => id + url).join();

   // biome-ignore lint/correctness/useExhaustiveDependencies: the lists change with the connected providers
   useEffect(() => {
      // Without a list, the current model can still be used, and sending a message shows what is wrong.
      window.api.chat.listModels().then(setLists, console.error);
   }, [connected]);

   const selected = providers?.selected;
   if (!selected) return null;
   const groups = providers.connected.map(({ id }) => {
      const models = lists?.find(({ provider }) => provider === id)?.models ?? [];
      return { id, models: id === selected.provider && !models.includes(selected.model) ? [selected.model, ...models] : models };
   });

   return (
      <Select
         value={`${selected.provider}:${selected.model}`}
         onValueChange={value => {
            const colon = value.indexOf(":");
            const model = { model: value.slice(colon + 1), provider: value.slice(0, colon) as ProviderId };
            void attempt(() => window.api.chat.selectModel(model));
         }}
      >
         <SelectTrigger
            aria-label={t("chat.model")}
            className="max-w-64 bg-transparent text-muted-foreground"
         >
            <SelectValue />
         </SelectTrigger>
         <SelectContent
            position="popper"
            align="end"
            className="max-h-80"
         >
            {groups.map(({ id, models }) => (
               <SelectGroup key={id}>
                  <SelectLabel>{PROVIDERS[id].name ?? t("chat.provider.custom")}</SelectLabel>
                  {models.map(model => (
                     <SelectItem
                        key={model}
                        value={`${id}:${model}`}
                        className="pe-8"
                     >
                        {model === "auto" ? t("chat.autoModel") : model}
                     </SelectItem>
                  ))}
                  {models.length === 0 && (
                     <p className={lists ? "px-3 py-1.5 text-sm text-muted-foreground" : "px-3 py-1.5 text-sm shimmer"}>
                        {t(lists ? "chat.noModels" : "chat.loadingModels")}
                     </p>
                  )}
               </SelectGroup>
            ))}
         </SelectContent>
      </Select>
   );
}
