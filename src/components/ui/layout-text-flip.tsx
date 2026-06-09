"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export const LayoutTextFlip = ({
   text = "Build Amazing",
   words = ["Landing Pages", "Component Blocks", "Page Sections", "3D Shaders"],
   duration = 3000,
}: {
   text: string;
   words: string[];
   duration?: number;
}) => {
   const [currentIndex, setCurrentIndex] = useState(0);

   useEffect(() => {
      const interval = setInterval(() => {
         setCurrentIndex(prevIndex => (prevIndex + 1) % words.length);
      }, duration);

      return () => clearInterval(interval);
   }, []);

   return (
      <>
         <motion.span
            layoutId="subtext"
            className="text-2xl font-bold tracking-tight drop-shadow-lg md:text-4xl"
         >
            {text}
         </motion.span>

         <motion.span
            layout
            className="relative w-fit overflow-hidden rounded-md border border-transparent bg-white px-4 py-2 font-sans text-2xl font-bold tracking-tight text-black shadow-sm ring shadow-black/10 ring-black/10 drop-shadow-lg md:text-4xl dark:bg-neutral-900 dark:text-white dark:shadow-sm dark:ring-1 dark:shadow-white/10 dark:ring-white/10"
         >
            <AnimatePresence mode="popLayout">
               <motion.span
                  key={currentIndex}
                  initial={{ filter: "blur(10px)", y: -40 }}
                  animate={{
                     filter: "blur(0px)",
                     y: 0,
                  }}
                  exit={{ filter: "blur(10px)", opacity: 0, y: 50 }}
                  transition={{
                     duration: 0.5,
                  }}
                  className={cn("inline-block whitespace-nowrap")}
               >
                  {words[currentIndex]}
               </motion.span>
            </AnimatePresence>
         </motion.span>
      </>
   );
};
