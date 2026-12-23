import { useLiveValue } from "./use-live-value";

export const useTodos = () => useLiveValue(window.api.todos.list, window.api.todos.onChange);
