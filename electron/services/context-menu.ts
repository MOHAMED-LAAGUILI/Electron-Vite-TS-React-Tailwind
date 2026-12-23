import { app, type ContextMenuParams, Menu, type MenuItemConstructorOptions, type WebContents } from "electron";
import i18n from "../core/i18n";

function buildTemplate(contents: WebContents, params: ContextMenuParams): MenuItemConstructorOptions[] {
   const { dictionarySuggestions, editFlags, isEditable, selectionText } = params;
   const t = i18n.t;
   const separator: MenuItemConstructorOptions = { type: "separator" };
   const copy: MenuItemConstructorOptions = { enabled: editFlags.canCopy, label: t("menu.copy"), role: "copy" };

   if (!isEditable) return selectionText.trim() ? [copy] : [];

   const corrections = dictionarySuggestions.map(word => ({ click: () => contents.replaceMisspelling(word), label: word }));
   return [
      ...corrections,
      ...(corrections.length > 0 ? [separator] : []),
      { enabled: editFlags.canUndo, label: t("menu.undo"), role: "undo" },
      { enabled: editFlags.canRedo, label: t("menu.redo"), role: "redo" },
      separator,
      { enabled: editFlags.canCut, label: t("menu.cut"), role: "cut" },
      copy,
      { enabled: editFlags.canPaste, label: t("menu.paste"), role: "paste" },
      separator,
      { enabled: editFlags.canSelectAll, label: t("menu.selectAll"), role: "selectAll" },
   ];
}

/** Right-click menu for text fields and selected text, in every window. Elsewhere a right click does nothing. */
export function enableContextMenu(): void {
   app.on("web-contents-created", (_event, contents) => {
      contents.on("context-menu", (_menuEvent, params) => {
         const template = buildTemplate(contents, params);
         if (template.length > 0) Menu.buildFromTemplate(template).popup();
      });
   });
}
