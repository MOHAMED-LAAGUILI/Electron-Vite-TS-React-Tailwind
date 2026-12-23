import { useEffect, useState } from "react";

/**
 * Loads a value from the main process and keeps it current.
 * Pass stable functions, such as the members of `window.api`. Returns undefined until the first value arrives.
 */
export function useLiveValue<T>(load: () => Promise<T>, subscribe: (listener: (value: T) => void) => () => void): T | undefined {
   const [value, setValue] = useState<T>();
   const [error, setError] = useState<unknown>();

   useEffect(() => {
      // Once a change event has arrived, the initial load can only be older.
      let settled = false;
      const unsubscribe = subscribe(next => {
         settled = true;
         setValue(next);
      });
      load().then(
         initial => {
            if (!settled) setValue(initial);
         },
         reason => {
            if (!settled) setError(reason);
         }
      );
      return () => {
         settled = true;
         unsubscribe();
      };
   }, [load, subscribe]);

   // Hands a failed load to the route's error boundary.
   if (error) throw error;
   return value;
}
