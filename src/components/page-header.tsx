import { APP_INFO } from "../../shared/app-info";

interface PageHeaderProps {
   subtitle?: string;
   title: string;
}

/** Heading of a page. Also names the window. */
export function PageHeader({ subtitle, title }: PageHeaderProps) {
   return (
      <header className="mb-6">
         <title>{`${title} – ${APP_INFO.name}`}</title>
         <h1 className="font-heading text-4xl font-medium tracking-tight">{title}</h1>
         {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </header>
   );
}
