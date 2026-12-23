import { useEffect, useState } from "react";
import { useLiveValue } from "./use-live-value";

/** The shared timer, with the whole seconds it has counted. Renders once a second, and only while the timer runs. */
export function useTimer() {
   const timer = useLiveValue(window.api.timer.get, window.api.timer.onChange);
   const { elapsedMs = 0, startedAt = null } = timer ?? {};
   const [now, setNow] = useState(Date.now);

   useEffect(() => {
      if (startedAt === null) return;
      let timeout: ReturnType<typeof setTimeout>;
      const tick = () => {
         const time = Date.now();
         setNow(time);
         // Aims for the moment the next second is full, so that the display never skips one.
         timeout = setTimeout(tick, 1000 - ((elapsedMs + time - startedAt) % 1000));
      };
      tick();
      return () => clearTimeout(timeout);
   }, [elapsedMs, startedAt]);

   const running = startedAt !== null;
   const total = elapsedMs + (running ? Math.max(0, now - startedAt) : 0);
   return { isStopped: !running && elapsedMs === 0, running, seconds: Math.floor(total / 1000) };
}
