import { gooeyToast } from "goey-toast";
import { Monitor, Moon, Sun } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { PageHeader } from "@/components/page-header";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/use-settings";
import { attempt } from "@/lib/attempt";
import { revealTheme } from "@/lib/theme-reveal";
import { LANGUAGE_NAMES, LANGUAGES } from "../../shared/i18n";
import type { PrimaryColor, SettingsPatch, Theme } from "../../shared/schemas";

const THEME_ICONS = { dark: Moon, light: Sun, system: Monitor };
const THEME_OPTIONS: readonly Theme[] = ["system", "light", "dark"];
const COLOR_OPTIONS: readonly PrimaryColor[] = ["clay", "blue", "green", "plum", "rose", "graphite"];

const update = (patch: SettingsPatch) => attempt(() => window.api.settings.update(patch));

export default function SettingsPage() {
   const { t } = useTranslation();
   const settings = useSettings();

   const testNotification = () =>
      attempt(async () => {
         if (!(await window.api.notifications.test())) gooeyToast.error(t("notifications.unsupported"));
      });

   return (
      <>
         <PageHeader
            title={t("nav.settings")}
            subtitle={t("settings.subtitle")}
         />
         {settings && (
            <div className="divide-y rounded-3xl glass px-6">
               <ChoiceRow
                  label={t("menu.language")}
                  hint={t("settings.languageHint")}
                  value={settings.language}
                  options={LANGUAGES.map(value => ({ label: LANGUAGE_NAMES[value], value }))}
                  onChange={language => update({ language })}
               />
               <Row
                  label={t("theme.title")}
                  hint={t("settings.themeHint")}
               >
                  {aria => (
                     <Segmented
                        aria-describedby={aria["aria-describedby"]}
                        label={t("theme.title")}
                        value={settings.theme}
                        options={THEME_OPTIONS.map(value => ({ icon: THEME_ICONS[value], label: t(`theme.${value}`), value }))}
                        onChange={(theme, button) => {
                           const { height, left, top, width } = button.getBoundingClientRect();
                           if (theme !== settings.theme)
                              void revealTheme({ x: left + width / 2, y: top + height / 2 }, () => update({ theme }));
                        }}
                     />
                  )}
               </Row>
               <ColorRow
                  label={t("color.title")}
                  hint={t("settings.colorHint")}
                  value={settings.primaryColor}
                  onChange={primaryColor => update({ primaryColor })}
               />
               <SwitchRow
                  label={t("settings.launchAtLogin")}
                  hint={t("settings.launchAtLoginHint")}
                  checked={settings.launchAtLogin}
                  onChange={launchAtLogin => update({ launchAtLogin })}
               />
               <SwitchRow
                  label={t("settings.activityBar")}
                  hint={t("settings.activityBarHint")}
                  checked={settings.activityBar}
                  onChange={activityBar => update({ activityBar })}
               />
               <Row
                  label={t("settings.notifications")}
                  hint={t("settings.notificationsHint")}
               >
                  {() => (
                     <Button
                        size="lg"
                        variant="outline"
                        onClick={testNotification}
                     >
                        {t("settings.notificationsTest")}
                     </Button>
                  )}
               </Row>
            </div>
         )}
      </>
   );
}

interface RowProps {
   hint: string;
   label: string;
}

/** Hands the ids of its label and hint to the control, so that both are announced with it. */
function Row({ children, hint, label }: RowProps & { children: (aria: AriaIds) => React.ReactNode }) {
   const id = useId();
   return (
      <div className="flex items-center justify-between gap-6 py-5">
         <div>
            <p
               id={`${id}-label`}
               className="text-sm font-medium"
            >
               {label}
            </p>
            <p
               id={`${id}-hint`}
               className="mt-0.5 text-sm text-muted-foreground"
            >
               {hint}
            </p>
         </div>
         {children({ "aria-describedby": `${id}-hint`, "aria-labelledby": `${id}-label` })}
      </div>
   );
}

interface AriaIds {
   "aria-describedby": string;
   "aria-labelledby": string;
}

function SwitchRow({ checked, onChange, ...row }: RowProps & { checked: boolean; onChange: (checked: boolean) => void }) {
   return (
      <Row {...row}>
         {aria => (
            <Switch
               {...aria}
               checked={checked}
               onCheckedChange={onChange}
            />
         )}
      </Row>
   );
}

function ColorRow({ onChange, value, ...row }: RowProps & { onChange: (value: PrimaryColor) => void; value: PrimaryColor }) {
   const { t } = useTranslation();
   const name = useId();
   return (
      <Row {...row}>
         {aria => (
            <div
               {...aria}
               role="radiogroup"
               className="flex shrink-0 gap-3"
            >
               {COLOR_OPTIONS.map(color => (
                  <input
                     key={color}
                     type="radio"
                     name={name}
                     data-primary={color}
                     aria-label={t(`color.${color}`)}
                     title={t(`color.${color}`)}
                     checked={color === value}
                     className="size-7 cursor-pointer appearance-none rounded-full bg-primary outline-offset-2 outline-primary transition duration-300 ease-goo checked:outline-2 hover:scale-115 focus-visible:ring-4 focus-visible:ring-ring/60"
                     onChange={() => onChange(color)}
                  />
               ))}
            </div>
         )}
      </Row>
   );
}

interface ChoiceRowProps<T extends string> extends RowProps {
   onChange: (value: T) => void;
   options: { label: string; value: T }[];
   value: T;
}

function ChoiceRow<T extends string>({ onChange, options, value, ...row }: ChoiceRowProps<T>) {
   return (
      <Row {...row}>
         {aria => (
            <Select
               value={value}
               onValueChange={next => onChange(next as T)}
            >
               <SelectTrigger
                  {...aria}
                  className="w-40"
               >
                  <SelectValue />
               </SelectTrigger>
               <SelectContent>
                  {options.map(option => (
                     <SelectItem
                        key={option.value}
                        value={option.value}
                     >
                        {option.label}
                     </SelectItem>
                  ))}
               </SelectContent>
            </Select>
         )}
      </Row>
   );
}
