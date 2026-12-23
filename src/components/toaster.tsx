import { GooeyToaster } from "goey-toast";
import "goey-toast/styles.css";

/** Where the messages of gooeyToast() appear. Its colors and position are in src/index.css. */
export function Toaster() {
   return (
      <GooeyToaster
         position="top-left"
         preset="snappy"
         showTimestamp={false}
         sound={false}
         theme="system"
      />
   );
}
