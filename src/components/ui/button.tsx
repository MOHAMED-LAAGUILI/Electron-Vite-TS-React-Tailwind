import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
   "group/button inline-flex shrink-0 items-center justify-center relative isolate overflow-hidden rounded-xl border border-transparent text-sm font-medium whitespace-nowrap transition duration-300 ease-goo before:absolute before:inset-x-[-20%] before:top-full before:-z-10 before:aspect-square before:rounded-full before:bg-current before:opacity-15 before:transition-transform before:duration-500 before:ease-out hover:before:-translate-y-3/4 outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 active:scale-95 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
   {
      defaultVariants: {
         size: "default",
         variant: "default",
      },
      variants: {
         size: {
            default:
               "h-8 gap-1.5 px-3 text-sm has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3.5",
            icon: "size-7 [&_svg:not([class*='size-'])]:size-3.5",
            "icon-lg": "size-9 [&_svg:not([class*='size-'])]:size-4",
            "icon-sm": "size-6 [&_svg:not([class*='size-'])]:size-3",
            "icon-xs": "size-5 rounded-sm [&_svg:not([class*='size-'])]:size-2.5",
            lg: "h-9 gap-1.5 px-4 text-sm has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [&_svg:not([class*='size-'])]:size-4",
            sm: "h-6 gap-1 px-2 text-xs/relaxed has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3",
            xs: "h-5 gap-1 rounded-sm px-2 text-[0.625rem] has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-2.5",
         },
         variant: {
            default: "bg-primary text-primary-foreground",
            destructive:
               "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
            ghost: "hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
            link: "text-primary underline-offset-4 hover:underline",
            outline:
               "border-muted-foreground/40 hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-input/30",
            secondary:
               "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
         },
      },
   }
);

function Button({
   className,
   variant = "default",
   size = "default",
   asChild = false,
   ...props
}: React.ComponentProps<"button"> &
   VariantProps<typeof buttonVariants> & {
      asChild?: boolean;
   }) {
   const Comp = asChild ? Slot.Root : "button";

   return (
      <Comp
         data-slot="button"
         data-variant={variant}
         data-size={size}
         className={cn(buttonVariants({ className, size, variant }))}
         {...props}
      />
   );
}

export { Button, buttonVariants };
