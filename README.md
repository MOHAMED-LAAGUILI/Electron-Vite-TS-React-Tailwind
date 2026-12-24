# Electron + Vite + React + Tailwind

A desktop app template with a typed, validated bridge between the UI and the operating system. It includes a dashboard, a todo list, live system information, a screenshot tool, a floating activity bar, a tray menu, and English, Spanish and French translations.

## Download

**[Download for Windows (.exe, 64-bit)](https://github.com/MOHAMED-LAAGUILI/Electron-Vite-TS-React-Tailwind/releases/download/v3.8.0/vite-electron-app-setup-3.8.0.exe)** · [All versions](https://github.com/MOHAMED-LAAGUILI/Electron-Vite-TS-React-Tailwind/releases)

Windows may warn about an unknown publisher, because the installer is not signed. Choose **More info**, then **Run anyway**. After that, the app offers new versions itself.

## Quick start

You need [Bun](https://bun.sh) 1.4 or newer and Node.js 22.22 or newer.

```sh
bun install
bun run dev
```

The first `dev` also downloads the Electron binary, which can take a few minutes. Changes to the UI appear immediately; changes in `electron/` restart the app.

## Commands

| Command              | What it does                                                  |
| -------------------- | ------------------------------------------------------------- |
| `bun run dev`        | Runs the app with hot reload                                  |
| `bun run start`      | Builds the app and runs that build                            |
| `bun run check`      | Type check, lint, dead-code check and tests; CI runs the same |
| `bun run format`     | Formats the code and applies safe lint fixes                  |
| `bun run test:watch` | Runs the tests on every change                                |
| `bun run package`    | Creates an unpacked app in `release/`, without an installer   |
| `bun run make`       | Creates the installer for your operating system in `release/` |
| `bun run release`    | Publishes a new version, see [Releasing](#releasing)          |

## Structure

| Folder      | Contents                                                              |
| ----------- | --------------------------------------------------------------------- |
| `electron/` | Main process: windows, menus, tray, storage and updates               |
| `shared/`   | Used by both sides: IPC contract, validation schemas and translations |
| `src/`      | The UI, which has no access to Node.js                                |
| `public/`   | Files copied into the app as they are                                 |
| `build/`    | Icons for the installers                                              |

[docs/architecture.md](docs/architecture.md) explains how the parts work together and how to add a feature.

## Releasing

On `main`, with everything committed and the [GitHub CLI](https://cli.github.com) signed in:

```sh
bun run release minor
```

Use `patch` for fixes, `minor` for features and `major` for breaking changes. Add `--dry-run` to see the new version without releasing it.

It stops when a local branch has changes that are not on `main`, because installed apps would miss them. Add `--allow-unmerged` to release without them.

The command runs the checks, raises the version, also in the download link above, and pushes it. GitHub then builds the Windows installer and publishes it as a release. Follow it with `gh run watch`.

### What users see

Installed apps look for a new release at startup and every five minutes. When there is one:

1. A Windows notification announces it, and an update button appears in the sidebar, the activity bar and the tray menu.
2. One click on any of them downloads the update, installs it and restarts the app.

### Limits

- **Updates need a public repository.** Installed apps cannot read releases of a private one, and shipping a token in the app would expose it.
- **The installers are not signed.** Windows shows a warning on the first installation, and macOS refuses updates, until you [set up code signing](https://www.electron.build/code-signing).

## License

[MIT](LICENSE)
