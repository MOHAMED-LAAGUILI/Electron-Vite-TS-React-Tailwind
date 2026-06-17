import { useEffect, useState } from "react";
import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./dialog";

export default function IdleModal() {
   const [open, setOpen] = useState(false);
   const [idleSeconds, setIdleSeconds] = useState(0);

   useEffect(() => {
      const ipc = (window as any).ipcRenderer;

      const onIdle = (_ev: unknown, seconds?: number) => {
         setIdleSeconds(seconds ?? 0);
         setOpen(true);
      };

      const onActive = () => {
         setOpen(false);
         setIdleSeconds(0);
      };

      try {
         if (ipc && typeof ipc.on === "function") {
            ipc.on("user-idle", onIdle);
            ipc.on("user-active", onActive);
         } else {
            console.warn("ipcRenderer unavailable");
         }
      } catch (error) {
         console.warn("ipcRenderer unavailable", error);
      }

      return () => {
         try {
            if (ipc && typeof ipc.off === "function") {
               ipc.off("user-idle", onIdle);
               ipc.off("user-active", onActive);
            }
         } catch (err) {
            /* ignore */
         }
      };
   }, []);

   return (
      <Dialog
         open={open}
         onOpenChange={setOpen}
      >
         <DialogContent className="w-[95vw] max-w-lg">
            <DialogHeader className="space-y-3 text-center">
               <DialogTitle className="text-xl font-bold">Activity Check</DialogTitle>

               <DialogDescription>No keyboard or mouse activity detected.</DialogDescription>
            </DialogHeader>

            <p className="text-center text-sm text-muted-foreground">
               Idle for{" "}
               <span className="font-semibold">
                  {idleSeconds} second{idleSeconds !== 1 ? "s" : ""}
               </span>
            </p>

            <DialogFooter>
               <Button
                  className="w-full"
                  size="lg"
                  onClick={() => setOpen(false)}
               >
                  I'm Back
               </Button>
            </DialogFooter>
         </DialogContent>
         <style>{`
            /* Flip Clock Styles Here */
         `}</style>
      </Dialog>
   );
}
