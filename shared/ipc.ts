/** The single source of truth for what the renderer and the main process may say to each other. */
import type { NewTodo, Settings, SettingsPatch, Todo, TodoPatch, User } from "./schemas";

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

export type UpdateState =
   | { status: "none" }
   | { status: "available"; version: string }
   | { percent: number; status: "downloading"; version: string }
   | { status: "installing"; version: string };

/**
 * Result of looking for an update. "unreachable" means that the releases could not be read, for example while offline,
 * and "unsupported" that this is not an installed app.
 */
export type UpdateCheck = "available" | "latest" | "unreachable" | "unsupported";

/** Request/response channels: renderer calls, main answers. */
export interface InvokeChannels {
   "activity-bar:close": () => void;
   "auth:get-user": () => User | null;
   "auth:login": (user: User) => User;
   "auth:logout": () => void;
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
   "updates:check": () => UpdateCheck;
   "updates:get": () => UpdateState;
   "updates:install": () => void;
}

/** One-way channels: main tells every window that something changed. */
export interface EventChannels {
   "idle:changed": boolean;
   "settings:changed": Settings;
   "timer:changed": TimerState;
   "todos:changed": Todo[];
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
   idle: { onChange: Subscribe<"idle:changed"> };
   image: { capture: Invoke<"image:capture">; pick: Invoke<"image:pick">; save: Invoke<"image:save"> };
   notifications: { test: Invoke<"notifications:test"> };
   settings: { get: Invoke<"settings:get">; onChange: Subscribe<"settings:changed">; update: Invoke<"settings:update"> };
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
      check: Invoke<"updates:check">;
      get: Invoke<"updates:get">;
      install: Invoke<"updates:install">;
      onChange: Subscribe<"updates:changed">;
   };
}
