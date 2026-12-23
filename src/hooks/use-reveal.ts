import { useEffect, useState } from "react";

const STEP_MS = 40;
/** The share of the waiting text that each step shows, so that a long piece does not fall behind. */
const SHARE = 1 / 14;

/**
 * Shows text that arrives in uneven pieces word by word, at a steady pace.
 * Text that is there from the start is shown at once.
 */
export function useReveal(text: string): string {
   const [length, setLength] = useState(text.length);
   const shown = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text : text.slice(0, length);

   useEffect(() => {
      if (shown.length === text.length) return;
      const timer = setTimeout(() => {
         const least = shown.length + Math.ceil((text.length - shown.length) * SHARE);
         const wordEnd = text.slice(least).search(/\s/);
         setLength(wordEnd < 0 ? text.length : least + wordEnd + 1);
      }, STEP_MS);
      return () => clearTimeout(timer);
   }, [shown, text]);

   return shown;
}
