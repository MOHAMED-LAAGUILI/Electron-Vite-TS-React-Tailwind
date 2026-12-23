import { useState } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/page-header";
import { Section } from "@/components/section";
import { Button } from "@/components/ui/button";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { RainbowButton } from "@/components/ui/rainbow-button";
import { RippleButtonShader } from "@/components/ui/ripple-button-shader";

/** A domed surface in the primary color, lit from the top left, with water waves where it is clicked. */
function primaryShader(): string {
   const hex = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
   const color = [1, 3, 5].map(start => (Number.parseInt(hex.slice(start, start + 2), 16) / 255 || 0).toFixed(3));
   return `vec3 surface(vec2 p) {
   float light = dot(normal(p, 10., 3.), normalize(vec3(-.4, -.6, .8)));
   return vec3(${color}) * (.55 + .6 * light) + .3 * ring(p, 14.);
}`;
}

export default function ButtonsPage() {
   const { t } = useTranslation();
   // The primary color changes only on the settings page, so reading it once is enough.
   const [shader] = useState(primaryShader);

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
               <RippleButtonShader
                  shader={shader}
                  className="h-11 rounded-xl border-0 bg-primary px-6 text-sm font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
               >
                  {t("buttons.label")}
               </RippleButtonShader>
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
               <InteractiveHoverButton className="text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4">
                  {t("buttons.label")}
               </InteractiveHoverButton>
            </Section>
         </div>
      </>
   );
}
