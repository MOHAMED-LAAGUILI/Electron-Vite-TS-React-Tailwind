import { createContext, useContext, useEffect, useState } from "react";

interface NetworkContextType {
   isOnline: boolean;
}

const NetworkContext = createContext<NetworkContextType>({ isOnline: true });

export const useNetworkStatus = () => useContext(NetworkContext);

declare global {
   interface Window {
      netStatus: {
         isOnline: () => Promise<boolean>;
         onStatusChange: (callback: (isOnline: boolean) => void) => () => void;
      };
   }
}

export function NetworkProvider({ children }: { children: React.ReactNode }) {
   const [isOnline, setIsOnline] = useState<boolean>(true);

   useEffect(() => {
      const checkOnlineStatus = async () => {
         try {
            const online = await window.netStatus.isOnline();
            setIsOnline(online);
         } catch (error) {
            console.error("Failed to check online status:", error);
            setIsOnline(false);
         }
      };

      checkOnlineStatus();

      const cleanup = window.netStatus.onStatusChange(online => {
         setIsOnline(online);
      });

      return cleanup;
   }, []);

   return <NetworkContext.Provider value={{ isOnline }}>{children}</NetworkContext.Provider>;
}
