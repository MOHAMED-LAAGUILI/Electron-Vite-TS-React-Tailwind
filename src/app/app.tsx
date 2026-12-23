import { RouterProvider } from "react-router/dom";
import { Toaster } from "sonner";
import { Backdrop } from "@/components/backdrop";
import { GooFilter } from "@/components/goo";
import { router } from "./router";

const TOAST_COLORS = {
   "--normal-bg": "var(--popover)",
   "--normal-border": "var(--border)",
   "--normal-text": "var(--popover-foreground)",
} as React.CSSProperties;

export default function App() {
   return (
      <>
         <GooFilter />
         <Backdrop />
         <RouterProvider router={router} />
         <Toaster
            position="bottom-right"
            style={TOAST_COLORS}
            theme="system"
         />
      </>
   );
}
