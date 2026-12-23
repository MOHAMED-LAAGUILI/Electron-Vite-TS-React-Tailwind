---

name: add-ipc-channel
description: Adds or changes a channel between the renderer and the main process in this app. Use when the UI needs files, the operating system, stored data or anything else that only Electron or Node.js can do.
---

Work through the files in this order; each step makes the next one type-check.

1. `shared/ipc.ts`: add the channel to `InvokeChannels` (the UI asks) or `EventChannels` (main announces), and a function to `AppApi`. Name it `area:verb`.
2. `shared/schemas.ts`: add a zod schema for each argument, with length limits on strings.
3. `electron/services/` or `electron/store/`: write the logic. It should not know about IPC.
4. `electron/ipc/index.ts`: register it with `handle(channel, [schemas], handler)`. If stored data changed, broadcast the change.
5. `electron/preload.ts`: expose it with `invoke()` or `subscribe()`.
6. `src/test/fake-api.ts`: add it to the fake.
7. Use it in the UI: `useLiveValue` for data, `attempt()` for actions.

Do not accept file paths from the renderer. Open the dialog in the main process, as `electron/services/image.ts` does.

Finish with `bun run check`. A channel missing from step 4 passes the type check and fails only when called, so also call it in the running app.
