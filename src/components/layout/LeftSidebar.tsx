import { IconBrandTabler, IconChecklist, IconFile, IconLogin, IconLogout, IconSettings, IconUserBolt } from "@tabler/icons-react";
import { APP_INFO } from "global/app-info";
import { InfoIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
//import userLogo from "/images/ml.png"
import AgentAvatar from "../smoothui/agent-avatar";
import type { Links } from "../ui/sidebar";
import { Sidebar, SidebarBody, SidebarLink, useSidebar } from "../ui/sidebar";

function SidebarContent() {
   const navigate = useNavigate();
   const { open } = useSidebar();
   const [isAuthenticated, setIsAuthenticated] = useState(false);
   const [isBlankDropdownOpen, setIsBlankDropdownOpen] = useState(false);

   useEffect(() => {
      if (!open) {
         setIsBlankDropdownOpen(false);
      }
   }, [open]);

   useEffect(() => {
      const checkAuth = async () => {
         try {
            const authenticated = await window.authAPI.isAuthenticated();
            setIsAuthenticated(authenticated);
         } catch (error) {
            console.error("Auth check failed:", error);
            setIsAuthenticated(false);
         }
      };
      checkAuth();
   }, []);

   const handleLogout = async () => {
      try {
         await window.authAPI.logout();
         navigate("/login");
      } catch (error) {
         console.error("Logout failed:", error);
      }
   };

   const links: Links[] = [
      {
         href: "/",
         icon: <IconBrandTabler className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "Home",
      },
      {
         href: "/profile",
         icon: <IconUserBolt className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "Profile",
      },
      {
         href: "/todos",
         icon: <IconChecklist className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "Todo List",
      },

      {
         href: "/404",
         icon: <IconChecklist className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "404",
      },
      {
         hasDropdown: true,
         href: "/blank",
         icon: <IconFile className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "Blank",
         onClick: () => setIsBlankDropdownOpen(!isBlankDropdownOpen),
         sublinks: [
            {
               href: "/blank",
               icon: <IconFile className="h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-200" />,
               label: "Blank",
            },
            {
               href: "/blank2",
               icon: <IconFile className="h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-200" />,
               label: "Blank 2",
            },
            {
               href: "/blank3",
               icon: <IconFile className="h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-200" />,
               label: "Blank 3",
            },
            {
               href: "/blank4",
               icon: <IconFile className="h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-200" />,
               label: "Blank 4",
            },
            {
               href: "/blank5",
               icon: <IconFile className="h-4 w-4 shrink-0 text-neutral-700 dark:text-neutral-200" />,
               label: "Blank 5",
            },
         ],
      },
      {
         href: "/settings",
         icon: <IconSettings className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "Settings",
      },
      {
         href: "/system-info",
         icon: <InfoIcon className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
         label: "System Info",
      },
   ];

   const authLinks: Links[] = isAuthenticated
      ? [
           {
              href: "#",
              icon: <IconLogout className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
              label: "Logout",
              onClick: handleLogout,
           },
        ]
      : [
           {
              href: "/login",
              icon: <IconLogin className="h-5 w-5 shrink-0 text-neutral-700 dark:text-neutral-200" />,
              label: "Login",
           },
        ];

   const allLinks = [...links, ...authLinks];

   return (
      <SidebarBody className="justify-between gap-10">
         <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            <Logo />
            <div className="mt-5 flex flex-col gap-2">
               {allLinks.map((link, idx) => (
                  <div key={idx}>
                     <SidebarLink link={link} />
                     <AnimatePresence>
                        {link.hasDropdown && isBlankDropdownOpen && (
                           <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="ml-4 overflow-hidden"
                           >
                              {link.sublinks?.map((sublink: Links, subIdx: number) => (
                                 <SidebarLink
                                    key={subIdx}
                                    link={sublink}
                                 />
                              ))}
                           </motion.div>
                        )}
                     </AnimatePresence>
                  </div>
               ))}
            </div>
         </div>
         <div>
            <SidebarLink
               link={{
                  href: "/profile",
                  icon: (
                     <AgentAvatar
                        seed="Lucas"
                        size={30}
                     />
                  ),
                  label: "ADMIN",
               }}
            />
         </div>
      </SidebarBody>
   );
}

export default function LeftSidebar() {
   return (
      <Sidebar>
         <SidebarContent />
      </Sidebar>
   );
}
export const Logo = () => {
   return (
      <a
         href="/"
         className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
      >
         <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
         <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-medium whitespace-pre text-black dark:text-white"
         >
            {APP_INFO.appName}
         </motion.span>
      </a>
   );
};
export const LogoIcon = () => {
   return (
      <Link
         to="/"
         className="relative z-20 flex items-center space-x-2 py-1 text-sm font-normal text-black"
      >
         <div className="h-5 w-6 shrink-0 rounded-tl-lg rounded-tr-sm rounded-br-lg rounded-bl-sm bg-black dark:bg-white" />
      </Link>
   );
};
