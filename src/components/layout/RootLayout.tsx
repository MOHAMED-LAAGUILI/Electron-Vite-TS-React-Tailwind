import { ReactNode, useEffect } from "react"
import { Toaster } from "sonner"

interface LayoutProps {
  children: ReactNode
}

const appName = "My Electron App Title"
const author = "Your Name"
const description = "A modern Electron application built with Vite, React, TypeScript, and Tailwind CSS"

export default function RootLayout({ children }: LayoutProps) {
  useEffect(() => {
    document.title = appName

    const setMetaTag = (name: string, content: string) => {
      let meta = document.querySelector(`meta[name="${name}"]`)
      if (!meta) {
        meta = document.createElement('meta')
        meta.setAttribute('name', name)
        document.head.appendChild(meta)
      }
      meta.setAttribute('content', content)
    }

    setMetaTag('description', description)
    setMetaTag('author', author)
    setMetaTag('application-name', appName)
  }, [])

  return (
    <>
      <Toaster/>
      {children}
    </>
  )
}
