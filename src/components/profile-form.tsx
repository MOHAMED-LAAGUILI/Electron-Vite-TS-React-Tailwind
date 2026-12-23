import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { attempt } from "@/lib/attempt";
import type { User } from "../../shared/schemas";

interface ProfileFormProps {
   onSaved: () => unknown;
   submitLabel: string;
   user?: User;
}

/** Creates or edits the local profile. */
export function ProfileForm({ onSaved, submitLabel, user }: ProfileFormProps) {
   const { t } = useTranslation();
   const id = useId();

   const save = (form: FormData) =>
      attempt(async () => {
         await window.api.auth.login({ email: String(form.get("email")), name: String(form.get("name")).trim() });
         await onSaved();
      });

   return (
      <form
         className="space-y-4"
         onSubmit={event => {
            event.preventDefault();
            void save(new FormData(event.currentTarget));
         }}
      >
         <div className="space-y-1.5">
            <Label htmlFor={`${id}-name`}>{t("login.name")}</Label>
            <Input
               id={`${id}-name`}
               name="name"
               autoComplete="name"
               defaultValue={user?.name}
               maxLength={100}
               pattern=".*\S.*"
               required
            />
         </div>
         <div className="space-y-1.5">
            <Label htmlFor={`${id}-email`}>{t("login.email")}</Label>
            <Input
               id={`${id}-email`}
               name="email"
               type="email"
               autoComplete="email"
               defaultValue={user?.email}
               maxLength={254}
               pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
               required
            />
         </div>
         <Button
            type="submit"
            size="lg"
         >
            {submitLabel}
         </Button>
      </form>
   );
}
