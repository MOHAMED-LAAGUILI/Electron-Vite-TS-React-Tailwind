import { gooeyToast } from "goey-toast";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useChatConnection } from "@/hooks/use-chat";
import { attempt } from "@/lib/attempt";
import { isChatUrl } from "../../../shared/chat";

/** The address of the server and the API key. A saved key is never shown again, only replaced. */
export function ConnectionForm() {
   const { t } = useTranslation();
   const connection = useChatConnection();
   const id = useId();
   const [invalidUrl, setInvalidUrl] = useState(false);
   if (!connection) return null;

   const save = (form: HTMLFormElement) => {
      const data = new FormData(form);
      const url = String(data.get("url")).trim();
      const key = String(data.get("key")).trim();
      setInvalidUrl(!isChatUrl(url));
      if (!isChatUrl(url)) return;
      void attempt(async () => {
         await window.api.chat.updateConnection({ url, ...(key && { key }) });
         form.reset();
         gooeyToast.success(t("chat.connection.saved"));
      });
   };

   return (
      <form
         // The saved address becomes the new default value.
         key={connection.url}
         noValidate
         className="w-full space-y-3"
         onSubmit={event => {
            event.preventDefault();
            save(event.currentTarget);
         }}
      >
         <div className="space-y-1.5">
            <Label htmlFor={`${id}-url`}>{t("chat.connection.url")}</Label>
            <Input
               id={`${id}-url`}
               name="url"
               type="url"
               spellCheck={false}
               defaultValue={connection.url}
               aria-invalid={invalidUrl}
               aria-describedby={invalidUrl ? `${id}-error` : undefined}
            />
            {invalidUrl && (
               <p
                  id={`${id}-error`}
                  role="alert"
                  className="text-xs text-destructive-foreground"
               >
                  {t("chat.connection.invalidUrl")}
               </p>
            )}
         </div>
         <div className="space-y-1.5">
            <Label htmlFor={`${id}-key`}>{t("chat.connection.key")}</Label>
            <Input
               id={`${id}-key`}
               name="key"
               type="password"
               autoComplete="off"
               maxLength={500}
               placeholder={connection.hasKey ? t("chat.connection.keySaved") : "freellmapi-…"}
            />
         </div>
         <Button type="submit">{t("common.save")}</Button>
      </form>
   );
}
