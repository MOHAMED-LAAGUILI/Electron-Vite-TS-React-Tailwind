import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
   const { t } = useTranslation();
   return (
      <>
         <PageHeader
            title={t("notFound.title")}
            subtitle={t("notFound.description")}
         />
         <Button
            asChild
            size="lg"
         >
            <Link to="/">{t("notFound.action")}</Link>
         </Button>
      </>
   );
}
