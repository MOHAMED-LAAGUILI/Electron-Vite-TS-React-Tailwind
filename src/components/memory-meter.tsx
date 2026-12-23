import { useTranslation } from "react-i18next";
import { formatGigabytes, formatPercent } from "@/lib/format";
import type { SystemInfo } from "../../shared/ipc";

export function MemoryMeter({ memory }: { memory: SystemInfo["memory"] }) {
   const { i18n, t } = useTranslation();
   const used = memory.totalBytes - memory.freeBytes;
   const ratio = used / memory.totalBytes;
   const text = t("system.memoryUsage", {
      total: formatGigabytes(memory.totalBytes, i18n.language),
      used: formatGigabytes(used, i18n.language),
   });

   return (
      <div>
         <div className="mb-2 flex items-baseline justify-between text-sm">
            <span>{text}</span>
            <span className="tabular-nums">{formatPercent(ratio, i18n.language)}</span>
         </div>
         {/* biome-ignore lint/a11y/useSemanticElements: <meter> cannot be styled consistently */}
         <div
            role="meter"
            aria-label={t("dashboard.memory")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ratio * 100)}
            aria-valuetext={text}
            className="h-3 overflow-hidden rounded-full bg-muted"
         >
            <div
               className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
               style={{ width: `${ratio * 100}%` }}
            />
         </div>
      </div>
   );
}
