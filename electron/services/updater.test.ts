import { beforeEach, expect, test, vi } from "vitest";

const { autoUpdater, mainWindow, notify } = vi.hoisted(() => ({
   autoUpdater: { checkForUpdates: vi.fn(), downloadUpdate: vi.fn(), quitAndInstall: vi.fn() },
   mainWindow: { setTaskbarProgress: vi.fn(), showMainWindow: vi.fn() },
   notify: vi.fn(),
}));
vi.mock("node:timers/promises", () => ({ setTimeout: vi.fn() }));
vi.mock("electron", () => ({ app: { isPackaged: true }, BrowserWindow: { getAllWindows: () => [] } }));
vi.mock("electron-log/main", () => ({ default: { error: vi.fn() } }));
vi.mock("electron-updater", () => ({ default: { autoUpdater } }));
vi.mock("../core/i18n", () => ({ default: { t: (key: string) => key } }));
vi.mock("../windows/main-window", () => mainWindow);
vi.mock("./notifications", () => ({ notify }));

const found = (version: string) => ({ isUpdateAvailable: true, updateInfo: { version } });

beforeEach(() => {
   vi.resetModules();
   vi.resetAllMocks();
});

test("announces each new version once", async () => {
   const { checkForUpdate, getUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValue(found("4.0.0"));
   await checkForUpdate();
   await checkForUpdate();
   expect(notify).toHaveBeenCalledTimes(1);
   expect(getUpdate()).toEqual({ status: "available", version: "4.0.0" });

   autoUpdater.checkForUpdates.mockResolvedValue(found("4.0.1"));
   await checkForUpdate();
   expect(notify).toHaveBeenCalledTimes(2);
});

test("stays quiet when there is nothing newer", async () => {
   const { checkForUpdate, getUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValue({ isUpdateAvailable: false, updateInfo: { version: "3.1.0" } });
   expect(await checkForUpdate()).toBe("latest");
   expect(notify).not.toHaveBeenCalled();
   expect(getUpdate()).toEqual({ status: "none" });
});

test("installs silently and restarts, once, however often it is clicked", async () => {
   const { checkForUpdate, installUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValue(found("4.0.0"));
   await checkForUpdate();
   await Promise.all([installUpdate(), installUpdate()]);
   expect(autoUpdater.downloadUpdate).toHaveBeenCalledTimes(1);
   expect(autoUpdater.quitAndInstall).toHaveBeenCalledExactlyOnceWith(true, true);
   expect(mainWindow.setTaskbarProgress.mock.calls).toEqual([[null], [0], ["busy"]]);
});

test("a failed download is reported and can be tried again", async () => {
   const { checkForUpdate, getUpdate, installUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValue(found("4.0.0"));
   await checkForUpdate();
   autoUpdater.downloadUpdate.mockRejectedValueOnce(new Error("offline"));
   await installUpdate();
   expect(notify).toHaveBeenLastCalledWith("update.failed");
   expect(mainWindow.setTaskbarProgress).toHaveBeenLastCalledWith(null);
   expect(getUpdate()).toEqual({ status: "available", version: "4.0.0" });
   expect(autoUpdater.quitAndInstall).not.toHaveBeenCalled();
});

test("a check that cannot reach the releases says so", async () => {
   const { checkForUpdate, getUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockRejectedValue(new Error("offline"));
   expect(await checkForUpdate()).toBe("unreachable");
   expect(getUpdate()).toEqual({ status: "none" });
});
