import { vi } from "vitest";
import { PROVIDERS } from "../../shared/chat";
import type { AppApi, Chat, ChatProviders, ChatSummary, TimerState, UpdateState } from "../../shared/ipc";
import type { ConnectInput, Settings, Todo } from "../../shared/schemas";

/** An in-memory window.api that behaves like the main process, including its change events. */
export function installFakeApi(initial: { chats?: Chat[]; connected?: boolean; todos?: Todo[]; update?: UpdateState } = {}) {
   let chats = initial.chats ?? [];
   let providers: ChatProviders = { connected: [], selected: null };
   if (initial.connected ?? true)
      providers = {
         connected: [{ hasKey: true, id: "freellmapi", url: PROVIDERS.freellmapi.url }],
         selected: { model: "auto", provider: "freellmapi" },
      };
   const titles = new Map<string, string>();
   const chatListeners = new Set<(chat: Chat) => void>();
   const chatListListeners = new Set<(chats: ChatSummary[]) => void>();
   const providerListeners = new Set<(providers: ChatProviders) => void>();
   const setProviders = (next: ChatProviders) => {
      providers = next;
      for (const listener of providerListeners) listener(providers);
   };
   const listChats = () => chats.map(({ id }) => ({ id, title: titles.get(id) ?? `Chat ${id}`, updatedAt: "" }));
   const setChats = (next: Chat[]) => {
      chats = next;
      for (const listener of chatListListeners) listener(listChats());
   };
   const setChat = (chat: Chat) => {
      setChats([...chats.filter(({ id }) => id !== chat.id), chat]);
      for (const listener of chatListeners) listener(chat);
   };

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
      chat: {
         get: vi.fn(async id => chats.find(chat => chat.id === id) ?? null),
         connect: vi.fn(async ({ key, provider, url = PROVIDERS[provider].url }: ConnectInput) => {
            const connected = [...providers.connected.filter(({ id }) => id !== provider), { hasKey: !!key, id: provider, url }];
            setProviders({ connected, selected: { model: "model-a", provider } });
            return null;
         }),
         disconnect: vi.fn(async provider =>
            setProviders({ connected: providers.connected.filter(({ id }) => id !== provider), selected: null })
         ),
         getProviders: async () => providers,
         list: async () => listChats(),
         listModels: vi.fn(async () => providers.connected.map(({ id }) => ({ models: ["auto", "model-a"], provider: id }))),
         onChange: subscribeTo(chatListeners),
         onProvidersChange: subscribeTo(providerListeners),
         onListChange: subscribeTo(chatListListeners),
         remove: vi.fn(async id => setChats(chats.filter(chat => chat.id !== id))),
         rename: vi.fn(async (id, title) => {
            titles.set(id, title);
            setChats(chats);
         }),
         retry: vi.fn(async () => undefined),
         send: vi.fn(async ({ chatId = "new", content }) => {
            const messages = chats.find(({ id }) => id === chatId)?.messages ?? [];
            setChat({ id: chatId, messages: [...messages, { content, id: `m${messages.length}`, role: "user" }], streaming: true });
            return chatId;
         }),
         stop: vi.fn(async () => undefined),
         selectModel: vi.fn(async selected => setProviders({ ...providers, selected })),
      },
      idle: { onChange: () => () => undefined },
      image: { capture: vi.fn(), pick: vi.fn(async () => null), save: vi.fn(async () => null) },
      notifications: { test: vi.fn(async () => true) },
      settings: {
         get: async () => settings,
         onChange: subscribeTo(settingsListeners),
         onThemeRequested: () => () => undefined,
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
         get: async () => initial.update ?? { status: "none" },
         install: vi.fn(async () => undefined),
         onChange: () => () => undefined,
      },
   };
   vi.stubGlobal("api", api);
   return { ...api, setChat };
}

export function makeTodo(overrides: Partial<Todo> = {}): Todo {
   const now = "2026-01-02T03:04:05.000Z";
   return { completed: false, createdAt: now, id: "1", title: "Write tests", updatedAt: now, ...overrides };
}
