import { gooeyToast } from "goey-toast";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DetailList } from "@/components/detail-list";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { useSystemInfo } from "@/hooks/use-system-info";
import { useUpdate } from "@/hooks/use-update";
import { attempt } from "@/lib/attempt";
import { APP_INFO } from "../../shared/app-info";

export default function AboutPage() {
   const { t } = useTranslation();
   const versions = useSystemInfo()?.versions;

   const update = useUpdate();
   const [check, setCheck] = useState<"idle" | "checking" | "latest">("idle");

   const checkForUpdate = async () => {
      setCheck("checking");
      let isLatest = false;
      await attempt(async () => {
         const result = await window.api.updates.check();
         isLatest = result === "latest";
         if (result === "unsupported") gooeyToast.info(t("update.unsupported"));
         if (result === "unreachable") gooeyToast.error(t("update.unreachable"), { description: t("update.unreachableHint") });
      });
      setCheck(isLatest ? "latest" : "idle");
   };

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
            <div className="mt-5 flex flex-wrap gap-2">
               {update.status === "none" ? (
                  // Stays off after a check found nothing, until the page is opened again.
                  <Button
                     size="lg"
                     disabled={check !== "idle"}
                     onClick={checkForUpdate}
                  >
                     {check === "idle" && t("update.check")}
                     {check === "checking" && t("update.checking")}
                     {check === "latest" && t("update.latest")}
                  </Button>
               ) : (
                  <Button
                     size="lg"
                     disabled={update.status !== "available"}
                     onClick={() => attempt(window.api.updates.install)}
                  >
                     {update.status === "available" && t("update.install", { version: update.version })}
                     {update.status === "downloading" && t("update.downloading", { percent: update.percent })}
                     {update.status === "installing" && t("update.installing")}
                  </Button>
               )}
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
