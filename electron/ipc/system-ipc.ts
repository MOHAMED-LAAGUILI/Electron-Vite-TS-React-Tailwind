import { ipcMain } from 'electron'
import * as os from 'node:os'

export function registerSystemIpcHandlers() {
  ipcMain.handle('system:getInfo', () => {
    const cpus = os.cpus()
    const totalMemory = os.totalmem()
    const freeMemory = os.freemem()
    const usedMemory = totalMemory - freeMemory

    return {
      // System Platform
      platform: {
        name: os.platform(),
        release: os.release(),
        version: os.version(),
        arch: os.arch(),
        hostname: os.hostname(),
        machine: os.machine(),
        type: os.type(),
      },

      // CPU Information
      cpu: {
        model: cpus[0]?.model || 'Unknown',
        cores: cpus.length,
        speed: cpus[0]?.speed || 0,
        processors: cpus.map((cpu, index) => ({
          id: index,
          model: cpu.model,
          speed: cpu.speed,
          times: cpu.times,
        })),
      },

      // Memory Information
      memory: {
        total: totalMemory,
        free: freeMemory,
        used: usedMemory,
        usagePercent: ((usedMemory / totalMemory) * 100).toFixed(2),
        totalGB: (totalMemory / 1073741824).toFixed(2),
        freeGB: (freeMemory / 1073741824).toFixed(2),
        usedGB: (usedMemory / 1073741824).toFixed(2),
      },

      // Network Interfaces
      network: {
        interfaces: os.networkInterfaces(),
      },

      // System Uptime
      uptime: {
        seconds: os.uptime(),
        hours: Math.floor(os.uptime() / 3600),
        minutes: Math.floor((os.uptime() % 3600) / 60),
        formatted: formatUptime(os.uptime()),
      },

      // User Information
      user: {
        username: os.userInfo().username,
        homedir: os.userInfo().homedir,
        shell: os.userInfo().shell,
      },

      // Directory Paths
      paths: {
        homedir: os.homedir(),
        tmpdir: os.tmpdir(),
        endianness: os.endianness(),
      },

      // Load Average (Unix-like systems only)
      loadavg: os.loadavg(),

      // Constants
      constants: {
        EOL: os.EOL,
        signals: os.constants.signals,
        errno: os.constants.errno,
      },
    }
  })
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = Math.floor(seconds % 60)

  const parts = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0) parts.push(`${minutes}m`)
  if (secs > 0 || parts.length === 0) parts.push(`${secs}s`)

  return parts.join(' ')
}
