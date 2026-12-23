import { useTranslation } from "react-i18next";
import { useRouteError } from "react-router";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

export function RouteError() {
   const { t } = useTranslation();
   const error = useRouteError();

   return (
      <Empty role="alert">
         <EmptyHeader>
            <EmptyTitle>{t("error.title")}</EmptyTitle>
            <EmptyDescription>{t("error.description")}</EmptyDescription>
         </EmptyHeader>
         <EmptyContent>
            <Button
               size="lg"
               onClick={() => window.location.reload()}
            >
               {t("error.reload")}
            </Button>
            {import.meta.env.DEV && <pre className="max-w-full overflow-auto text-start text-xs">{String(error)}</pre>}
         </EmptyContent>
      </Empty>
   );
}
