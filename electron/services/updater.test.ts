import { beforeEach, expect, test, vi } from "vitest";

const { autoUpdater, mainWindow, net, notify } = vi.hoisted(() => ({
   autoUpdater: { checkForUpdates: vi.fn(), downloadUpdate: vi.fn(), quitAndInstall: vi.fn() },
   mainWindow: { setTaskbarProgress: vi.fn(), showMainWindow: vi.fn() },
   net: { isOnline: vi.fn() },
   notify: vi.fn(),
}));
vi.mock("node:timers/promises", () => ({ setTimeout: vi.fn() }));
vi.mock("electron", () => ({ app: { isPackaged: true }, BrowserWindow: { getAllWindows: () => [] }, net }));
vi.mock("electron-log/main", () => ({ default: { error: vi.fn() } }));
vi.mock("electron-updater", () => ({ default: { autoUpdater } }));
vi.mock("../core/i18n", () => ({ default: { t: (key: string) => key } }));
vi.mock("../windows/main-window", () => mainWindow);
vi.mock("./notifications", () => ({ notify }));

const found = (version: string) => ({ isUpdateAvailable: true, updateInfo: { version } });

beforeEach(() => {
   vi.resetModules();
   vi.resetAllMocks();
   net.isOnline.mockReturnValue(true);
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
   await checkForUpdate();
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
   expect(mainWindow.setTaskbarProgress.mock.calls).toEqual([[null], [0], [0], ["busy"]]);
});

test("installs the newest version, even one released after the announcement or during the download", async () => {
   const { checkForUpdate, getUpdate, installUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValueOnce(found("4.0.0"));
   await checkForUpdate();

   autoUpdater.checkForUpdates.mockResolvedValueOnce(found("4.0.1")).mockResolvedValue(found("4.0.2"));
   const versions: unknown[] = [];
   autoUpdater.downloadUpdate.mockImplementation(async () => versions.push(getUpdate()));
   await installUpdate();
   expect(versions).toEqual(["4.0.1", "4.0.2"].map(version => ({ percent: 0, status: "downloading", version })));
   expect(getUpdate()).toEqual({ status: "installing", version: "4.0.2" });
   expect(autoUpdater.quitAndInstall).toHaveBeenCalledTimes(1);
});

test("installs the known version when the check before the download fails", async () => {
   const { checkForUpdate, getUpdate, installUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValueOnce(found("4.0.0")).mockRejectedValue(new Error("no answer"));
   await checkForUpdate();
   await installUpdate();
   expect(autoUpdater.downloadUpdate).toHaveBeenCalledTimes(1);
   expect(getUpdate()).toEqual({ status: "installing", version: "4.0.0" });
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

test("a failed check stays quiet, and none is made while offline", async () => {
   const { checkForUpdate, getUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockRejectedValue(new Error("no answer"));
   await checkForUpdate();
   net.isOnline.mockReturnValue(false);
   await checkForUpdate();
   expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(1);
   expect(notify).not.toHaveBeenCalled();
   expect(getUpdate()).toEqual({ status: "none" });
});

test("a check that ends during the installation does not disturb it", async () => {
   const { checkForUpdate, getUpdate, installUpdate } = await import("./updater");
   autoUpdater.checkForUpdates.mockResolvedValue(found("4.0.0"));
   await checkForUpdate();

   const late = Promise.withResolvers<ReturnType<typeof found>>();
   autoUpdater.checkForUpdates.mockReturnValueOnce(late.promise);
   const check = checkForUpdate();
   await installUpdate();
   late.resolve(found("4.0.1"));
   await check;
   expect(getUpdate()).toEqual({ status: "installing", version: "4.0.0" });
});
