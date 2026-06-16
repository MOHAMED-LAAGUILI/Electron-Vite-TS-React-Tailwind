import * as os from "node:os";
import process from "node:process";
import { app, ipcMain } from "electron";
import si from "systeminformation";

export function registerSystemIpcHandlers(): void {
   ipcMain.handle("system:getInfo", async () => {
      const cpus = os.cpus();

      const totalMemory = os.totalmem();
      const freeMemory = os.freemem();
      const usedMemory = totalMemory - freeMemory;

      const [
         system,
         bios,
         baseboard,
         graphics,
         battery,
         osInfo,
         fsSize,
         networkInterfaces,
         networkStats,
         wifiNetworks,
         usbDevices,
         printers,
         dockerInfo,
         dockerContainers,
         processes,
      ] = await Promise.all([
         si.system(),
         si.bios(),
         si.baseboard(),
         si.graphics(),
         si.battery(),
         si.osInfo(),
         si.fsSize(),
         si.networkInterfaces(),
         si.networkStats(),
         si.wifiNetworks().catch(() => []),
         si.usb(),
         si.printer(),
         si.dockerInfo().catch(() => null),
         si.dockerContainers().catch(() => []),
         si.processes(),
      ]);
      const apps: any[] = await ((si as any).apps?.() ?? Promise.resolve([])).catch(() => []);

      return {
         applications: apps.map(app => ({
            installDate: app.installDate,
            name: app.name,
            path: app.path,
            publisher: app.publisher,
            version: app.version,
         })),

         battery,

         constants: {
            EOL: os.EOL,
            errno: os.constants.errno,
            signals: os.constants.signals,
         },

         cpu: {
            availableParallelism: os.availableParallelism(),
            cores: cpus.length,
            model: cpus[0]?.model ?? "Unknown",

            processors: cpus.map((cpu, index) => ({
               id: index,
               model: cpu.model,
               speed: cpu.speed,
               times: cpu.times,
            })),
            speed: cpus[0]?.speed ?? 0,
         },

         docker: {
            containers: dockerContainers,
            info: dockerInfo,
         },

         electron: {
            appName: app.getName(),
            appVersion: app.getVersion(),
            locale: app.getLocale(),

            versions: {
               chrome: process.versions.chrome,
               electron: process.versions.electron,
               node: process.versions.node,
               v8: process.versions.v8,
            },
         },

         graphics: {
            controllers: graphics.controllers,
            displays: graphics.displays,
         },

         hardware: {
            bios,
            motherboard: baseboard,
            system,
         },

         load: {
            average: os.loadavg(),
         },

         memory: {
            free: freeMemory,
            freeGB: +(freeMemory / 1024 ** 3).toFixed(2),
            total: totalMemory,

            totalGB: +(totalMemory / 1024 ** 3).toFixed(2),

            usagePercent: +((usedMemory / totalMemory) * 100).toFixed(2),
            used: usedMemory,
            usedGB: +(usedMemory / 1024 ** 3).toFixed(2),
         },

         network: {
            detailedInterfaces: networkInterfaces,
            interfaces: os.networkInterfaces(),
            stats: networkStats,
            wifi: wifiNetworks,
         },

         operatingSystem: osInfo,

         paths: {
            homedir: os.homedir(),
            tmpdir: os.tmpdir(),
         },

         peripherals: {
            printers,
            usb: usbDevices,
         },

         platform: {
            arch: os.arch(),
            endianness: os.endianness(),
            hostname: os.hostname(),
            machine: os.machine(),
            platform: os.platform(),
            release: os.release(),
            type: os.type(),
            version: os.version(),
         },

         processes: {
            all: processes.all,
            blocked: processes.blocked,
            list: processes.list,
            running: processes.running,
            sleeping: processes.sleeping,
         },

         runtime: {
            cwd: process.cwd(),
            execPath: process.execPath,
            nodeVersion: process.version,
            pid: process.pid,
            ppid: process.ppid,
            versions: process.versions,
         },

         storage: {
            disks: fsSize,
         },
         timestamp: new Date().toISOString(),

         uptime: {
            formatted: formatUptime(os.uptime()),
            seconds: os.uptime(),
         },

         user: {
            homedir: os.userInfo().homedir,
            shell: os.userInfo().shell,
            username: os.userInfo().username,
         },
      };
   });
}

function formatUptime(seconds: number): string {
   const days = Math.floor(seconds / 86400);
   const hours = Math.floor((seconds % 86400) / 3600);
   const minutes = Math.floor((seconds % 3600) / 60);
   const secs = Math.floor(seconds % 60);

   const parts: string[] = [];

   if (days > 0) parts.push(`${days}d`);
   if (hours > 0) parts.push(`${hours}h`);
   if (minutes > 0) parts.push(`${minutes}m`);
   if (secs > 0 || parts.length === 0) {
      parts.push(`${secs}s`);
   }

   return parts.join(" ");
}
