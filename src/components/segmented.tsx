import type { LucideIcon } from "lucide-react";
import { useState } from "react";
import { GooIndicator } from "@/components/goo";
import { cn } from "@/lib/utils";

interface SegmentedProps<T extends string> {
   "aria-describedby"?: string;
   label: string;
   /** `button` is the one that was clicked. */
   onChange: (value: T, button: HTMLButtonElement) => void;
   /** An option with an icon shows only that; its label becomes the tooltip. */
   options: { icon?: LucideIcon; label: string; value: T }[];
   value: T;
}

/** A row of toggle buttons of which exactly one is on. */
export function Segmented<T extends string>({ label, onChange, options, value, ...props }: SegmentedProps<T>) {
   const [hovered, setHovered] = useState<number | null>(null);
   const hasIcons = options.some(option => option.icon);

   return (
      <fieldset
         {...props}
         className="w-fit shrink-0 rounded-2xl glass p-1"
      >
         <legend className="sr-only">{label}</legend>
         <div className="relative isolate grid auto-cols-fr grid-flow-col">
            <GooIndicator
               axis="x"
               active={options.findIndex(option => option.value === value)}
               count={options.length}
               hovered={hasIcons ? hovered : undefined}
            />
            {options.map(({ icon: Icon, ...option }, index) => (
               <button
                  key={option.value}
                  type="button"
                  aria-label={Icon && option.label}
                  aria-pressed={option.value === value}
                  title={Icon && option.label}
                  className={cn(
                     "relative grid h-9 place-items-center rounded-xl text-sm font-medium text-muted-foreground outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                     Icon ? "w-9 hover:text-primary-foreground" : "px-5 hover:text-foreground",
                     option.value === value && "text-primary-foreground hover:text-primary-foreground"
                  )}
                  onClick={event => onChange(option.value, event.currentTarget)}
                  onPointerEnter={() => setHovered(index)}
                  onPointerLeave={() => setHovered(null)}
               >
                  {Icon ? (
                     <Icon
                        aria-hidden
                        className="size-4"
                     />
                  ) : (
                     option.label
                  )}
               </button>
            ))}
         </div>
      </fieldset>
   );
}
