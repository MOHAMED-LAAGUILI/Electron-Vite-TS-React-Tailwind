/** The background of the main window. The body has none, because the activity bar shows the same page in a transparent window. */
export function Backdrop() {
   return (
      <div
         aria-hidden
         className="fixed inset-0 -z-10 bg-background"
      />
   );
}
