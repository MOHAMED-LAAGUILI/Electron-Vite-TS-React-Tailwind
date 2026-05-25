import { ReactNode } from "react"
import HeaderMenu from "./HeaderMenu"
import LeftSidebar from "./LeftSidebar"
import Footer from "./Footer"
import RootLayout from "@/components/layout/RootLayout";

interface LayoutProps {
  children: ReactNode
}

export default function Layout({ children }: LayoutProps) {
  return (
    <RootLayout>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <LeftSidebar />
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="shrink-0 border-b border-border bg-background p-4">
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
