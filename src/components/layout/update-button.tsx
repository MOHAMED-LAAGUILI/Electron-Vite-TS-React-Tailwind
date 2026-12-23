import { CircleArrowDown, LoaderCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useUpdate } from "@/hooks/use-update";
import { attempt } from "@/lib/attempt";
import { cn } from "@/lib/utils";
import { SidebarTooltip } from "./sidebar-tooltip";

/** Appears when a newer version exists. One click downloads it, installs it and restarts the app. */
export function UpdateButton({ collapsed }: { collapsed: boolean }) {
   const { t } = useTranslation();
   const update = useUpdate();
   if (update.status === "none") return null;

   const isAvailable = update.status === "available";
   const Icon = isAvailable ? CircleArrowDown : LoaderCircle;
   let label = t("update.installing");
   if (update.status === "available") label = t("update.install", { version: update.version });
   if (update.status === "downloading") label = t("update.downloading", { percent: update.percent });

   return (
      <SidebarTooltip
         enabled={collapsed}
         label={label}
      >
         <Button
            size="lg"
            disabled={!isAvailable}
            title={collapsed ? undefined : t("update.hint")}
            className="w-full animate-page-in justify-start gap-3 px-[11px] disabled:opacity-100"
            onClick={() => attempt(window.api.updates.install)}
         >
            {update.status === "downloading" && (
               <span
                  aria-hidden
                  className="absolute inset-y-0 start-0 -z-10 bg-primary-foreground/20 transition-[width] duration-500"
                  style={{ width: `${update.percent}%` }}
               />
            )}
            <Icon
               aria-hidden
               className={isAvailable ? undefined : "animate-spin"}
            />
            <span className={cn("truncate transition-opacity duration-300", collapsed && "opacity-0")}>{label}</span>
         </Button>
      </SidebarTooltip>
   );
}
