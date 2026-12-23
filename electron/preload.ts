import { contextBridge, ipcRenderer } from "electron";
import type { AppApi, EventChannel, EventChannels, InvokeChannel, InvokeChannels } from "../shared/ipc";

// Neither helper is exposed itself: the renderer only ever gets functions bound to one channel.
function invoke<C extends InvokeChannel>(channel: C) {
   return (...args: Parameters<InvokeChannels[C]>): Promise<ReturnType<InvokeChannels[C]>> => ipcRenderer.invoke(channel, ...args);
}

function subscribe<C extends EventChannel>(channel: C) {
   return (listener: (payload: EventChannels[C]) => void): (() => void) => {
      const handler = (_event: Electron.IpcRendererEvent, payload: EventChannels[C]) => listener(payload);
      ipcRenderer.on(channel, handler);
      return () => {
         ipcRenderer.off(channel, handler);
      };
   };
}

const api: AppApi = {
   activityBar: { close: invoke("activity-bar:close") },
   auth: { getUser: invoke("auth:get-user"), login: invoke("auth:login"), logout: invoke("auth:logout") },
   chat: {
      get: invoke("chat:get"),
      connect: invoke("chat:connect"),
      disconnect: invoke("chat:disconnect"),
      getProviders: invoke("chat:get-providers"),
      list: invoke("chat:list"),
      listModels: invoke("chat:list-models"),
      onChange: subscribe("chat:changed"),
      onProvidersChange: subscribe("chat:providers-changed"),
      onListChange: subscribe("chat:list-changed"),
      remove: invoke("chat:remove"),
      rename: invoke("chat:rename"),
      retry: invoke("chat:retry"),
      send: invoke("chat:send"),
      stop: invoke("chat:stop"),
      selectModel: invoke("chat:select-model"),
   },
   idle: { onChange: subscribe("idle:changed") },
   image: { capture: invoke("image:capture"), pick: invoke("image:pick"), save: invoke("image:save") },
   notifications: { test: invoke("notifications:test") },
   settings: {
      get: invoke("settings:get"),
      onChange: subscribe("settings:changed"),
      onThemeRequested: subscribe("theme:requested"),
      update: invoke("settings:update"),
   },
   system: { getInfo: invoke("system:get-info") },
   timer: {
      get: invoke("timer:get"),
      onChange: subscribe("timer:changed"),
      pause: invoke("timer:pause"),
      start: invoke("timer:start"),
      stop: invoke("timer:stop"),
   },
   todos: {
      add: invoke("todos:add"),
      list: invoke("todos:list"),
      onChange: subscribe("todos:changed"),
      remove: invoke("todos:remove"),
      restore: invoke("todos:restore"),
      update: invoke("todos:update"),
   },
   updates: {
      get: invoke("updates:get"),
      install: invoke("updates:install"),
      onChange: subscribe("updates:changed"),
   },
};

contextBridge.exposeInMainWorld("api", api);
