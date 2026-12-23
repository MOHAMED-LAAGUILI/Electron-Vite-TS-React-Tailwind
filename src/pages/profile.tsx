import { useTranslation } from "react-i18next";
import { useRevalidator } from "react-router";
import { toast } from "sonner";
import { useUser } from "@/app/session";
import { PageHeader } from "@/components/page-header";
import { ProfileForm } from "@/components/profile-form";

export default function ProfilePage() {
   const { t } = useTranslation();
   const { revalidate } = useRevalidator();
   const user = useUser();

   return (
      <>
         <PageHeader
            title={t("nav.profile")}
            subtitle={t("profile.subtitle")}
         />
         <div className="max-w-lg rounded-3xl glass p-6">
            <ProfileForm
               user={user}
               submitLabel={t("common.save")}
               onSaved={async () => {
                  await revalidate();
                  toast.success(t("profile.saved"));
               }}
            />
         </div>
      </>
   );
}
