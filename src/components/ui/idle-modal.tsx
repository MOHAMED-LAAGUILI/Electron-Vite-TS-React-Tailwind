import React, { useEffect, useState } from "react";
import {
   Dialog,
   DialogContent,
   DialogDescription,
   DialogFooter,
   DialogHeader,
   DialogTitle,
} from "./dialog";
import { Button } from "./button";

export default function IdleModal() {
   const [open, setOpen] = useState(false);
   const [idleSeconds, setIdleSeconds] = useState(0);

   useEffect(() => {
      const onIdle = (_: unknown, seconds?: number) => {
         setIdleSeconds(seconds ?? 60);
         setOpen(true);
      };

      const onActive = () => {
         setOpen(false);
         setIdleSeconds(0);
      };

      try {
         window.ipcRenderer.on("user-idle", onIdle);
         window.ipcRenderer.on("user-active", onActive);
      } catch (error) {
         console.warn("ipcRenderer unavailable", error);
      }

      return () => {
         window.ipcRenderer.off("user-idle", onIdle);
         window.ipcRenderer.off("user-active", onActive);
      };
   }, []);



   return (
      <Dialog open={open} onOpenChange={setOpen}>
         <DialogContent className="w-[95vw] max-w-lg">
            <DialogHeader className="space-y-3 text-center">
               <DialogTitle className="text-xl font-bold">
                  Activity Check
               </DialogTitle>

               <DialogDescription>
                  No keyboard or mouse activity detected.
               </DialogDescription>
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