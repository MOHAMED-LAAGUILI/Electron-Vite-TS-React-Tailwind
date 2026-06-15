import type { ReactNode } from "react";
import { Toaster } from "sonner";

interface LayoutProps {
   children: ReactNode;
}

export default function RootLayout({ children }: LayoutProps) {
   return (
      <>
         <Toaster />
         {children}
      </>
   );
}
