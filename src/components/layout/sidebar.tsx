import {
   ChevronDown,
   Cpu,
   Info,
   LayoutDashboard,
   ListTodo,
   LogOut,
   type LucideIcon,
   PanelLeft,
   Settings,
   SquareMousePointer,
   SquarePen,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation, useNavigate } from "react-router";
import { useUser } from "@/app/session";
import { ChatList } from "@/components/chat/chat-list";
import { GooIndicator } from "@/components/goo";
import { SettingsDialog } from "@/components/settings-dialog";
import { Button } from "@/components/ui/button";
import { DialogTrigger } from "@/components/ui/dialog";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useOnline } from "@/hooks/use-online";
import { useSettings } from "@/hooks/use-settings";
import { attempt } from "@/lib/attempt";
import { cn } from "@/lib/utils";
import { APP_INFO } from "../../../shared/app-info";
import { SidebarTooltip } from "./sidebar-tooltip";
import { UpdateButton } from "./update-button";

const PAGES = [
   { icon: SquarePen, label: "nav.newChat", to: "/chat" },
   { icon: LayoutDashboard, label: "nav.dashboard", to: "/" },
   { icon: ListTodo, label: "nav.todos", to: "/todos" },
   { icon: Cpu, label: "nav.system", to: "/system" },
   { icon: Info, label: "nav.about", to: "/about" },
] as const satisfies NavItem[];

const COMPONENTS = [{ icon: SquareMousePointer, label: "nav.buttons", to: "/components/buttons" }] as const satisfies NavItem[];

const ROW =
   "relative flex h-9 w-full items-center gap-3 rounded-xl px-2.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset";

interface NavItem {
   icon: LucideIcon;
   label: string;
   to: string;
}

export function Sidebar() {
   const { t } = useTranslation();
   const navigate = useNavigate();
   const user = useUser();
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

   return (
      // Not hoverable, because reaching for a tooltip would block the ones of the items next to it.
      <TooltipProvider
         delayDuration={200}
         disableHoverableContent
      >
         <aside
            className={cn(
               "flex shrink-0 flex-col overflow-hidden border-e bg-sidebar p-2 transition-[width] duration-300 ease-out",
               // Exactly one square item plus the padding and border.
               collapsed ? "w-[calc(3.25rem+1px)]" : "w-60"
            )}
         >
            {/* A button, because a "#content" link would be taken for a route by the hash router. */}
            <div className="sr-only focus-within:not-sr-only">
               <Button
                  className="mb-2 h-8 px-3"
                  onClick={() => document.getElementById("content")?.focus()}
               >
                  {t("nav.skip")}
               </Button>
            </div>
            <div className="mb-3 flex h-9 items-center">
               {!collapsed && (
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 ps-2">
                     <img
                        src="/icons/256x256.png"
                        alt=""
                        className="size-5 shrink-0"
                     />
                     <p className="truncate text-sm font-semibold tracking-tight">{APP_INFO.name}</p>
                  </div>
               )}
               <SidebarTooltip
                  enabled={collapsed}
                  label={toggleLabel}
               >
                  <Button
                     variant="ghost"
                     size="icon-lg"
                     aria-expanded={!collapsed}
                     aria-label={toggleLabel}
                     title={collapsed ? undefined : toggleLabel}
                     className="aria-expanded:bg-transparent"
                     onClick={() => attempt(() => window.api.settings.update({ sidebarCollapsed: !collapsed }))}
                  >
                     <PanelLeft aria-hidden />
                  </Button>
               </SidebarTooltip>
            </div>
            <nav
               aria-label={t("nav.main")}
               className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto [scrollbar-width:thin]"
            >
               <NavList
                  collapsed={collapsed}
                  items={PAGES}
               />
               <SettingsDialog>
                  <SidebarTooltip
                     enabled={collapsed}
                     label={t("nav.settings")}
                  >
                     <DialogTrigger className={cn(ROW, "hover:bg-muted/60")}>
                        <RowContent
                           collapsed={collapsed}
                           icon={Settings}
                           label={t("nav.settings")}
                        />
                     </DialogTrigger>
                  </SidebarTooltip>
               </SettingsDialog>
               <NavSection
                  collapsed={collapsed}
                  items={COMPONENTS}
                  label={t("nav.components")}
               />
               {!collapsed && <ChatList />}
            </nav>
            <div className="my-2">
               <UpdateButton collapsed={collapsed} />
            </div>
            <div className="-mx-2 flex items-center gap-2.5 border-t px-2 pt-2">
               {!collapsed && (
                  <>
                     <span
                        aria-hidden
                        className="ms-1 grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-xs font-semibold text-background uppercase"
                     >
                        {user.name.charAt(0)}
                     </span>
                     <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <NetworkStatus email={user.email} />
                     </div>
                  </>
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

interface NavListProps {
   collapsed: boolean;
   items: typeof PAGES | typeof COMPONENTS;
}

function NavList({ collapsed, items }: NavListProps) {
   const { t } = useTranslation();
   const { pathname } = useLocation();
   return (
      <ul className="relative isolate">
         <li
            aria-hidden
            className="contents"
         >
            <GooIndicator
               axis="y"
               active={items.findIndex(({ to }) => to === pathname)}
               count={items.length}
            />
         </li>
         {items.map(({ icon, label, to }) => (
            <li key={to}>
               <SidebarTooltip
                  enabled={collapsed}
                  label={t(label)}
               >
                  <NavLink
                     to={to}
                     end
                     className={cn(ROW, to !== pathname && "hover:bg-muted/60")}
                  >
                     <RowContent
                        collapsed={collapsed}
                        icon={icon}
                        label={t(label)}
                     />
                  </NavLink>
               </SidebarTooltip>
            </li>
         ))}
      </ul>
   );
}

function RowContent({ collapsed, icon: Icon, label }: { collapsed: boolean; icon: LucideIcon; label: string }) {
   return (
      <>
         <Icon
            aria-hidden
            className="size-4 shrink-0"
         />
         {/* Only fades out, so that screen readers still get it. */}
         <span className={cn("truncate transition-opacity duration-300", collapsed && "opacity-0")}>{label}</span>
      </>
   );
}

/** Pages under a small heading that shows and hides them. */
function NavSection({ label, ...list }: NavListProps & { label: string }) {
   const { pathname } = useLocation();
   const [open, setOpen] = useState(() => list.items.some(({ to }) => to === pathname));
   return (
      <div className="mt-5">
         <SidebarTooltip
            enabled={list.collapsed}
            label={label}
         >
            <button
               type="button"
               aria-expanded={open}
               aria-label={label}
               className="flex h-8 w-full items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
               onClick={() => setOpen(!open)}
            >
               {!list.collapsed && <span className="truncate">{label}</span>}
               <ChevronDown
                  aria-hidden
                  className={cn(
                     "size-3.5 shrink-0 transition-transform duration-300 ease-soft",
                     list.collapsed && "mx-px",
                     !open && "-rotate-90"
                  )}
               />
            </button>
         </SidebarTooltip>
         {open && (
            <div className="animate-page-in">
               <NavList {...list} />
            </div>
         )}
      </div>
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
