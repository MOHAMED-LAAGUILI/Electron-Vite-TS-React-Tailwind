import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/profile-form";

export default function LoginPage() {
   const { t } = useTranslation();
   const navigate = useNavigate();

   return (
      <main className="grid min-h-screen place-items-center p-8">
         <div className="w-full max-w-md animate-page-in rounded-3xl glass p-8">
            <PageHeader
               title={t("login.title")}
               subtitle={t("login.description")}
            />
            <ProfileForm
               submitLabel={t("login.submit")}
               onSaved={() => navigate("/", { replace: true })}
            />
         </div>
      </main>
   );
}
