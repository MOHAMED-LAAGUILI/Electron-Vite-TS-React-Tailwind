import { Switch as SwitchPrimitive } from "radix-ui";
import type * as React from "react";
import { cn } from "@/lib/utils";

export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
   return (
      <SwitchPrimitive.Root
         data-slot="switch"
         className={cn(
            "group inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-muted-foreground/60 bg-muted p-0.5 transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary",
            className
         )}
         {...props}
      >
         <SwitchPrimitive.Thumb className="h-5 w-5 rounded-full bg-muted-foreground transition-all duration-500 ease-goo group-active:w-7 data-[state=checked]:translate-x-5.5 data-[state=checked]:bg-primary-foreground group-active:data-[state=checked]:translate-x-3.5" />
      </SwitchPrimitive.Root>
   );
}
