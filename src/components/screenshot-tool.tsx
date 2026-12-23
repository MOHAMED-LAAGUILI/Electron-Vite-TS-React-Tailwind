import { gooeyToast } from "goey-toast";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { attempt } from "@/lib/attempt";
import type { ImageData } from "../../shared/ipc";

/** Captures or opens an image. The main process keeps the original, which is what gets saved. */
export function ScreenshotTool() {
   const { t } = useTranslation();
   const [previewUrl, setPreviewUrl] = useState<string>();

   useEffect(() => {
      if (previewUrl) return () => URL.revokeObjectURL(previewUrl);
   }, [previewUrl]);

   const show = (load: () => Promise<ImageData | null>) =>
      attempt(async () => {
         const image = await load();
         if (image) setPreviewUrl(URL.createObjectURL(new Blob([image.bytes], { type: image.mimeType })));
      });

   const save = () =>
      attempt(async () => {
         const path = await window.api.image.save();
         if (path) gooeyToast.success(t("image.saved"), { description: path });
      });

   return (
      <Section
         title={t("image.title")}
         description={t("image.description")}
      >
         <div className="flex flex-wrap gap-2">
            <Button
               size="lg"
               onClick={() => show(window.api.image.capture)}
            >
               {t("image.capture")}
            </Button>
            <Button
               size="lg"
               variant="outline"
               onClick={() => show(window.api.image.pick)}
            >
               {t("image.open")}
            </Button>
            {previewUrl && (
               <Button
                  size="lg"
                  variant="outline"
                  onClick={save}
               >
                  {t("image.save")}
               </Button>
            )}
         </div>
         {previewUrl && (
            <img
               src={previewUrl}
               alt={t("image.preview")}
               className="mt-4 max-h-96 animate-page-in rounded-2xl border object-contain"
            />
         )}
      </Section>
   );
}
