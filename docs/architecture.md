# Architecture

## Processes

```
src/ (renderer, sandboxed)  →  electron/preload.ts  →  electron/ipc  →  services, store, windows
        window.api               one function               validation
                                 per channel
```

The renderer never sees Electron or Node.js. Everything it can do is listed in `AppApi` in `shared/ipc.ts`, and the preload script exposes exactly that as `window.api`.

## Main process

| Folder      | Responsibility                                                        |
| ----------- | --------------------------------------------------------------------- |
| `core/`     | Paths, the `app://` protocol, security rules and translations         |
| `ipc/`      | Registers every channel, in `index.ts`                                |
| `services/` | Features: settings, menus, tray, images, idle reminder, updates, chat |
| `store/`    | Reads and writes JSON files in the user data folder                   |
| `windows/`  | The main window and the activity bar                                  |

## Data flow

The main process owns all state.

1. The UI calls `window.api.todos.add(...)`.
2. `handle()` checks that the caller is one of the app's own pages and validates the arguments with zod.
3. The store saves the change, and the main process broadcasts `todos:changed`.
4. `useLiveValue` updates every window that shows todos, including the activity bar.

Because of step 4, components do not update their own copy after a change.

Settings work the same way. `updateSettings()` is the only place that changes one, whether the change comes from the settings dialog, the menu or the tray.

The theme needs no code in the renderer: the main process sets `nativeTheme.themeSource`, which changes `prefers-color-scheme`, and the CSS follows.

## One instance

Only one copy runs per user. `main.ts` takes a lock at startup; a second launch quits at once and brings the first window back to the front. The lock belongs to the user data folder, which `bun run dev` shares with the installed app, so close one before you start the other.

## Updates

`services/updater.ts` holds the state: `none`, `available`, `downloading` or `installing`. It announces each new version once. Nothing is downloaded until the user asks for it; after that a dialog and the taskbar button show the progress, and the app installs it silently and restarts. It looks for a newer version once more before and after the download, so it always restarts into the newest one. A failure returns it to `available`, so the user can try again.

It does nothing in an app that is not packaged. To test it, build two installers with different versions and a `generic` publish provider that points to a local web server.

## Chat

The chat talks to the providers in `PROVIDERS` (`shared/chat.ts`), which all offer the API of OpenAI. To add one, extend that list and the `chat.provider.hint` texts.

- `services/chat-api.ts` makes the requests, `services/chat-providers.ts` connects providers and lists their models, and `services/chat.ts` runs the answers. An answer being written lives in memory and is broadcast as `chat:changed`; it is saved to `chats.json` once it ends.
- API keys are entered by the user and stored encrypted with `safeStorage`. The page can replace them but never read them. A key is sent only to the server it was entered for. Never put a key in the code: the repository and the installers are public.
- `isChatUrl` in `shared/chat.ts` allows plain `http:` only for this computer.
- Answers arrive in uneven pieces. `src/hooks/use-reveal.ts` shows them word by word at a steady pace, and each word comes into focus with `animate-word-in`.
- `src/components/chat/markdown.tsx` shows answers. They are untrusted: no HTML, no images, and links open in the browser.

## Security

| Rule                                                                                      | Where                      |
| ----------------------------------------------------------------------------------------- | -------------------------- |
| Sandbox, context isolation, no Node.js in pages                                           | `windows/load-renderer.ts` |
| Navigation to other sites and new windows are blocked; `https:` links open in the browser | `core/security.ts`         |
| All permissions (camera, location and so on) but copying are denied                       | `core/security.ts`         |
| IPC refuses unknown pages and invalid arguments                                           | `ipc/handle.ts`            |
| Built pages are served from `app://renderer`, not `file://`                               | `core/app-protocol.ts`     |
| Strict Content Security Policy in builds; no remote scripts, images or requests           | `vite.config.ts`           |
| Electron fuses: no `ELECTRON_RUN_AS_NODE`, no inspector, verified asar                    | `electron-builder.yml`     |

The profile is a name and an email stored on this computer. It is **not** authentication and protects nothing.

## Look and motion

- The colors follow the look of Claude: warm ivory and charcoal with a clay accent, and serif headings (`font-heading`). Avoid cool grays.
- The user picks the primary color in the settings. To add one, extend `PRIMARY_COLORS` in `shared/schemas.ts`, `COLOR_OPTIONS` in `src/components/settings-dialog.tsx`, `src/index.css` and the `color` texts.
- `panel` (in `src/index.css`) is a card: flat, with a thin border and barely a shadow. Dialogs and menus use `bg-popover`, a border and a larger shadow.
- The settings are a dialog, `src/components/settings-dialog.tsx`. Add a row to a section in `getSections`; the search finds it by its label and hint.
- `goo` melts nearby shapes into each other. It would melt text as well, so it goes on a separate layer behind the content, as in `GooIndicator` and `ActivityBar`.
- `revealTheme` uncovers a new theme in a growing circle. The main process still switches it, so there is no `dark` class. The native menus ask the main window to do it (`theme:requested`).
- Motion is short, small and never bounces. `ease-soft` is the curve for all of it, `animate-page-in` brings in anything new, and `shimmer` marks text that is loading. All motion stops when the operating system asks for reduced motion.
- The activity bar is see-through but does not blur the desktop: CSS cannot see behind a window, and Windows turns its own blur off for windows without focus.

## Adding a feature that needs the main process

1. Add the channel to `InvokeChannels` and `AppApi` in `shared/ipc.ts`.
2. Add a zod schema for its arguments to `shared/schemas.ts`.
3. Write the logic in `electron/services/`, or `electron/store/` for data.
4. Register it in `electron/ipc/index.ts` and expose it in `electron/preload.ts`.

TypeScript reports a missing preload entry and a schema that does not match the contract. It does **not** report a channel that was never registered in step 4.

To load something from the internet in a page, you also have to allow it in the Content Security Policy. Requests from the main process, like those of the chat, need no change there.

## Adding a page

Create `src/pages/<name>.tsx` with a default export, add it to `src/app/router.tsx` (below `PageFrame`, unless it fills the window like the chat), and add a link in `src/components/layout/sidebar.tsx` (`PAGES`, or `COMPONENTS` for the section that shows UI components). Each page is loaded on demand.

## Adding a translation

Add the key to all three files in `shared/locales/`; a test fails if one is missing. For a new language, add its file, then extend `shared/i18n.ts`, `FLAGS` in `electron/services/settings-menu.ts`, and the language lists in `electron-builder.yml`.
