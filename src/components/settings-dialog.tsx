import { gooeyToast } from "goey-toast";
import { Bell, MessageCircle, Monitor, Moon, Palette, Search, SlidersHorizontal, Sun, X } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { ConnectionForm } from "@/components/chat/connection-form";
import { Segmented } from "@/components/segmented";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/use-settings";
import { attempt } from "@/lib/attempt";
import { revealTheme } from "@/lib/theme-reveal";
import { cn } from "@/lib/utils";
import { LANGUAGE_NAMES, LANGUAGES } from "../../shared/i18n";
import type { PrimaryColor, Settings, SettingsPatch, Theme } from "../../shared/schemas";

const THEME_ICONS = { dark: Moon, light: Sun, system: Monitor };
const THEME_OPTIONS: readonly Theme[] = ["system", "light", "dark"];
const COLOR_OPTIONS: readonly PrimaryColor[] = ["clay", "blue", "green", "plum", "rose", "graphite"];

const update = (patch: SettingsPatch) => attempt(() => window.api.settings.update(patch));

/** The settings, in a window over the page. `children` holds the `DialogTrigger` that opens it. */
export function SettingsDialog({ children }: { children: React.ReactNode }) {
   const { t } = useTranslation();
   return (
      <Dialog>
         {children}
         <DialogContent
            aria-describedby={undefined}
            showCloseButton={false}
            className="flex h-[min(36rem,calc(100%-3rem))] flex-col gap-0 overflow-hidden bg-background p-0 sm:max-w-4xl"
         >
            <header className="flex h-12 shrink-0 items-center justify-between border-b ps-5 pe-3">
               <DialogTitle>{t("nav.settings")}</DialogTitle>
               <DialogClose asChild>
                  <Button
                     variant="ghost"
                     size="icon"
                     aria-label={t("common.close")}
                     title={t("common.close")}
                  >
                     <X aria-hidden />
                  </Button>
               </DialogClose>
            </header>
            <SettingsPanes />
         </DialogContent>
      </Dialog>
   );
}

/** The dialog has already focused its close button by the time the settings are loaded. */
const focusOnMount = (input: HTMLInputElement | null) => input?.focus();

/** The categories with a search field, next to the rows of the open category or those that match the search. */
function SettingsPanes() {
   const { t } = useTranslation();
   const settings = useSettings();
   const [activeId, setActiveId] = useState("appearance");
   const [query, setQuery] = useState("");
   if (!settings) return null;

   const sections = getSections(t, settings);
   const search = query.trim().toLocaleLowerCase();
   const shown = search
      ? sections
           .map(section => ({
              ...section,
              rows: section.rows.filter(({ hint, label }) => `${label} ${hint}`.toLocaleLowerCase().includes(search)),
           }))
           .filter(section => section.rows.length > 0)
      : sections.filter(section => section.id === activeId);

   return (
      <div className="flex min-h-0 flex-1">
         <div className="w-52 shrink-0 overflow-y-auto border-e bg-sidebar p-3">
            <div className="relative mb-3">
               <Search
                  aria-hidden
                  className="pointer-events-none absolute start-2.5 top-2 z-10 size-4 text-muted-foreground"
               />
               <Input
                  ref={focusOnMount}
                  type="search"
                  aria-label={t("settings.search")}
                  placeholder={t("settings.search")}
                  value={query}
                  className="h-8 border-transparent bg-muted/60 ps-9 [&::-webkit-search-cancel-button]:grayscale"
                  onChange={event => setQuery(event.target.value)}
               />
            </div>
            <nav
               aria-label={t("nav.settings")}
               className="grid gap-0.5"
            >
               {sections.map(({ icon: Icon, id, title }) => {
                  const active = !search && id === activeId;
                  return (
                     <button
                        key={id}
                        type="button"
                        aria-current={active || undefined}
                        className={cn(
                           "flex h-8 items-center gap-3 rounded-xl px-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                           active ? "bg-muted" : "hover:bg-muted/60"
                        )}
                        onClick={() => {
                           setActiveId(id);
                           setQuery("");
                        }}
                     >
                        <Icon
                           aria-hidden
                           className="size-4 shrink-0"
                        />
                        {title}
                     </button>
                  );
               })}
            </nav>
         </div>
         <div className="min-w-0 flex-1 overflow-y-auto px-5 [scrollbar-width:thin]">
            {shown.map(({ id, rows, title }) => (
               <section
                  key={id}
                  aria-labelledby={`settings-${id}`}
                  className="py-5"
               >
                  <h3
                     id={`settings-${id}`}
                     className="mb-1 text-sm font-semibold"
                  >
                     {title}
                  </h3>
                  <div className="divide-y">
                     {rows.map(({ control, ...row }) => (
                        <Row
                           key={row.label}
                           {...row}
                        >
                           {control}
                        </Row>
                     ))}
                  </div>
               </section>
            ))}
            {shown.length === 0 && <p className="py-5 text-muted-foreground">{t("settings.noResults")}</p>}
         </div>
      </div>
   );
}

