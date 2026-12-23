import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { attempt } from "@/lib/attempt";

/** Creates the local profile. To change it, the user signs out and comes back here. */
export default function LoginPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const id = useId();

   const save = (form: FormData) =>
      attempt(async () => {
         await window.api.auth.login({ email: String(form.get("email")), name: String(form.get("name")).trim() });
         await navigate("/", { replace: true });
      });

   return (
      <main className="grid min-h-screen place-items-center p-8">
         <div className="w-full max-w-md animate-page-in rounded-3xl glass p-8">
            <PageHeader
               title={t("login.title")}
               subtitle={t("login.description")}
            />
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
                     maxLength={254}
                     pattern="[^@\s]+@[^@\s]+\.[^@\s]+"
                     required
                  />
               </div>
               <Button
                  type="submit"
                  size="lg"
               >
                  {t("login.submit")}
               </Button>
            </form>
         </div>
      </main>
   );
}
