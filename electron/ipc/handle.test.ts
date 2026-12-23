import { beforeEach, expect, test, vi } from "vitest";
import { todoIdSchema } from "../../shared/schemas";
import { handle } from "./handle";

type Listener = (event: { senderFrame: { url: string } | null }, ...args: unknown[]) => Promise<unknown>;
const { listeners } = vi.hoisted(() => ({ listeners: new Map<string, unknown>() }));

vi.mock("electron", () => ({
   app: {},
   ipcMain: { handle: (channel: string, listener: unknown) => listeners.set(channel, listener) },
   net: {},
   protocol: {},
   session: {},
   shell: {},
}));
vi.mock("electron-log/main", () => ({ default: { error: vi.fn() } }));

const remove = vi.fn();
const call = (url: string | null, ...args: unknown[]) =>
   (listeners.get("todos:remove") as Listener)({ senderFrame: url === null ? null : { url } }, ...args);

beforeEach(() => {
   remove.mockReset();
   handle("todos:remove", [todoIdSchema], remove);
});

test("passes valid arguments from the app's own pages", async () => {
   await call("app://renderer/index.html#/todos", "1");
   expect(remove).toHaveBeenCalledWith("1");
});

test.each(["https://evil.example/", "app://other/index.html", "file:///C:/page.html", "", null])("refuses calls from %s", async url => {
   await expect(call(url, "1")).rejects.toThrow("Untrusted sender");
   expect(remove).not.toHaveBeenCalled();
});

test.each([[[]], [[42]], [["1", "extra"]]])("refuses invalid arguments %j", async args => {
   await expect(call("app://renderer/index.html", ...args)).rejects.toThrow();
   expect(remove).not.toHaveBeenCalled();
});