function getSections(t: ReturnType<typeof useTranslation>["t"], settings: Settings) {
   const testNotification = () =>
      attempt(async () => {
         if (!(await window.api.notifications.test())) gooeyToast.error(t("notifications.unsupported"));
      });

   const sections: { icon: typeof Bell; id: string; rows: (RowProps & { control: Control })[]; title: string }[] = [
      {
         icon: Palette,
         id: "appearance",
         rows: [
            {
               control: aria => (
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
               ),
               hint: t("settings.themeHint"),
               label: t("theme.title"),
            },
            {
               control: aria => (
                  <ColorChoice
                     aria={aria}
                     value={settings.primaryColor}
                  />
               ),
               hint: t("settings.colorHint"),
               label: t("color.title"),
            },
         ],
         title: t("settings.appearance"),
      },
      {
         icon: SlidersHorizontal,
         id: "general",
         rows: [
            {
               control: aria => (
                  <LanguageChoice
                     aria={aria}
                     value={settings.language}
                  />
               ),
               hint: t("settings.languageHint"),
               label: t("menu.language"),
            },
            {
               control: aria => (
                  <Switch
                     {...aria}
                     checked={settings.launchAtLogin}
                     onCheckedChange={launchAtLogin => update({ launchAtLogin })}
                  />
               ),
               hint: t("settings.launchAtLoginHint"),
               label: t("settings.launchAtLogin"),
            },
            {
               control: aria => (
                  <Switch
                     {...aria}
                     checked={settings.activityBar}
                     onCheckedChange={activityBar => update({ activityBar })}
                  />
               ),
               hint: t("settings.activityBarHint"),
               label: t("settings.activityBar"),
            },
         ],
         title: t("settings.general"),
      },
      {
         icon: MessageCircle,
         id: "chat",
         rows: [
            {
               control: () => (
                  <div className="w-72 shrink-0">
                     <ConnectionForm />
                  </div>
               ),
               hint: t("chat.connection.hint"),
               label: t("chat.connection.title"),
            },
         ],
         title: t("nav.chat"),
      },
      {
         icon: Bell,
         id: "notifications",
         rows: [
            {
               control: () => (
                  <Button
                     variant="secondary"
                     onClick={testNotification}
                  >
                     {t("settings.notificationsTest")}
                  </Button>
               ),
               hint: t("settings.notificationsHint"),
               label: t("settings.notificationsSystem"),
            },
         ],
         title: t("settings.notifications"),
      },
   ];
   return sections;
}

interface AriaIds {
   "aria-describedby": string;
   "aria-labelledby": string;
}

type Control = (aria: AriaIds) => React.ReactNode;

interface RowProps {
   hint: string;
   label: string;
}

/** Hands the ids of its label and hint to the control, so that both are announced with it. */
function Row({ children, hint, label }: RowProps & { children: Control }) {
   const id = useId();
   return (
      <div className="flex min-h-16 items-center justify-between gap-6 py-3">
         <div>
            <p id={`${id}-label`}>{label}</p>
            <p
               id={`${id}-hint`}
               className="mt-0.5 text-muted-foreground"
            >
               {hint}
            </p>
         </div>
         {children({ "aria-describedby": `${id}-hint`, "aria-labelledby": `${id}-label` })}
      </div>
   );
}

function ColorChoice({ aria, value }: { aria: AriaIds; value: PrimaryColor }) {
   const { t } = useTranslation();
   const name = useId();
   return (
      <div
         {...aria}
         role="radiogroup"
         className="flex shrink-0 gap-2.5"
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
               className="size-6 cursor-pointer appearance-none rounded-full bg-primary outline-offset-2 outline-primary transition duration-300 ease-goo checked:outline-2 hover:scale-115 focus-visible:ring-4 focus-visible:ring-ring/60"
               onChange={() => update({ primaryColor: color })}
            />
         ))}
      </div>
   );
}

function LanguageChoice({ aria, value }: { aria: AriaIds; value: Settings["language"] }) {
   return (
      <Select
         value={value}
         onValueChange={language => update({ language: language as Settings["language"] })}
      >
         <SelectTrigger
            {...aria}
            className="w-36"
         >
            <SelectValue />
         </SelectTrigger>
         <SelectContent>
            {LANGUAGES.map(language => (
               <SelectItem
                  key={language}
                  value={language}
               >
                  {LANGUAGE_NAMES[language]}
               </SelectItem>
            ))}
         </SelectContent>
      </Select>
   );
}
