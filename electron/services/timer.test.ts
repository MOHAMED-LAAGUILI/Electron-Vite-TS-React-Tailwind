import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { getTimer, pauseTimer, startTimer, stopTimer } from "./timer";

beforeEach(() => {
   vi.useFakeTimers({ now: 1_000_000 });
   stopTimer();
});
afterEach(() => {
   vi.useRealTimers();
});

test("counts only the time it runs", () => {
   startTimer();
   vi.advanceTimersByTime(5000);
   pauseTimer();
   vi.advanceTimersByTime(60_000);
   startTimer();
   vi.advanceTimersByTime(2000);
   pauseTimer();
   expect(getTimer()).toEqual({ elapsedMs: 7000, startedAt: null });
});

test("starting twice does not restart it", () => {
   startTimer();
   vi.advanceTimersByTime(5000);
   startTimer();
   expect(getTimer()).toEqual({ elapsedMs: 0, startedAt: 1_000_000 });
});

test("stopping sets it back to zero", () => {
   startTimer();
   vi.advanceTimersByTime(5000);
   stopTimer();
   expect(getTimer()).toEqual({ elapsedMs: 0, startedAt: null });
});
