import { Outlet, useLocation } from "react-router";
import { cn } from "@/lib/utils";
import { IdleDialog } from "./idle-dialog";
import { Sidebar } from "./sidebar";

/** The frame of every page that is not as tall as the window. */
export function PageFrame() {
   return (
      <div className="mx-auto max-w-4xl animate-page-in px-8 py-9">
         <Outlet />
      </div>
   );
}

export function AppLayout() {
   const { pathname } = useLocation();
   // The chat keeps its own scroll position, and stays when the first message gives it an address.
   const isChat = pathname.startsWith("/chat");
   return (
      <div className="flex h-screen overflow-hidden">
         <Sidebar />
         <main
            // A new page starts at the top and plays its entrance.
            key={isChat ? "chat" : pathname}
            id="content"
            tabIndex={-1}
            className={cn("min-w-0 flex-1 overflow-y-auto outline-none [scrollbar-width:thin]", !isChat && "[scrollbar-gutter:stable]")}
         >
            <Outlet />
         </main>
         <IdleDialog />
      </div>
   );
}
