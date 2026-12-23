import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useUser } from "@/app/session";
import { MemoryMeter } from "@/components/memory-meter";
import { PageHeader } from "@/components/page-header";
import { ScreenshotTool } from "@/components/screenshot-tool";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { useSystemInfo } from "@/hooks/use-system-info";
import { useTodos } from "@/hooks/use-todos";
import { formatUptime } from "@/lib/format";

const PREVIEW_COUNT = 3;

export default function DashboardPage() {
   const { i18n, t } = useTranslation();
   const { name } = useUser();
   const info = useSystemInfo();
   const openTodos = useTodos()?.filter(todo => !todo.completed);

   return (
      <>
         <PageHeader
            title={t("dashboard.title", { name })}
            subtitle={t("dashboard.subtitle")}
         />
         <div className="grid items-start gap-4 lg:grid-cols-2 lg:*:last:col-span-2">
            {openTodos && (
               <Section title={t("dashboard.openTodos", { count: openTodos.length })}>
                  {openTodos.length === 0 ? (
                     <p className="text-sm text-muted-foreground">{t("dashboard.allDone")}</p>
                  ) : (
                     <ul className="space-y-1.5 text-sm">
                        {openTodos.slice(0, PREVIEW_COUNT).map(({ id, title }) => (
                           <li
                              key={id}
                              className="truncate"
                           >
                              {title}
                           </li>
                        ))}
                     </ul>
                  )}
                  <Button
                     asChild
                     size="lg"
                     variant="outline"
                     className="mt-4"
                  >
                     <Link to="/todos">{t("dashboard.viewAll")}</Link>
                  </Button>
               </Section>
            )}
            {info && (
               <Section
                  title={t("dashboard.memory")}
                  description={`${t("system.uptime")}: ${formatUptime(info.uptimeSeconds, i18n.language)}`}
               >
                  <MemoryMeter memory={info.memory} />
               </Section>
            )}
            <ScreenshotTool />
         </div>
      </>
   );
}
