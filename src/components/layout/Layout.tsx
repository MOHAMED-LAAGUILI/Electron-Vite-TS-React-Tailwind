import { ReactNode } from "react"
import HeaderMenu from "./HeaderMenu"
import LeftSidebar from "./LeftSidebar"
import Footer from "./Footer"
import RootLayout from "@/components/layout/RootLayout";
import { DotPattern } from "@/components/ui/dot-pattern";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <RootLayout>
      <div className="flex h-screen w-full overflow-hidden bg-background relative">
        <DotPattern
          className={cn(
            "[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
          )}
        />
        <LeftSidebar />
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden relative z-10">
          <div className="shrink-0 border-b border-border bg-background px-3 py-1">
            <HeaderMenu />
          </div>
          <div className="flex-1 overflow-auto">
            {children}
          </div>
          <Footer />
        </main>
      </div>
    </RootLayout>
  )
}
