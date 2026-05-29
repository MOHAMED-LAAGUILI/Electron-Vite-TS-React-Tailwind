import { ReactNode, useEffect } from "react"
import { Toaster } from "sonner"

interface LayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: LayoutProps) {
  useEffect(() => {
    document.title = "document.title"

    const setMetaTag = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`)
      if (!meta) {
        meta = document.createElement('meta')
        meta.setAttribute('name', name)
        document.head.appendChild(meta)
      }
      meta.setAttribute('content', content)
    }

    setMetaTag('description', 'A modern Electron application built with Vite, React, TypeScript, and Tailwind CSS')
    setMetaTag('keywords', 'Electron, Vite, React, TypeScript, Tailwind CSS, Desktop App')
    setMetaTag('author', '')
    setMetaTag('application-name', 'application-name')
  }, [])

  return (
    <>
      <Toaster/>
      {children}
    </>
  )
}
