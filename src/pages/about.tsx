import { useTranslation } from "react-i18next";
import { DetailList } from "@/components/detail-list";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { useSystemInfo } from "@/hooks/use-system-info";
import { APP_INFO } from "../../shared/app-info";

export default function AboutPage() {
   const { t } = useTranslation();
   const versions = useSystemInfo()?.versions;

   return (
      <>
         <PageHeader
            title={t("nav.about")}
            subtitle={t("about.subtitle")}
         />
         <Section
            title={APP_INFO.name}
            description={APP_INFO.description}
         >
            <DetailList
               items={[
                  [t("about.version"), APP_INFO.version],
                  [t("about.author"), APP_INFO.author],
                  [t("about.license"), APP_INFO.license],
                  ["Electron", versions?.electron ?? null],
                  ["Chromium", versions?.chrome ?? null],
                  ["Node.js", versions?.node ?? null],
               ]}
            />
            <div className="mt-5">
               <Button
                  asChild
                  variant="outline"
                  size="lg"
               >
                  {/* The main process opens this in the default browser. */}
                  <a
                     href={APP_INFO.homepage}
                     target="_blank"
                     rel="noreferrer"
                  >
                     {t("menu.sourceCode")}
                  </a>
               </Button>
            </div>
         </Section>
      </>
   );
}
