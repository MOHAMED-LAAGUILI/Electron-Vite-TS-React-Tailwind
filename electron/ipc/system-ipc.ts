import * as os from "node:os";
import { ipcMain } from "electron";

export function registerSystemIpcHandlers() {
   ipcMain.handle("system:getInfo", () => {
      const cpus = os.cpus();
      const totalMemory = os.totalmem();
      const freeMemory = os.freemem();
      const usedMemory = totalMemory - freeMemory;

      return {
         // Constants
         constants: {
            EOL: os.EOL,
            errno: os.constants.errno,
            signals: os.constants.signals,
         },

         // CPU Information
         cpu: {
            cores: cpus.length,
            model: cpus[0]?.model || "Unknown",
            processors: cpus.map((cpu, index) => ({
               id: index,
               model: cpu.model,
               speed: cpu.speed,
               times: cpu.times,
            })),
            speed: cpus[0]?.speed || 0,
         },

         // Load Average (Unix-like systems only)
         loadavg: os.loadavg(),

         // Memory Information
         memory: {
            free: freeMemory,
            freeGB: (freeMemory / 1073741824).toFixed(2),
            total: totalMemory,
            totalGB: (totalMemory / 1073741824).toFixed(2),
            usagePercent: ((usedMemory / totalMemory) * 100).toFixed(2),
            used: usedMemory,
            usedGB: (usedMemory / 1073741824).toFixed(2),
         },

         // Network Interfaces
         network: {
            interfaces: os.networkInterfaces(),
         },

         // Directory Paths
         paths: {
            endianness: os.endianness(),
            homedir: os.homedir(),
            tmpdir: os.tmpdir(),
         },
         // System Platform
         platform: {
            arch: os.arch(),
            hostname: os.hostname(),
            machine: os.machine(),
            name: os.platform(),
            release: os.release(),
            type: os.type(),
            version: os.version(),
         },

         // System Uptime
         uptime: {
            formatted: formatUptime(os.uptime()),
            hours: Math.floor(os.uptime() / 3600),
            minutes: Math.floor((os.uptime() % 3600) / 60),
            seconds: os.uptime(),
         },

         // User Information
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

   const parts = [];
   if (days > 0) parts.push(`${days}d`);
   if (hours > 0) parts.push(`${hours}h`);
   if (minutes > 0) parts.push(`${minutes}m`);
   if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

   return parts.join(" ");
}
