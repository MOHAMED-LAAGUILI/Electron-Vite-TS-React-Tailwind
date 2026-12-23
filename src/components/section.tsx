import { useId } from "react";

interface SectionProps {
   children: React.ReactNode;
   description?: string;
   title: string;
}

export function Section({ children, description, title }: SectionProps) {
   const headingId = useId();
   return (
      <section
         aria-labelledby={headingId}
         className="rounded-3xl glass p-6"
      >
         <h2
            id={headingId}
            className="font-semibold tracking-tight"
         >
            {title}
         </h2>
         {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
         <div className="mt-4">{children}</div>
      </section>
   );
}
