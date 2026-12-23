import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useReveal } from "./use-reveal";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

test("shows new text in whole words, and all of it in the end", () => {
   const { rerender, result } = renderHook(useReveal, { initialProps: "One " });
   expect(result.current).toBe("One ");

   const text = `One ${"two three ".repeat(200)}end`;
   rerender(text);
   const steps: string[] = [];
   while (result.current !== text && steps.length < 200) {
      act(() => vi.advanceTimersByTime(40));
      steps.push(result.current);
   }
   expect(steps.length).toBeGreaterThan(10);
   expect(steps.length).toBeLessThan(75);
   expect(steps.slice(0, -1).every(step => step.endsWith(" "))).toBe(true);
});

test("follows a text that starts again", () => {
   const { rerender, result } = renderHook(useReveal, { initialProps: "A long answer" });
   rerender("");
   expect(result.current).toBe("");
   rerender("New");
   act(() => vi.advanceTimersByTime(40));
   expect(result.current).toBe("New");
});
