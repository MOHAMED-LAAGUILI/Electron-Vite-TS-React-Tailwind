import { useEffect } from "react";
import { RouterProvider } from "react-router/dom";
import { Backdrop } from "@/components/backdrop";
import { GooFilter } from "@/components/goo";
import { Toaster } from "@/components/toaster";
import { UpdateDialog } from "@/components/update-dialog";
import { attempt } from "@/lib/attempt";
import { revealTheme } from "@/lib/theme-reveal";
import { router } from "./router";

export default function App() {
   // The application menu and the tray leave a change of theme to this window, which animates it.
   useEffect(
      () =>
         window.api.settings.onThemeRequested(
            ({ theme, ...origin }) => void revealTheme(origin, () => attempt(() => window.api.settings.update({ theme })))
         ),
      []
   );

   return (
      <>
         <GooFilter />
         <Backdrop />
         <RouterProvider router={router} />
         <Toaster />
         <UpdateDialog />
      </>
   );
}
