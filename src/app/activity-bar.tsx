import { Check, CircleArrowDown, type LucideIcon, Pause, Play, Square, X } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GooFilter } from "@/components/goo";
import { useTimer } from "@/hooks/use-timer";
import { useTodos } from "@/hooks/use-todos";
import { useUpdate } from "@/hooks/use-update";
import { attempt } from "@/lib/attempt";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";

type Droplet = "close" | "stop" | "toggle" | "update";

const SHAPE = "h-10 rounded-full bg-popover transition-all duration-500 ease-soft";
/** Removes a droplet together with the gap before it. Used on the shape and its button, so that both move as one. */
const HIDDEN = "-ms-1 w-0 scale-0";

/** The root of the small always-on-top window. It shows the next open todo and controls the timer. */
export default function ActivityBar() {
   const { t } = useTranslation();
   const next = useTodos()?.find(todo => !todo.completed);
   const { isStopped, running, seconds } = useTimer();
   const update = useUpdate();
   const isUpdating = update.status === "downloading" || update.status === "installing";
   const [active, setActive] = useState<Droplet | null>(null);
   const toggleRef = useRef<HTMLButtonElement>(null);

   const shape = (droplet: Droplet) => cn(SHAPE, "w-10", active === droplet && "scale-115");
   const droplet = (name: Droplet) => ({ onActiveChange: (on: boolean) => setActive(on ? name : null) });

   return (
      <div className="relative isolate flex h-screen items-center gap-1 px-4 text-sm text-foreground select-none">
         <GooFilter />
         {/* The shapes sit in their own layer, because the filter would melt the text as well. */}
         <div
            aria-hidden
            className="absolute inset-0 -z-10 flex items-center gap-1 px-4 opacity-90 goo-shadow"
         >
            <div className={cn(SHAPE, "w-10")} />
            <div className={cn(SHAPE, "flex-1")} />
            <div className={cn(shape("toggle"), running && "bg-primary")} />
            <div className={cn(shape("stop"), isStopped && HIDDEN)} />
            <div className={cn(shape("update"), "bg-primary", update.status === "none" && HIDDEN)} />
            <div className={shape("close")} />
         </div>
         <div className="grid size-10 shrink-0 place-items-center [app-region:drag]">
            <img
               src="/icons/256x256.png"
               alt=""
               draggable={false}
               className="size-6"
            />
         </div>
         <div className="flex h-10 min-w-0 flex-1 items-center gap-1 ps-1 pe-4 [app-region:drag]">
            <button
               type="button"
               disabled={!next}
               aria-label={next ? t("todos.toggle", { title: next.title }) : t("activityBar.idle")}
               className="group grid size-8 shrink-0 place-items-center rounded-full outline-none [app-region:no-drag] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
               onClick={() => next && attempt(() => window.api.todos.update(next.id, { completed: true }))}
            >
               <span className="grid size-5 place-items-center rounded-full border border-muted-foreground transition duration-300 ease-soft group-enabled:group-hover:scale-115 group-enabled:group-hover:border-primary group-enabled:group-hover:bg-primary">
                  <Check
                     aria-hidden
                     className="size-3 scale-0 text-primary-foreground transition-transform duration-300 ease-soft group-enabled:group-hover:scale-100"
                  />
               </span>
            </button>
            <span
               key={next?.id ?? "idle"}
               className="min-w-0 flex-1 animate-page-in truncate font-medium"
            >
               {next?.title ?? t("activityBar.idle")}
            </span>
            <span
               role="timer"
               aria-label={t("activityBar.timer")}
               className={cn("ms-2 shrink-0 tabular-nums transition-colors", running ? "font-medium" : "text-muted-foreground")}
            >
               {formatClock(seconds)}
            </span>
         </div>
         <DropletButton
            {...droplet("toggle")}
            ref={toggleRef}
            icon={running ? Pause : Play}
            label={t(running ? "activityBar.pause" : "activityBar.start")}
            className={running ? "text-primary-foreground hover:text-primary-foreground focus-visible:text-primary-foreground" : ""}
            onClick={() => attempt(running ? window.api.timer.pause : window.api.timer.start)}
         />
         <DropletButton
            {...droplet("stop")}
            icon={Square}
            label={t("activityBar.stop")}
            disabled={isStopped}
            className={isStopped ? HIDDEN : ""}
            onClick={() => {
               // This button is about to disappear and must not take the keyboard focus with it.
               toggleRef.current?.focus();
               setActive(null);
               void attempt(window.api.timer.stop);
            }}
         />
         <DropletButton
            {...droplet("update")}
            icon={CircleArrowDown}
            label={update.status === "available" ? t("update.install", { version: update.version }) : t("update.installing")}
            disabled={update.status !== "available"}
            className={cn("text-primary-foreground hover:text-primary-foreground", update.status === "none" && HIDDEN)}
            onClick={() => attempt(window.api.updates.install)}
         >
            {isUpdating && <span className="text-xs tabular-nums">{update.status === "downloading" ? `${update.percent}%` : "…"}</span>}
         </DropletButton>
         <DropletButton
            {...droplet("close")}
            icon={X}
            label={t("activityBar.close")}
            onClick={() => attempt(window.api.activityBar.close)}
         />
      </div>
   );
}

interface DropletButtonProps extends React.ComponentProps<"button"> {
   icon: LucideIcon;
   label: string;
   onActiveChange: (active: boolean) => void;
}

/** Shows its icon, or its children instead. */
function DropletButton({ children, className, icon: Icon, label, onActiveChange, ...props }: DropletButtonProps) {
   return (
      <button
         type="button"
         aria-label={label}
         title={label}
         className={cn(
            "grid h-10 w-10 shrink-0 place-items-center rounded-full text-muted-foreground outline-none transition-all duration-500 ease-soft [app-region:no-drag] hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:scale-90",
            className
         )}
         onPointerEnter={() => onActiveChange(true)}
         onPointerLeave={() => onActiveChange(false)}
         {...props}
      >
         {children || (
            <Icon
               aria-hidden
               fill={Icon === X || Icon === CircleArrowDown ? "none" : "currentColor"}
               className="size-4"
            />
         )}
      </button>
   );
}
