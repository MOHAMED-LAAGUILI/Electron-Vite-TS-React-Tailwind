import { GripVertical, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const DEFAULT_LABEL = "Daily, Réunions, Code Review, Tests Deploiement";

export default function ActivityBarPage() {
   const [elapsed, setElapsed] = useState(0);
   const [grabbing, setGrabbing] = useState(false);
   const startRef = useRef(Date.now());

   useEffect(() => {
      document.body.style.background = "transparent";
      document.documentElement.style.background = "transparent";
      startRef.current = Date.now();
      const id = setInterval(() => {
         setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
      }, 1000);
      // Release grab cursor when mouse is released anywhere (even outside window)
      const onMouseUp = () => setGrabbing(false);
      window.addEventListener("mouseup", onMouseUp);
      return () => {
         clearInterval(id);
         window.removeEventListener("mouseup", onMouseUp);
      };
   }, []);

   const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
   const ss = String(elapsed % 60).padStart(2, "0");

   return (
      <div className="flex h-screen w-screen items-center justify-center bg-transparent">
         <div
            className={`flex w-full items-center gap-2 rounded-md border border-white/10 bg-neutral-900/90 px-3 py-2 shadow-2xl backdrop-blur-md select-none ${grabbing ? "cursor-grabbing" : "cursor-grab"}`}
            style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
            onMouseDown={() => setGrabbing(true)}
         >
            {/* drag handle */}
            <GripVertical className="h-4 w-4 shrink-0 text-white/30" />

            {/* green status dot */}
            <span
               className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500"
               style={{ boxShadow: "0 0 6px #22c55e" }}
            />

            {/* activity label – truncated */}
            <span className="min-w-0 flex-1 truncate text-sm text-white/90">{DEFAULT_LABEL}</span>

            {/* elapsed timer */}
            <span className="shrink-0 font-mono text-sm font-medium tabular-nums text-white/70">
               {mm}:{ss}
            </span>

            {/* close */}
            <button
               type="button"
               onClick={() => window.activityBarAPI?.close()}
               className="shrink-0 cursor-pointer rounded-full p-0.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
               aria-label="Close"
               style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
            >
               <X className="h-3.5 w-3.5" />
            </button>
         </div>
      </div>
   );
}
