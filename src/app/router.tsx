import { createHashRouter } from "react-router";
import { AppLayout, PageFrame } from "@/components/layout/app-layout";
import { RouteError } from "@/components/route-error";
import { requireUser, SESSION_ROUTE_ID } from "./session";

/** Pages are loaded on demand, so each one becomes its own chunk. */
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });

export const router = createHashRouter([
   {
      ErrorBoundary: RouteError,
      HydrateFallback: () => null,
      children: [
         { lazy: page(() => import("@/pages/login")), path: "login" },
         {
            Component: AppLayout,
            children: [
               {
                  // Below the layout, so that navigation survives a page that crashes.
                  ErrorBoundary: RouteError,
                  children: [
                     { lazy: page(() => import("@/pages/chat")), path: "chat/:chatId?" },
                     {
                        Component: PageFrame,
                        children: [
                           { index: true, lazy: page(() => import("@/pages/dashboard")) },
                           { lazy: page(() => import("@/pages/todos")), path: "todos" },
                           { lazy: page(() => import("@/pages/system")), path: "system" },
                           { lazy: page(() => import("@/pages/buttons")), path: "components/buttons" },
                           { lazy: page(() => import("@/pages/about")), path: "about" },
                           { lazy: page(() => import("@/pages/not-found")), path: "*" },
                        ],
                     },
                  ],
               },
            ],
            id: SESSION_ROUTE_ID,
            loader: requireUser,
         },
      ],
   },
]);
