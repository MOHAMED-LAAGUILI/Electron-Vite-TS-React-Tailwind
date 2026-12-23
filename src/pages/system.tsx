import { useTranslation } from "react-i18next";
import { DetailList } from "@/components/detail-list";
import { MemoryMeter } from "@/components/memory-meter";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { useSystemInfo } from "@/hooks/use-system-info";
import { formatUptime } from "@/lib/format";

export default function SystemPage() {
   const { i18n, t } = useTranslation();
   const info = useSystemInfo();

   return (
      <>
         <PageHeader
            title={t("nav.system")}
            subtitle={t("system.subtitle")}
         />
         {info && (
            <div className="grid gap-4 lg:grid-cols-2 lg:*:first:col-span-2 lg:*:nth-[n+4]:col-span-2">
               <Section title={t("system.memory")}>
                  <MemoryMeter memory={info.memory} />
               </Section>
               <Section title={t("system.host")}>
                  <DetailList
                     items={[
                        [t("system.name"), info.host.name],
                        [t("system.release"), info.host.release],
                        [t("system.arch"), info.host.arch],
                        [t("system.hostname"), info.host.hostname],
                        [t("system.uptime"), formatUptime(info.uptimeSeconds, i18n.language)],
                     ]}
                  />
               </Section>
               <Section title={t("system.cpu")}>
                  <DetailList
                     items={[
                        [t("system.model"), info.cpu.model],
                        [t("system.cores"), String(info.cpu.cores)],
                        [t("system.speed"), `${info.cpu.speedMhz} MHz`],
                        [t("system.loadAverage"), info.loadAverage?.map(load => load.toFixed(2)).join(" / ") ?? null],
                     ]}
                  />
               </Section>
               <Section title={t("system.network")}>
                  <DetailList
                     items={info.network.map(({ addresses, name }) => [name, addresses.map(({ address }) => address).join(", ")])}
                  />
               </Section>
               <Section title={t("system.user")}>
                  <DetailList
                     items={[
                        [t("system.username"), info.user.username],
                        [t("system.homedir"), info.user.homedir],
                        [t("system.shell"), info.user.shell],
                     ]}
                  />
               </Section>
            </div>
         )}
      </>
   );
}
