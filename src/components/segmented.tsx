import { GooIndicator } from "@/components/goo";
import { cn } from "@/lib/utils";

interface SegmentedProps<T extends string> {
   label: string;
   onChange: (value: T) => void;
   options: { label: string; value: T }[];
   value: T;
}

/** A row of toggle buttons of which exactly one is on. */
export function Segmented<T extends string>({ label, onChange, options, value }: SegmentedProps<T>) {
   return (
      <fieldset className="w-fit rounded-2xl glass p-1">
         <legend className="sr-only">{label}</legend>
         <div className="relative isolate grid auto-cols-fr grid-flow-col">
            <GooIndicator
               axis="x"
               active={options.findIndex(option => option.value === value)}
               count={options.length}
            />
            {options.map(option => (
               <button
                  key={option.value}
                  type="button"
                  aria-pressed={option.value === value}
                  className={cn(
                     "relative h-9 rounded-xl px-5 text-sm font-medium text-muted-foreground outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring",
                     option.value === value ? "text-primary-foreground" : "hover:text-foreground"
                  )}
                  onClick={() => onChange(option.value)}
               >
                  {option.label}
               </button>
            ))}
         </div>
      </fieldset>
   );
}
