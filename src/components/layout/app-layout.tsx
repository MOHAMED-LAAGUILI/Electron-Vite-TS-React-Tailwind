import { Outlet, useLocation } from "react-router";
import { IdleDialog } from "./idle-dialog";
import { Sidebar } from "./sidebar";

export function AppLayout() {
   const { pathname } = useLocation();
   return (
      <div className="flex h-screen overflow-hidden">
         <Sidebar />
         <main
            // A new page starts at the top and plays its entrance.
            key={pathname}
            id="content"
            tabIndex={-1}
            className="min-w-0 flex-1 overflow-y-auto outline-none [scrollbar-gutter:stable] [scrollbar-width:thin]"
         >
            <div className="mx-auto max-w-4xl animate-page-in px-8 py-9">
               <Outlet />
            </div>
         </main>
         <IdleDialog />
      </div>
   );
}
