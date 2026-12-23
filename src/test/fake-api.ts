import { vi } from "vitest";
import type { AppApi, TimerState, UpdateState } from "../../shared/ipc";
import type { Settings, Todo } from "../../shared/schemas";

/** An in-memory window.api that behaves like the main process, including its change events. */
export function installFakeApi(initial: { todos?: Todo[]; update?: UpdateState } = {}) {
   let todos = initial.todos ?? [];
   let settings: Settings = {
      activityBar: true,
      language: "en",
      launchAtLogin: false,
      primaryColor: "clay",
      sidebarCollapsed: false,
      theme: "system",
   };
   const todoListeners = new Set<(todos: Todo[]) => void>();
   const settingsListeners = new Set<(settings: Settings) => void>();

   let timer: TimerState = { elapsedMs: 0, startedAt: null };
   const timerListeners = new Set<(timer: TimerState) => void>();
   const setTimer = (next: TimerState) => {
      timer = next;
      for (const listener of timerListeners) listener(timer);
   };

   const setTodos = (next: Todo[]) => {
      todos = next;
      for (const listener of todoListeners) listener(todos);
   };
   const subscribeTo =
      <T>(listeners: Set<(value: T) => void>) =>
      (listener: (value: T) => void) => {
         listeners.add(listener);
         return () => {
            listeners.delete(listener);
         };
      };

   const api: AppApi = {
      activityBar: { close: vi.fn(async () => undefined) },
      auth: { getUser: vi.fn(async () => null), login: vi.fn(async user => user), logout: vi.fn(async () => undefined) },
      idle: { onChange: () => () => undefined },
      image: { capture: vi.fn(), pick: vi.fn(async () => null), save: vi.fn(async () => null) },
      notifications: { test: vi.fn(async () => true) },
      settings: {
         get: async () => settings,
         onChange: subscribeTo(settingsListeners),
         update: vi.fn(async patch => {
            settings = { ...settings, ...patch };
            for (const listener of settingsListeners) listener(settings);
            return settings;
         }),
      },
      system: { getInfo: vi.fn() },
      timer: {
         get: async () => timer,
         onChange: subscribeTo(timerListeners),
         pause: vi.fn(async () => setTimer({ elapsedMs: 1000, startedAt: null })),
         start: vi.fn(async () => setTimer({ ...timer, startedAt: Date.now() })),
         stop: vi.fn(async () => setTimer({ elapsedMs: 0, startedAt: null })),
      },
      todos: {
         add: vi.fn(async input => {
            const todo = makeTodo({ ...input, id: String(todos.length + 1) });
            setTodos([...todos, todo]);
            return todo;
         }),
         list: vi.fn(async () => todos),
         onChange: subscribeTo(todoListeners),
         remove: vi.fn(async id => setTodos(todos.filter(todo => todo.id !== id))),
         restore: vi.fn(async todo => setTodos([...todos, todo])),
         update: vi.fn(async (id, patch) => setTodos(todos.map(todo => (todo.id === id ? { ...todo, ...patch } : todo)))),
      },
      updates: {
         check: vi.fn(async () => "latest" as const),
         get: async () => initial.update ?? { status: "none" },
         install: vi.fn(async () => undefined),
         onChange: () => () => undefined,
      },
   };
   vi.stubGlobal("api", api);
   return api;
}

export function makeTodo(overrides: Partial<Todo> = {}): Todo {
   const now = "2026-01-02T03:04:05.000Z";
   return { completed: false, createdAt: now, id: "1", title: "Write tests", updatedAt: now, ...overrides };
}
