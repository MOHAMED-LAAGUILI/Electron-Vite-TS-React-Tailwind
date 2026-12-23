import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/page-header";
import { RippleButtons } from "@/components/ripple-buttons";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { RainbowButton } from "@/components/ui/rainbow-button";

export default function ButtonsPage() {
   const { t } = useTranslation();

   return (
      <>
         <PageHeader
            title={t("nav.buttons")}
            subtitle={t("buttons.subtitle")}
         />
         <div className="grid gap-4">
            <Section
               title={t("buttons.primary")}
               description={t("buttons.primaryHint")}
            >
               <div className="flex flex-wrap gap-3">
                  <Button size="lg">{t("buttons.label")}</Button>
                  <Button
                     size="lg"
                     disabled
                  >
                     {t("buttons.disabled")}
                  </Button>
               </div>
            </Section>
            <Section
               title={t("buttons.ripple")}
               description={t("buttons.rippleHint")}
            >
               <RippleButtons />
            </Section>
            <Section
               title={t("buttons.rainbow")}
               description={t("buttons.rainbowHint")}
            >
               <RainbowButton
                  size="lg"
                  className="focus-visible:ring-ring"
               >
                  {t("buttons.label")}
               </RainbowButton>
            </Section>
            <Section
               title={t("buttons.hover")}
               description={t("buttons.hoverHint")}
            >
               {/* Black and white as published, instead of the primary color of the app. */}
               <InteractiveHoverButton className="[--primary-foreground:var(--background)] [--primary:var(--foreground)] text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4">
                  {t("buttons.label")}
               </InteractiveHoverButton>
            </Section>
         </div>
      </>
   );
}
