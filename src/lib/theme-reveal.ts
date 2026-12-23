/** Upper limit for the wait below, for a choice that turns out to look the same, such as "system". */
const THEME_CHANGE_TIMEOUT_MS = 200;
const DURATION_MS = 500;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Runs `apply`, which changes the theme, and uncovers the new look in a circle that grows from the center of `origin`.
 * The effect is that of Magic UI's Animated Theme Toggler (MIT), for a theme that the main process switches.
 */
export async function revealTheme(origin: Element, apply: () => Promise<unknown>): Promise<void> {
   if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await apply();
      return;
   }

   const { height, left, top, width } = origin.getBoundingClientRect();
   const x = left + width / 2;
   const y = top + height / 2;
   const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
   // Percentages, because Chromium misplaces pixel values here when Windows scales the display. Those of a radius refer to this size.
   const base = Math.hypot(innerWidth, innerHeight) / Math.SQRT2;
   const center = `${(x / innerWidth) * 100}% ${(y / innerHeight) * 100}%`;

   const dark = window.matchMedia("(prefers-color-scheme: dark)");
   const wasDark = dark.matches;
   const transition = document.startViewTransition(async () => {
      await apply();
      // The new colors arrive a moment after the answer. No change event is sent while the page is held still.
      const deadline = performance.now() + THEME_CHANGE_TIMEOUT_MS;
      while (dark.matches === wasDark && performance.now() < deadline) await wait(10);
   });

   try {
      await transition.ready;
   } catch {
      // Skipped, for example because of a second click. The theme itself has still changed.
      return;
   }
   document.documentElement.animate(
      { clipPath: [`circle(0% at ${center})`, `circle(${(radius / base) * 100}% at ${center})`] },
      { duration: DURATION_MS, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
   );
}
