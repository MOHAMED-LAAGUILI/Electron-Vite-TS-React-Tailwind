import { IconChevronDown } from "@tabler/icons-react";
import { motion } from "motion/react";
import type React from "react";
import { createContext, useContext, useState } from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export interface Links {
   label: string;
   href: string;
   icon?: React.JSX.Element | React.ReactNode;
   onClick?: () => void;
   hasDropdown?: boolean;
   sublinks?: Links[];
}

interface SidebarContextProps {
   open: boolean;
   setOpen: React.Dispatch<React.SetStateAction<boolean>>;
   animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useSidebar = () => {
   const context = useContext(SidebarContext);
   if (!context) {
      throw new Error("useSidebar must be used within a SidebarProvider");
   }
   return context;
};

export const SidebarProvider = ({
   children,
   open: openProp,
   setOpen: setOpenProp,
   animate = true,
}: {
   children: React.ReactNode;
   open?: boolean;
   setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
   animate?: boolean;
}) => {
   const [openState, setOpenState] = useState(false);

   const open = openProp !== undefined ? openProp : openState;
   const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

   return <SidebarContext.Provider value={{ animate: animate, open, setOpen }}>{children}</SidebarContext.Provider>;
};

export const Sidebar = ({
   children,
   open,
   setOpen,
   animate,
}: {
   children: React.ReactNode;
   open?: boolean;
   setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
   animate?: boolean;
}) => {
   return (
      <SidebarProvider
         open={open}
         setOpen={setOpen}
         animate={animate}
      >
         {children}
      </SidebarProvider>
   );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
   return (
      <>
         <DesktopSidebar {...props} />
         {/*
      <MobileSidebar {...props} />
      */}
      </>
   );
};

export const DesktopSidebar = ({ className, children, ...props }: React.ComponentProps<typeof motion.div>) => {
   const { open, setOpen, animate } = useSidebar();
   return (
      <>
         <motion.div
            className={cn("flex h-full px-4 py-4 flex-col bg-neutral-100 dark:bg-neutral-800 shrink-0", className)}
            initial={{ width: "60px" }}
            animate={{
               width: animate ? (open ? "220px" : "60px") : "220px",
            }}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            {...props}
         >
            {children}
         </motion.div>
      </>
   );
};

export const SidebarLink = ({ link, className, ...props }: { link: Links; className?: string }) => {
   const { open, animate } = useSidebar();

   const handleClick = (e: React.MouseEvent) => {
      if (link.onClick) {
         e.preventDefault();
         link.onClick();
      }
   };

   return (
      <Link
         to={link.href}
         onClick={handleClick}
         className={cn("flex items-center justify-start gap-2  group/sidebar py-2", className)}
         {...props}
      >
         {link.icon}

         <motion.span
            animate={{
               display: animate ? (open ? "inline-block" : "none") : "inline-block",
               opacity: animate ? (open ? 1 : 0) : 1,
            }}
            className="text-neutral-700 dark:text-neutral-200 text-sm group-hover/sidebar:translate-x-1 rtl:group-hover/sidebar:-translate-x-1 transition duration-150 whitespace-pre inline-block p-0! m-0!"
         >
            {link.label}
         </motion.span>

         {link.hasDropdown && (
            <motion.div
               animate={{
                  display: animate ? (open ? "inline-block" : "none") : "inline-block",
                  opacity: animate ? (open ? 1 : 0) : 1,
                  rotate: open ? 180 : 0,
               }}
               className="ml-auto"
            >
               <IconChevronDown className="h-4 w-4 text-neutral-700 dark:text-neutral-200" />
            </motion.div>
         )}
      </Link>
   );
};
