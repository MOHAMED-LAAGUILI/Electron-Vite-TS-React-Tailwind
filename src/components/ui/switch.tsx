import { Switch as SwitchPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
   return (
      <SwitchPrimitive.Root
         data-slot="switch"
         className={cn(
            "group inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-muted-foreground/60 p-0.5 transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-[state=checked]:bg-primary",
            className
         )}
         {...props}
      >
         <SwitchPrimitive.Thumb className="size-4 rounded-full bg-white shadow-sm transition-transform duration-200 ease-soft data-[state=checked]:translate-x-4" />
      </SwitchPrimitive.Root>
   );
}
