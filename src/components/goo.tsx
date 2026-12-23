import { cn } from "@/lib/utils";

/** The filter behind the `goo` utility: it blurs shapes and sharpens the result, so that shapes close together melt into one. */
export function GooFilter() {
   return (
      <svg
         aria-hidden
         className="absolute size-0"
      >
         <filter
            id="goo"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            colorInterpolationFilters="sRGB"
         >
            <feGaussianBlur stdDeviation="5" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
         </filter>
      </svg>
   );
}

interface GooIndicatorProps {
   /** Position of the selected item, or -1 for none. */
   active: number;
   axis: "x" | "y";
   count: number;
   /** Position of the item under the pointer, or null for none. A droplet flows to it from the selected item. Leave it out for no droplet. */
   hovered?: number | null;
   /** The primary color, or a quiet gray. */
   tone?: "primary" | "neutral";
}

/** Marks the selected item in a row or column of equally sized items. Two shapes move at different speeds, which stretches it like a liquid. */
export function GooIndicator({ active, axis, count, hovered, tone = "primary" }: GooIndicatorProps) {
   const cell = (index: number): React.CSSProperties => ({
      [axis === "x" ? "width" : "height"]: `${100 / count}%`,
      transform: `translate${axis.toUpperCase()}(${Math.max(index, 0) * 100}%)`,
   });
   const cellClass = cn("absolute start-0 top-0 p-0.5 transition-transform", axis === "x" ? "h-full" : "w-full");
   const showDroplet = typeof hovered === "number" && hovered !== active;

   return (
      <div
         aria-hidden
         className={cn(
            "pointer-events-none absolute inset-0 goo transition-opacity",
            tone === "primary" ? "text-primary" : "text-muted",
            active < 0 && "opacity-0"
         )}
      >
         <div
            className={cn(cellClass, "duration-300 ease-out")}
            style={cell(active)}
         >
            <div className="size-full rounded-xl bg-current" />
         </div>
         <div
            className={cn(cellClass, "duration-450 ease-out")}
            style={cell(active)}
         >
            <div className="size-full scale-x-95 rounded-2xl bg-current" />
         </div>
         {hovered !== undefined && (
            <div
               className={cn(cellClass, "duration-500 ease-goo")}
               style={cell(showDroplet ? hovered : active)}
            >
               <div
                  className={cn(
                     "aspect-square h-full rounded-full bg-current transition-transform duration-300",
                     showDroplet ? "scale-100" : "scale-0"
                  )}
               />
            </div>
         )}
      </div>
   );
}
