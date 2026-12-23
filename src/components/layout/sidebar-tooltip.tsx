import type { ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface SidebarTooltipProps {
   children: ReactElement;
   /** Off while the item shows its own label. */
   enabled: boolean;
   label: string;
}

/** Names an item of the sidebar that shows only its icon, on hover and on keyboard focus. */
export function SidebarTooltip({ children, enabled, label }: SidebarTooltipProps) {
   return (
      <Tooltip>
         <TooltipTrigger asChild>{children}</TooltipTrigger>
         {enabled && (
            <TooltipContent
               side="right"
               sideOffset={10}
            >
               {label}
            </TooltipContent>
         )}
      </Tooltip>
   );
}
