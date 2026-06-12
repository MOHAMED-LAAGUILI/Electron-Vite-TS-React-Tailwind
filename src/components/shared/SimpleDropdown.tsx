import * as React from "react";

export interface DropdownItem {
   label: string;
   icon?: React.ReactNode;
   onClick?: () => void;
   destructive?: boolean;
}

interface SimpleDropdownProps {
   trigger: React.ReactNode;
   items: DropdownItem[];
   align?: "start" | "end";
   className?: string;
}

export function SimpleDropdown({ trigger, items, align = "start", className }: SimpleDropdownProps) {
   const [isOpen, setIsOpen] = React.useState(false);
   const dropdownRef = React.useRef<HTMLDivElement>(null);

   React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
         if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsOpen(false);
         }
      };

      if (isOpen) {
         document.addEventListener("mousedown", handleClickOutside);
         return () => document.removeEventListener("mousedown", handleClickOutside);
      }
   }, [isOpen]);

   return (
      <div
         className="relative"
         ref={dropdownRef}
      >
         <div onClick={() => setIsOpen(!isOpen)}>{trigger}</div>

         {isOpen && (
            <div
               className={`
            absolute z-50 min-w-48 overflow-hidden rounded-lg border
            bg-popover p-1 shadow-md ring-1 ring-foreground/10
            ${align === "end" ? "right-0" : "left-0"}
            ${className}
          `}
            >
               {items.map((item, index) => (
                  <button
                     key={index}
                     onClick={() => {
                        item.onClick?.();
                        setIsOpen(false);
                     }}
                     className={`
                flex w-full items-center gap-2 rounded-md px-3 py-2
                text-sm text-foreground transition-colors
                hover:bg-accent hover:text-accent-foreground
                focus:outline-none focus:ring-2 focus:ring-ring
                ${item.destructive ? "text-destructive hover:bg-destructive/10 hover:text-destructive" : ""}
              `}
                  >
                     {item.icon && <span className="size-4">{item.icon}</span>}
                     {item.label}
                  </button>
               ))}
            </div>
         )}
      </div>
   );
}
