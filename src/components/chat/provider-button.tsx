import { Check, LoaderCircle } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useChatProviders } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";
import { isChatUrl, PROVIDERS, type ProviderId } from "../../../shared/chat";
import type { ChatFailure } from "../../../shared/schemas";

/** Connects a provider, or changes one that is connected, in a small window. */
export function ProviderButton({ id }: { id: ProviderId }) {
   const { t } = useTranslation();
   const [open, setOpen] = useState(false);
   const connection = useChatProviders()?.connected.find(provider => provider.id === id);
   const name = PROVIDERS[id].name ?? t("chat.provider.custom");
   return (
      <Dialog
         open={open}
         onOpenChange={setOpen}
      >
         <div className="flex shrink-0 items-center gap-3">
            {connection && (
               <span className="flex animate-page-in items-center gap-1.5 text-xs text-muted-foreground">
                  <Check
                     aria-hidden
                     className="size-3.5 text-green-600"
                  />
                  {t("chat.provider.connected")}
               </span>
            )}
            <DialogTrigger asChild>
               <Button
                  variant="outline"
                  aria-label={t(connection ? "chat.provider.editNamed" : "chat.provider.connectNamed", { name })}
               >
                  {t(connection ? "chat.provider.edit" : "chat.provider.connect")}
               </Button>
            </DialogTrigger>
         </div>
         <DialogContent showCloseButton={false}>
            <DialogHeader>
               <DialogTitle>{name}</DialogTitle>
               <DialogDescription>{t(`chat.provider.hint.${id}`)}</DialogDescription>
            </DialogHeader>
            <ProviderForm
               id={id}
               connection={connection}
               onDone={() => setOpen(false)}
            />
         </DialogContent>
      </Dialog>
   );
}

interface ProviderFormProps {
   connection: { hasKey: boolean; url: string } | undefined;
   id: ProviderId;
   onDone: () => void;
}

/** A saved key is never shown again, only replaced. */
function ProviderForm({ connection, id, onDone }: ProviderFormProps) {
   const { t } = useTranslation();
   const { editableUrl, key: keyUse, link, url } = PROVIDERS[id];
   const formId = useId();
   const [problem, setProblem] = useState<ChatFailure | "invalidUrl" | null>(null);
   const [busy, setBusy] = useState(false);

   const save = async (data: FormData) => {
      const newUrl = String(data.get("url") ?? "").trim();
      const newKey = String(data.get("key") ?? "").trim();
      if (editableUrl && !isChatUrl(newUrl)) return setProblem("invalidUrl");
      setProblem(null);
      setBusy(true);
      await attempt(async () => {
         const input = { provider: id, ...(newKey && { key: newKey }), ...(editableUrl && { url: newUrl }) };
         const failure = await window.api.chat.connect(input);
         setProblem(failure);
         if (!failure) onDone();
      });
      setBusy(false);
   };

   return (
      <form
         noValidate
         className="space-y-4"
         onSubmit={event => {
            event.preventDefault();
            void save(new FormData(event.currentTarget));
         }}
      >
         {editableUrl && (
            <div className="space-y-1.5">
               <Label htmlFor={`${formId}-url`}>{t("chat.provider.url")}</Label>
               <Input
                  id={`${formId}-url`}
                  name="url"
                  type="url"
                  spellCheck={false}
                  placeholder="https://…/v1"
                  defaultValue={connection?.url ?? url}
                  aria-invalid={problem === "invalidUrl"}
               />
            </div>
         )}
         {keyUse !== "none" && (
            <div className="space-y-1.5">
               <Label htmlFor={`${formId}-key`}>{t(keyUse === "optional" ? "chat.provider.optionalKey" : "chat.provider.key")}</Label>
               <Input
                  id={`${formId}-key`}
                  name="key"
                  type="password"
                  autoComplete="off"
                  maxLength={500}
                  placeholder={connection?.hasKey ? t("chat.provider.keySaved") : undefined}
                  aria-invalid={problem === "unauthorized"}
               />
            </div>
         )}
         {link && (
            <a
               href={link}
               target="_blank"
               rel="noreferrer"
               className="block w-fit text-xs text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
            >
               {t(link.includes("key") ? "chat.provider.getKey" : "chat.provider.website")}
            </a>
         )}
         {problem && (
            <p
               role="alert"
               className="animate-page-in text-sm text-destructive-foreground"
            >
               {t(problem === "invalidUrl" ? "chat.provider.invalidUrl" : `chat.failure.${problem}`)}
            </p>
         )}
         <DialogFooter>
            {connection && (
               <Button
                  variant="destructive"
                  className="me-auto"
                  disabled={busy}
                  onClick={() => {
                     onDone();
                     void attempt(() => window.api.chat.disconnect(id));
                  }}
               >
                  {t("chat.provider.disconnect")}
               </Button>
            )}
            <Button
               variant="outline"
               onClick={onDone}
            >
               {t("common.cancel")}
            </Button>
            <Button
               type="submit"
               disabled={busy}
            >
               {busy && (
                  <LoaderCircle
                     aria-hidden
                     className="animate-spin"
                  />
               )}
               {t(connection ? "common.save" : "chat.provider.connect")}
            </Button>
         </DialogFooter>
      </form>
   );
}
