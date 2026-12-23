import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** Opens when the user goes idle and closes by itself when they come back. */
export function IdleDialog() {
   const { t } = useTranslation();
   const [open, setOpen] = useState(false);

   useEffect(() => window.api.idle.onChange(setOpen), []);

   return (
      <Dialog
         open={open}
         onOpenChange={setOpen}
      >
         <DialogContent showCloseButton={false}>
            <DialogHeader>
               <DialogTitle>{t("idle.title")}</DialogTitle>
               <DialogDescription>{t("idle.description")}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
               <Button onClick={() => setOpen(false)}>{t("idle.action")}</Button>
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
