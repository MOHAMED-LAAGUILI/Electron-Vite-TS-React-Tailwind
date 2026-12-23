import {
   chatIdSchema,
   chatInputSchema,
   chatModelSchema,
   chatTitleSchema,
   connectInputSchema,
   newTodoSchema,
   providerIdSchema,
   settingsPatchSchema,
   todoIdSchema,
   todoPatchSchema,
   todoSchema,
   userSchema,
} from "../../shared/schemas";
import i18n from "../core/i18n";
import * as chat from "../services/chat";
import * as providers from "../services/chat-providers";
import * as image from "../services/image";
import { notify } from "../services/notifications";
import { getSettings, updateSettings } from "../services/settings";
import { getSystemInfo } from "../services/system-info";
import { getTimer, pauseTimer, startTimer, stopTimer } from "../services/timer";
import { getUpdate, installUpdate } from "../services/updater";
import { authStore } from "../store/auth-store";
import { chatProviderStore } from "../store/chat-provider-store";
import { chatStore } from "../store/chat-store";
import { todoStore } from "../store/todo-store";
import { broadcast } from "./broadcast";
import { handle } from "./handle";

function publishTodos(): void {
   broadcast("todos:changed", todoStore.list());
}

/** Wraps an action on the timer so that every window hears about it. */
function changeTimer(action: () => void): () => void {
   return () => {
      action();
      broadcast("timer:changed", getTimer());
   };
}

/** Every channel in shared/ipc.ts is registered here, in one place. */
export function registerIpcHandlers(): void {
   handle("activity-bar:close", [], async () => {
      await updateSettings({ activityBar: false });
   });

   handle("auth:get-user", [], authStore.get);
   handle("auth:login", [userSchema], user => {
      authStore.set(user);
      return user;
   });
   handle("auth:logout", [], authStore.clear);

   handle("chat:list", [], chatStore.list);
   handle("chat:get", [chatIdSchema], chat.getChat);
   handle("chat:send", [chatInputSchema], chat.sendMessage);
   handle("chat:retry", [chatIdSchema], chat.retryAnswer);
   handle("chat:stop", [chatIdSchema], chat.stopAnswer);
   handle("chat:rename", [chatIdSchema, chatTitleSchema], chat.renameChat);
   handle("chat:remove", [chatIdSchema], chat.removeChat);
   handle("chat:list-models", [], providers.listModels);
   handle("chat:get-providers", [], chatProviderStore.get);
   handle("chat:connect", [connectInputSchema], providers.connect);
   handle("chat:disconnect", [providerIdSchema], providers.disconnect);
   handle("chat:select-model", [chatModelSchema], providers.selectModel);

   handle("image:capture", [], image.capture);
   handle("image:pick", [], image.pick);
   handle("image:save", [], image.save);

   handle("notifications:test", [], () => notify(i18n.t("notifications.test")));

   handle("settings:get", [], getSettings);
   handle("settings:update", [settingsPatchSchema], updateSettings);

   handle("system:get-info", [], getSystemInfo);

   handle("timer:get", [], getTimer);
   handle("timer:start", [], changeTimer(startTimer));
   handle("timer:pause", [], changeTimer(pauseTimer));
   handle("timer:stop", [], changeTimer(stopTimer));

   handle("todos:list", [], todoStore.list);
   handle("todos:add", [newTodoSchema], input => {
      const todo = todoStore.add(input);
      publishTodos();
      return todo;
   });
   handle("todos:update", [todoIdSchema, todoPatchSchema], (id, patch) => {
      todoStore.update(id, patch);
      publishTodos();
   });
   handle("todos:remove", [todoIdSchema], id => {
      todoStore.remove(id);
      publishTodos();
   });
   handle("todos:restore", [todoSchema], todo => {
      todoStore.restore(todo);
      publishTodos();
   });

   handle("updates:get", [], getUpdate);
   handle("updates:install", [], installUpdate);
}
