/** The single source of truth for what the renderer and the main process may say to each other. */
import type {
   ChatConnectionPatch,
   ChatInput,
   ChatMessage,
   NewTodo,
   Settings,
   SettingsPatch,
   StoredChat,
   Theme,
   Todo,
   TodoPatch,
   User,
} from "./schemas";

export interface SystemInfo {
   cpu: { cores: number; model: string; speedMhz: number };
   host: { arch: string; hostname: string; name: string; release: string };
   /** Load over 1, 5 and 15 minutes. Null on Windows, which does not report it. */
   loadAverage: number[] | null;
   memory: { freeBytes: number; totalBytes: number };
   network: { addresses: { address: string; family: string; internal: boolean }[]; name: string }[];
   uptimeSeconds: number;
   user: { homedir: string; shell: string | null; username: string };
   versions: { chrome: string; electron: string; node: string };
}

export interface ImageData {
   bytes: Uint8Array<ArrayBuffer>;
   mimeType: string;
}

export interface TimerState {
   /** Time counted before the current run. */
   elapsedMs: number;
   /** When the current run began, in milliseconds since 1970. Null while paused or stopped. */
   startedAt: number | null;
}

/** A theme picked in a native menu, and the point of the page closest to that click. */
interface ThemeRequest {
   theme: Theme;
   x: number;
   y: number;
}

export type ChatSummary = Pick<StoredChat, "id" | "title" | "updatedAt">;

export interface Chat {
   id: string;
   messages: ChatMessage[];
   /** True while the last message is still being written. */
   streaming: boolean;
}

/** The key itself never leaves the main process. */
export interface ChatConnection {
   hasKey: boolean;
   model: string;
   url: string;
}

export type UpdateState =
   | { status: "none" }
   | { status: "available"; version: string }
   | { percent: number; status: "downloading"; version: string }
   | { status: "installing"; version: string };

/** Request/response channels: renderer calls, main answers. */
export interface InvokeChannels {
   "activity-bar:close": () => void;
   "auth:get-user": () => User | null;
   "auth:login": (user: User) => User;
   "auth:logout": () => void;
   "chat:get": (id: string) => Chat | null;
   "chat:get-connection": () => ChatConnection;
   "chat:list": () => ChatSummary[];
   "chat:list-models": () => string[];
   "chat:remove": (id: string) => void;
   "chat:rename": (id: string, title: string) => void;
   "chat:retry": (id: string) => void;
   "chat:send": (input: ChatInput) => string;
   "chat:stop": (id: string) => void;
   "chat:update-connection": (patch: ChatConnectionPatch) => void;
   "image:capture": () => ImageData;
   "image:pick": () => ImageData | null;
   "image:save": () => string | null;
   "notifications:test": () => boolean;
   "settings:get": () => Settings;
   "settings:update": (patch: SettingsPatch) => Settings;
   "system:get-info": () => SystemInfo;
   "timer:get": () => TimerState;
   "timer:pause": () => void;
   "timer:start": () => void;
   "timer:stop": () => void;
   "todos:add": (todo: NewTodo) => Todo;
   "todos:list": () => Todo[];
   "todos:remove": (id: string) => void;
   "todos:restore": (todo: Todo) => void;
   "todos:update": (id: string, patch: TodoPatch) => void;
   "updates:get": () => UpdateState;
   "updates:install": () => void;
}

/** One-way channels: main tells every window that something changed. */
export interface EventChannels {
   "chat:changed": Chat;
   "chat:connection-changed": ChatConnection;
   "chat:list-changed": ChatSummary[];
   "idle:changed": boolean;
   "settings:changed": Settings;
   "timer:changed": TimerState;
   "todos:changed": Todo[];
   "theme:requested": ThemeRequest;
   "updates:changed": UpdateState;
}

export type InvokeChannel = keyof InvokeChannels;
export type EventChannel = keyof EventChannels;

type Invoke<C extends InvokeChannel> = (...args: Parameters<InvokeChannels[C]>) => Promise<ReturnType<InvokeChannels[C]>>;
type Subscribe<C extends EventChannel> = (listener: (payload: EventChannels[C]) => void) => () => void;

/** The API the preload script exposes as `window.api`. */
export interface AppApi {
   activityBar: { close: Invoke<"activity-bar:close"> };
   auth: { getUser: Invoke<"auth:get-user">; login: Invoke<"auth:login">; logout: Invoke<"auth:logout"> };
   chat: {
      get: Invoke<"chat:get">;
      getConnection: Invoke<"chat:get-connection">;
      list: Invoke<"chat:list">;
      listModels: Invoke<"chat:list-models">;
      onChange: Subscribe<"chat:changed">;
      onConnectionChange: Subscribe<"chat:connection-changed">;
      onListChange: Subscribe<"chat:list-changed">;
      remove: Invoke<"chat:remove">;
      rename: Invoke<"chat:rename">;
      retry: Invoke<"chat:retry">;
      send: Invoke<"chat:send">;
      stop: Invoke<"chat:stop">;
      updateConnection: Invoke<"chat:update-connection">;
   };
   idle: { onChange: Subscribe<"idle:changed"> };
   image: { capture: Invoke<"image:capture">; pick: Invoke<"image:pick">; save: Invoke<"image:save"> };
   notifications: { test: Invoke<"notifications:test"> };
   settings: {
      get: Invoke<"settings:get">;
      onChange: Subscribe<"settings:changed">;
      onThemeRequested: Subscribe<"theme:requested">;
      update: Invoke<"settings:update">;
   };
   system: { getInfo: Invoke<"system:get-info"> };
   timer: {
      get: Invoke<"timer:get">;
      onChange: Subscribe<"timer:changed">;
      pause: Invoke<"timer:pause">;
      start: Invoke<"timer:start">;
      stop: Invoke<"timer:stop">;
   };
   todos: {
      add: Invoke<"todos:add">;
      list: Invoke<"todos:list">;
      onChange: Subscribe<"todos:changed">;
      remove: Invoke<"todos:remove">;
      restore: Invoke<"todos:restore">;
      update: Invoke<"todos:update">;
   };
   updates: {
      get: Invoke<"updates:get">;
      install: Invoke<"updates:install">;
      onChange: Subscribe<"updates:changed">;
   };
}
