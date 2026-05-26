"use client"

import { BookOpen, Download, Type, BarChart, Workflow, Lightbulb, FileText, TrendingUp, ArrowRight, FileTextIcon, Sparkles, Rss } from "lucide-react"

import {
  MotionNavigationMenu,
  MotionNavigationMenuContent,
  MotionNavigationMenuItem,
  MotionNavigationMenuLink,
  MotionNavigationMenuList,
  MotionNavigationMenuTrigger,
} from "@/components/unlumen-ui/motion-navigation-menu"
import { AnimatedThemeToggler } from "../ui/animated-theme-toggler"

const listHighlightClassName = "bg-primary/10 rounded-lg";
const contentHighlightClassName =
  "bg-primary/10 rounded-lg ring-1 ring-primary/15";

const components: { title: string; href: string; description: string }[] = [
  {
    title: "Alert Dialog",
    href: "/docs/primitives/alert-dialog",
    description:
      "A modal dialog that interrupts the user with important content and expects a response.",
  },
  {
    title: "Hover Card",
    href: "/docs/primitives/hover-card",
    description:
      "For sighted users to preview content available behind a link.",
  },
  {
    title: "Progress",
    href: "/docs/primitives/progress",
    description:
      "Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.",
  },
  {
    title: "Scroll-area",
    href: "/docs/primitives/scroll-area",
    description: "Visually or semantically separates content.",
  },
  {
    title: "Tabs",
    href: "/docs/primitives/tabs",
    description:
      "A set of layered sections of content—known as tab panels—that are displayed one at a time.",
  },
  {
    title: "Tooltip",
    href: "/docs/primitives/tooltip",
    description:
      "A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.",
  },
];

export default function HeaderMenu() {
  return (
    <div className="flex items-center">
      <MotionNavigationMenu
        viewportClassName="bg-background border border-border shadow-md"
        springStiffness={350}
        springDamping={32}
      >
        <MotionNavigationMenuList highlightClassName={listHighlightClassName} className="gap-0.5">
          <MotionNavigationMenuItem>
            <MotionNavigationMenuLink
              href="/"
              className="px-2 py-1 text-xs font-medium"
            >
              Home
            </MotionNavigationMenuLink>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem>
            <MotionNavigationMenuLink
              href="/about"
              className="px-2 py-1 text-xs font-medium"
            >
              About
            </MotionNavigationMenuLink>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem>
            <MotionNavigationMenuLink
              href="/settings"
              className="px-2 py-1 text-xs font-medium"
            >
              Settings
            </MotionNavigationMenuLink>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem value="products">
            <MotionNavigationMenuTrigger className="text-xs px-2 py-1 h-7">Products</MotionNavigationMenuTrigger>
            <MotionNavigationMenuContent
              highlightClassName={contentHighlightClassName}
            >
              <div className="grid w-[500px] grid-cols-[200px_1fr] gap-4">
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-2">
                    <BarChart className="h-4 w-4" />
                    <span className="text-xs font-medium">Command center</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">
                    Overview of your analytics and metrics.
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <MotionNavigationMenuLink href="/analytics">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Analytics</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                  <MotionNavigationMenuLink href="/automation">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Workflow className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Automation</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                  <MotionNavigationMenuLink href="/insights">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Insights</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                  <MotionNavigationMenuLink href="/reports">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Reports</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                </div>
              </div>
            </MotionNavigationMenuContent>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem value="resources">
            <MotionNavigationMenuTrigger className="text-xs px-2 py-1 h-7">Resources</MotionNavigationMenuTrigger>
            <MotionNavigationMenuContent
              highlightClassName={contentHighlightClassName}
            >
              <div className="grid w-[500px] grid-cols-[200px_1fr] gap-4">
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4" />
                    <span className="text-xs font-medium">Resources</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">
                    Documentation, guides, and helpful materials.
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <MotionNavigationMenuLink href="/blog">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Rss className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Blog</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                  <MotionNavigationMenuLink href="/documentation">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileTextIcon className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Documentation</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                  <MotionNavigationMenuLink href="/guides">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Guides</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                  <MotionNavigationMenuLink href="/tutorials">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span className="text-xs font-medium">Tutorials</span>
                      </div>
                      <ArrowRight className="h-3 w-3" />
                    </div>
                  </MotionNavigationMenuLink>
                </div>
              </div>
            </MotionNavigationMenuContent>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem value="getting-started">
            <MotionNavigationMenuTrigger className="text-xs px-2 py-1 h-7">Getting started</MotionNavigationMenuTrigger>
            <MotionNavigationMenuContent
              highlightClassName={contentHighlightClassName}
            >
              <div className="grid w-[400px] gap-1">
                <MotionNavigationMenuLink href="/docs">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">Introduction</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">
                    Re-usable components built with Tailwind CSS.
                  </span>
                </MotionNavigationMenuLink>
                <MotionNavigationMenuLink href="/docs/installation">
                  <div className="flex items-center gap-2">
                    <Download className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">Installation</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">
                    How to install dependencies and structure your app.
                  </span>
                </MotionNavigationMenuLink>
                <MotionNavigationMenuLink href="/docs/primitives/typography">
                  <div className="flex items-center gap-2">
                    <Type className="h-3.5 w-3.5" />
                    <span className="text-xs font-medium">Typography</span>
                  </div>
                  <span className="text-muted-foreground text-[10px]">
                    Styles for headings, paragraphs, lists...etc
                  </span>
                </MotionNavigationMenuLink>
              </div>
            </MotionNavigationMenuContent>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem value="components" className="hidden md:flex">
            <MotionNavigationMenuTrigger className="text-xs px-2 py-1 h-7">Components</MotionNavigationMenuTrigger>
            <MotionNavigationMenuContent
              highlightClassName={contentHighlightClassName}
            >
              <div className="grid w-[400px] grid-cols-2 gap-1 md:w-[500px] lg:w-[600px]">
                {components.map((component) => (
                  <MotionNavigationMenuLink key={component.title} href={component.href}>
                    <span className="text-xs font-medium">{component.title}</span>
                    <span className="text-muted-foreground text-[10px]">
                      {component.description}
                    </span>
                  </MotionNavigationMenuLink>
                ))}
              </div>
            </MotionNavigationMenuContent>
          </MotionNavigationMenuItem>
          <MotionNavigationMenuItem>
            <MotionNavigationMenuLink
              href="/docs"
              className="px-2 py-1 text-xs font-medium"
            >
              Docs
            </MotionNavigationMenuLink>
          </MotionNavigationMenuItem>
        </MotionNavigationMenuList>
      </MotionNavigationMenu>
      <div className="ml-auto">
        <AnimatedThemeToggler />
      </div>
    </div>
  )
}
