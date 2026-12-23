import type { TimerState } from "../../shared/ipc";

const STOPPED: TimerState = { elapsedMs: 0, startedAt: null };

// Kept here and not in the activity bar, so that closing the bar does not lose it. Quitting the app does.
let state = STOPPED;

export function getTimer(): TimerState {
   return state;
}

/** Starts the timer, or continues it after a pause. */
export function startTimer(): void {
   if (state.startedAt === null) state = { ...state, startedAt: Date.now() };
}

export function pauseTimer(): void {
   if (state.startedAt !== null) state = { elapsedMs: state.elapsedMs + Date.now() - state.startedAt, startedAt: null };
}

/** Stops the timer and sets it back to zero. */
export function stopTimer(): void {
   state = STOPPED;
}
