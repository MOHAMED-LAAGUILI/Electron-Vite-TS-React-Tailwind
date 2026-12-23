import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUpdate } from "@/hooks/use-update";
import { cn } from "@/lib/utils";

/** Covers the app while an update downloads and installs. It cannot be closed, because the app is about to restart. */
export function UpdateDialog() {
   const { t } = useTranslation();
   const update = useUpdate();
   if (update.status !== "downloading" && update.status !== "installing") return null;

   const percent = update.status === "downloading" ? update.percent : undefined;
   const step = percent === undefined ? t("update.installing") : t("update.downloading", { percent });
   return (
      <Dialog open>
         <DialogContent showCloseButton={false}>
            <DialogHeader>
               <DialogTitle>{t("update.title", { version: update.version })}</DialogTitle>
               <DialogDescription>{t("update.description")}</DialogDescription>
            </DialogHeader>
            <div
               role="progressbar"
               aria-label={step}
               aria-valuemin={0}
               aria-valuemax={100}
               aria-valuenow={percent}
               className="h-3 overflow-hidden rounded-full bg-muted"
            >
               <div
                  className={cn(
                     "h-full rounded-full bg-primary transition-[width] duration-500 ease-out",
                     percent === undefined && "animate-pulse"
                  )}
                  style={{ width: `${percent ?? 100}%` }}
               />
            </div>
            <p className="tabular-nums">{step}</p>
         </DialogContent>
      </Dialog>
   );
}
