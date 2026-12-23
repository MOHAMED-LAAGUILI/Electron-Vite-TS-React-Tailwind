import { cn } from "@/lib/utils";

/** The mark of the chat. It turns and breathes while an answer is on its way. */
export function Spark({ active = false, className }: { active?: boolean; className?: string }) {
   return (
      <svg
         aria-hidden
         viewBox="0 0 24 24"
         className={cn("size-6 shrink-0 fill-primary", active ? "animate-spark" : "animate-spark-in", className)}
      >
         <path d="M12 1c.9 6.2 4.8 10.1 11 11-6.2.9-10.1 4.8-11 11-.9-6.2-4.8-10.1-11-11c6.2-.9 10.1-4.8 11-11Z" />
      </svg>
   );
}
