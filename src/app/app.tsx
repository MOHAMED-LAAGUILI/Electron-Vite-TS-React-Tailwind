import { RouterProvider } from "react-router/dom";
import { Backdrop } from "@/components/backdrop";
import { GooFilter } from "@/components/goo";
import { Toaster } from "@/components/toaster";
import { UpdateDialog } from "@/components/update-dialog";
import { router } from "./router";

export default function App() {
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
