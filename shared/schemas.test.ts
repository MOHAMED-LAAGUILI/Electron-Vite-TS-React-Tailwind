import { expect, test } from "vitest";
import { newTodoSchema, settingsPatchSchema, todoPatchSchema, userSchema } from "./schemas";

test("todo input is trimmed and must have a title", () => {
   expect(newTodoSchema.parse({ title: "  Buy milk " })).toEqual({ title: "Buy milk" });
   expect(newTodoSchema.safeParse({ title: "   " }).success).toBe(false);
});

test("a patch cannot overwrite fields the main process owns", () => {
   expect(todoPatchSchema.parse({ completed: true, id: "other" })).toEqual({ completed: true });
});

test("unknown languages, themes and invalid emails are refused", () => {
   expect(settingsPatchSchema.safeParse({ language: "xx" }).success).toBe(false);
   expect(settingsPatchSchema.safeParse({ theme: "neon" }).success).toBe(false);
   expect(userSchema.safeParse({ email: "nope", name: "Ada" }).success).toBe(false);
});
