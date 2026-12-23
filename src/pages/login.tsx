import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { attempt } from "@/lib/attempt";
import type { User } from "../../shared/schemas";

/** Sample profiles for trying the app. There is no password: a profile is only a name and an email on this computer. */
const DEMO_USERS: User[] = [
   { email: "ada@example.com", name: "Ada Lovelace" },
   { email: "alan@example.com", name: "Alan Turing" },
   { email: "grace@example.com", name: "Grace Hopper" },
];

/** Creates the local profile. To change it, the user signs out and comes back here. */
export default function LoginPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const id = useId();

   const login = (user: User) =>
      attempt(async () => {
         await window.api.auth.login(user);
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
                  const form = new FormData(event.currentTarget);
                  void login({ email: String(form.get("email")), name: String(form.get("name")).trim() });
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
            <section
               aria-labelledby={`${id}-demo`}
               className="mt-6 border-t pt-5"
            >
               <h2
                  id={`${id}-demo`}
                  className="mb-3 text-sm text-muted-foreground"
               >
                  {t("login.demo")}
               </h2>
               <div className="flex flex-wrap gap-2">
                  {DEMO_USERS.map(user => (
                     <Button
                        key={user.email}
                        variant="outline"
                        onClick={() => login(user)}
                     >
                        {user.name}
                     </Button>
                  ))}
               </div>
            </section>
         </div>
      </main>
   );
}
