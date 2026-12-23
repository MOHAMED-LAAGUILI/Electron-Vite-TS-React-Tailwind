import { ChevronLeft, Cpu, Info, LayoutDashboard, ListTodo, LogOut, type LucideIcon, Settings, UserRound } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useUser } from "@/app/session";
import { GooIndicator } from "@/components/goo";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useOnline } from "@/hooks/use-online";
import { useSettings } from "@/hooks/use-settings";
import { attempt } from "@/lib/attempt";
import { cn } from "@/lib/utils";
import { APP_INFO } from "../../../shared/app-info";
import { SidebarTooltip } from "./sidebar-tooltip";
import { UpdateButton } from "./update-button";

const LINKS = [
   { icon: LayoutDashboard, label: "nav.dashboard", to: "/" },
   { icon: ListTodo, label: "nav.todos", to: "/todos" },
   { icon: Cpu, label: "nav.system", to: "/system" },
   { icon: UserRound, label: "nav.profile", to: "/profile" },
   { icon: Settings, label: "nav.settings", to: "/settings" },
   { icon: Info, label: "nav.about", to: "/about" },
] as const satisfies { icon: LucideIcon; label: string; to: string }[];

export function Sidebar() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const { pathname } = useLocation();
   const user = useUser();
   const [hovered, setHovered] = useState<number | null>(null);

   const settings = useSettings();

   const signOut = () =>
      attempt(async () => {
         await window.api.auth.logout();
         await navigate("/login");
      });

   // Waits for the stored width, because starting with the wrong one would show the sidebar resizing.
   if (!settings) return null;

   const collapsed = settings.sidebarCollapsed;
   const toggleLabel = t(collapsed ? "nav.expand" : "nav.collapse");
   // Labels only fade out, so that screen readers still get them.
   const labelClass = cn("truncate transition-opacity duration-300", collapsed && "opacity-0");

   return (
      // Not hoverable, because reaching for a tooltip would block the ones of the items next to it.
      <TooltipProvider
         delayDuration={200}
         disableHoverableContent
      >
         <aside
            className={cn(
               "relative my-3 ms-3 flex shrink-0 flex-col rounded-2xl glass p-2 transition-[width] duration-300 ease-out",
               // Exactly one square navigation item plus the padding and border.
               collapsed ? "w-[calc(3.5rem+2px)]" : "w-52"
            )}
         >
            <button
               type="button"
               aria-expanded={!collapsed}
               aria-label={toggleLabel}
               title={toggleLabel}
               className="absolute -end-3 top-4 z-10 grid size-6 place-items-center rounded-full border border-muted-foreground/40 bg-popover shadow-sm outline-none transition duration-500 ease-goo hover:scale-115 hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
               onClick={() => attempt(() => window.api.settings.update({ sidebarCollapsed: !collapsed }))}
            >
               <ChevronLeft
                  aria-hidden
                  className={cn("size-3.5 transition-transform duration-500 ease-goo", collapsed && "rotate-180")}
               />
            </button>
            {/* A button, because a "#content" link would be taken for a route by the hash router. */}
            <div className="sr-only focus-within:not-sr-only">
               <Button
                  className="mb-2 h-8 px-3"
                  onClick={() => document.getElementById("content")?.focus()}
               >
                  {t("nav.skip")}
               </Button>
            </div>
            <div className="flex items-center gap-2 p-2 pb-3">
               <img
                  src="/icons/256x256.png"
                  alt=""
                  className="size-6 shrink-0"
               />
               <p className={cn("text-sm font-semibold tracking-tight", labelClass)}>{APP_INFO.name}</p>
            </div>
            <nav aria-label={t("nav.main")}>
               <ul
                  className="relative isolate"
                  onPointerLeave={() => setHovered(null)}
               >
                  <li
                     aria-hidden
                     className="contents"
                  >
                     <GooIndicator
                        axis="y"
                        active={LINKS.findIndex(({ to }) => to === pathname)}
                        count={LINKS.length}
                        hovered={hovered}
                     />
                  </li>
                  {LINKS.map(({ icon: Icon, label, to }, index) => (
                     <li
                        key={to}
                        onPointerEnter={() => setHovered(index)}
                     >
                        <SidebarTooltip
                           enabled={collapsed}
                           label={t(label)}
                        >
                           <NavLink
                              to={to}
                              end
                              className={cn(
                                 "group relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                                 to === pathname ? "text-primary-foreground" : "text-foreground"
                              )}
                           >
                              <Icon
                                 aria-hidden
                                 className="size-4 shrink-0 transition duration-300 group-hover:scale-110 group-hover:text-primary-foreground"
                              />
                              <span className={labelClass}>{t(label)}</span>
                           </NavLink>
                        </SidebarTooltip>
                     </li>
                  ))}
               </ul>
            </nav>
            <div className="mt-auto mb-2">
               <UpdateButton collapsed={collapsed} />
            </div>
            <div className="flex items-center gap-1 border-t pt-2">
               {!collapsed && (
                  <div className="min-w-0 flex-1 ps-2">
                     <p className="truncate text-sm font-medium">{user.name}</p>
                     <NetworkStatus email={user.email} />
                  </div>
               )}
               <SidebarTooltip
                  enabled={collapsed}
                  label={t("nav.signOut")}
               >
                  <Button
                     variant="ghost"
                     size="icon-lg"
                     aria-label={t("nav.signOut")}
                     title={collapsed ? undefined : t("nav.signOut")}
                     className="size-10"
                     onClick={signOut}
                  >
                     <LogOut aria-hidden />
                  </Button>
               </SidebarTooltip>
            </div>
         </aside>
      </TooltipProvider>
   );
}

/** The user's email with a green dot, replaced by a warning while there is no connection. */
function NetworkStatus({ email }: { email: string }) {
   const { t } = useTranslation();
   const online = useOnline();
   return (
      <p
         role="status"
         className="flex items-center gap-1.5 text-xs text-muted-foreground"
      >
         <span
            aria-hidden
            className={cn("size-1.5 shrink-0 rounded-full", online ? "bg-green-600" : "bg-destructive")}
         />
         <span
            className="truncate"
            title={online ? t("status.online") : undefined}
         >
            {online ? email : t("status.offline")}
         </span>
      </p>
   );
}
