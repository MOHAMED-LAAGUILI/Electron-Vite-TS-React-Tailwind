import os from "node:os";
import type { SystemInfo } from "../../shared/ipc";

export function getSystemInfo(): SystemInfo {
   const cpus = os.cpus();
   const { homedir, shell, username } = os.userInfo();

   return {
      cpu: { cores: cpus.length, model: cpus[0]?.model.trim() ?? "", speedMhz: cpus[0]?.speed ?? 0 },
      host: { arch: os.arch(), hostname: os.hostname(), name: os.version(), release: os.release() },
      loadAverage: process.platform === "win32" ? null : os.loadavg(),
      memory: { freeBytes: os.freemem(), totalBytes: os.totalmem() },
      network: Object.entries(os.networkInterfaces()).map(([name, addresses = []]) => ({
         addresses: addresses.map(({ address, family, internal }) => ({ address, family, internal })),
         name,
      })),
      uptimeSeconds: Math.floor(os.uptime()),
      user: { homedir, shell, username },
      versions: { chrome: process.versions.chrome, electron: process.versions.electron, node: process.versions.node },
   };
}
