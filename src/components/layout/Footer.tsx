import { APP_INFO } from "global/app-info";
import { useEffect, useState } from "react";
import { useNetworkStatus } from "@/lib/network-context";

export default function Footer() {
   const [currentTime, setCurrentTime] = useState(new Date());
   const { isOnline } = useNetworkStatus();

   useEffect(() => {
      const timer = setInterval(() => {
         setCurrentTime(new Date());
      }, 1000);

      return () => clearInterval(timer);
   }, []);

   return (
      <footer className="border-t bg-muted/40 p-3">
         <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
               © {new Date().getFullYear()} - {APP_INFO.appName} - {APP_INFO.appVersion}
            </p>
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${isOnline ? "bg-green-500" : "bg-red-500"}`} />
                  <span className="text-sm text-muted-foreground">{isOnline ? "Online" : "Offline"}</span>
               </div>
               <p className="text-sm text-muted-foreground">{currentTime.toLocaleTimeString()}</p>
            </div>
         </div>
      </footer>
   );
}
