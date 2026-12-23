import type { MenuItemConstructorOptions } from "electron";
import { beforeEach, expect, test, vi } from "vitest";
import { enableContextMenu } from "./context-menu";

const { app, buildFromTemplate } = vi.hoisted(() => ({
   app: { on: vi.fn() },
   buildFromTemplate: vi.fn((_template: MenuItemConstructorOptions[]) => ({ popup: vi.fn() })),
}));
vi.mock("electron", () => ({ app, Menu: { buildFromTemplate } }));
vi.mock("../core/i18n", () => ({ default: { t: (key: string) => key } }));

const contents = { on: vi.fn(), replaceMisspelling: vi.fn() };

function rightClick(params: object): MenuItemConstructorOptions[] | undefined {
   contents.on.mock.lastCall?.[1]({}, { dictionarySuggestions: [], editFlags: {}, isEditable: false, selectionText: "", ...params });
   return buildFromTemplate.mock.lastCall?.[0];
}

beforeEach(() => {
   vi.clearAllMocks();
   enableContextMenu();
   app.on.mock.lastCall?.[1]({}, contents);
});

test("shows nothing where there is no text to act on", () => {
   expect(rightClick({})).toBeUndefined();
});

test("offers only Copy for selected text on the page", () => {
   expect(rightClick({ editFlags: { canCopy: true }, selectionText: "Hello" })).toEqual([
      { enabled: true, label: "menu.copy", role: "copy" },
   ]);
});

test("offers editing and spelling corrections in a text field", () => {
   const menu = rightClick({ dictionarySuggestions: ["milk"], editFlags: { canPaste: true }, isEditable: true });
   expect(menu?.flatMap(item => item.role ?? [])).toEqual(["undo", "redo", "cut", "copy", "paste", "selectAll"]);
   expect(menu?.find(item => item.role === "paste")?.enabled).toBe(true);

   const correct = menu?.[0]?.click as (() => void) | undefined;
   correct?.();
   expect(contents.replaceMisspelling).toHaveBeenCalledWith("milk");
});
