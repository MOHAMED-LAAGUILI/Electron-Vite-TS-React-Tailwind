# CLAUDE.md

Electron desktop app: Vite, React, TypeScript, Tailwind. Use Bun, not npm. Read `docs/architecture.md` before changing IPC, settings, storage or windows.

## Commands

- `bun run check`: type check, lint, dead code and tests. Run it before you call work finished.
- `bun run format`: fixes formatting and import order.
- `bunx vitest run <file>`: one test file.
- `bun run dev`: runs the app. In a build the CSP is stricter, so check UI that loads resources with `bun run start` too.

## Rules

- `src/` must not import `electron` or Node.js modules. It imports only **types** from `shared/schemas.ts`, so that zod stays out of the UI bundle.
- New IPC goes through `shared/ipc.ts`, `handle()` and a zod schema. Never expose `ipcRenderer` or call `ipcMain` directly.
- The main process owns state. After a change it broadcasts; components read through `useLiveValue`.
- Change settings only with `updateSettings()`.
- Wrap user actions in `attempt()` so that failures reach the user.
- All visible text is translated: add keys to `en`, `es` and `fr` in `shared/locales/`.
- Style with the color tokens in `src/index.css` (`bg-card`, `text-muted-foreground`), not fixed colors. Panels use `glass`; `goo` goes only on layers without text (see "Look and motion" in the architecture doc). Icon-only buttons need an `aria-label`.
- `src/components/ui/` comes from shadcn/ui; add more with `bunx shadcn@latest add <name>`, then remove what it adds beyond the component.
- Everything is bundled, so all packages are `devDependencies`. A package with native code would need changes in `electron-builder.yml`.

## Gotchas

- `cn` merges classes, but unlike `tailwind-merge` it lets `sr-only`, `truncate`, `place-items-*` and `place-content-*` pass without removing the classes they replace. Do not use them to override the styles of a component; put them on a wrapper.
- The store file names (`auth`, `settings`, `todos`) and `name` in `package.json` decide where user data lives. Renaming them loses users' data.
- `appId` in `electron-builder.yml` and `APP_ID` in `electron/core/windows-identity.ts` must match. On Windows, development uses its own ID and Start menu shortcuts.
- `bun run release` publishes to every installed app. Run it only when the user asks for a release.
- The activity bar is the same page as the main window, opened with `#activity-bar`.
- "Launch at login" switched on during `bun run dev` registers the bare Electron binary, not this app. Switch it off again after testing.
