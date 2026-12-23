/** Still shapes of color behind the page. They give the frosted glass something to blur. */
export function Backdrop() {
   return (
      <div
         aria-hidden
         className="fixed inset-0 -z-10 overflow-hidden bg-background"
      >
         <div className="absolute -start-24 -top-32 size-[28rem] rounded-full bg-(image:--glow-1)" />
         <div className="absolute -end-32 top-1/4 size-[34rem] rounded-full bg-(image:--glow-2)" />
         <div className="absolute start-1/4 -bottom-48 size-[30rem] rounded-full bg-(image:--glow-3)" />
      </div>
   );
}
