import { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";

interface SystemInfo {
   platform: {
      name: string;
      release?: string;
      version?: string;
      arch?: string;
      hostname?: string;
      machine?: string;
      type?: string;
      endianness?: string;
   };
   cpu: {
      model: string;
      cores: number;
      speed: number;
      processors: Array<{
         id: number;
         model: string;
         speed: number;
         times: {
            user: number;
            nice?: number;
            sys: number;
            idle: number;
            irq?: number;
         };
      }>;
   };
   memory: {
      total: number;
      free: number;
      used: number;
      usagePercent: string;
      totalGB: string;
      freeGB: string;
      usedGB: string;
   };
   network: {
      interfaces: Record<string, any[]>;
   };
   uptime: {
      seconds: number;
      hours: number;
      minutes: number;
      formatted: string;
   };
   user: {
      username?: string;
      homedir?: string;
      shell?: string;
   };
   paths: {
      homedir?: string;
      tmpdir?: string;
      endianness?: string;
   };
   loadavg: number[];
   constants?: any;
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

export default function SystemInfo() {
   const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);

   useEffect(() => {
      const fetchSystemInfo = async () => {
         try {
            if (!window.systemAPI) {
               throw new Error("systemAPI not available");
            }
            const raw: any = await (window as any).systemAPI.getInfo();

            // Normalize the IPC payload into the shape this component expects
            const normalized: SystemInfo = {
               constants: raw.constants ?? raw.constants ?? {},

               cpu: {
                  cores: raw.cpu?.cores ?? raw.cpu?.processors?.length ?? 0,
                  model: raw.cpu?.model ?? raw.cpu?.manufacturer ?? "Unknown",
                  processors: (raw.cpu?.processors ?? raw.cpu?.processors ?? []).map((p: any, idx: number) => ({
                     id: p.id ?? idx,
                     model: p.model ?? p.cpu ?? "",
                     speed: p.speed ?? 0,
                     times: p.times ?? p.cpuTimes ?? { idle: 0, sys: 0, user: 0 },
                  })),
                  speed: raw.cpu?.speed ?? 0,
               },

               loadavg: raw.load?.average ?? raw.loadavg ?? [],

               memory: {
                  free: raw.memory?.free ?? 0,
                  freeGB: String(raw.memory?.freeGB ?? +((raw.memory?.free ?? 0) / 1024 ** 3).toFixed(2)),
                  total: raw.memory?.total ?? 0,
                  totalGB: String(raw.memory?.totalGB ?? +((raw.memory?.total ?? 0) / 1024 ** 3).toFixed(2)),
                  usagePercent: String(raw.memory?.usagePercent ?? 0),
                  used: raw.memory?.used ?? (raw.memory?.total ?? 0) - (raw.memory?.free ?? 0),
                  usedGB: String(raw.memory?.usedGB ?? +((raw.memory?.used ?? 0) / 1024 ** 3).toFixed(2)),
               },

               network: {
                  interfaces: raw.network?.interfaces ?? raw.network?.detailedInterfaces ?? {},
               },

               paths: {
                  endianness: raw.platform?.endianness ?? raw.platform?.endianness,
                  homedir: raw.paths?.homedir ?? raw.user?.homedir ?? "",
                  tmpdir: raw.paths?.tmpdir ?? "",
               },
               platform: {
                  arch: raw.platform?.arch ?? raw.platform?.architecture,
                  endianness: raw.platform?.endianness,
                  hostname: raw.platform?.hostname,
                  machine: raw.platform?.machine,
                  name: raw.operatingSystem?.distro || raw.platform?.platform || raw.platform?.name || "Unknown",
                  release: raw.platform?.release ?? raw.operatingSystem?.release,
                  type: raw.platform?.type,
                  version: raw.platform?.version ?? raw.operatingSystem?.build,
               },

               uptime: {
                  formatted: raw.uptime?.formatted ?? formatUptime(raw.uptime?.seconds ?? raw.uptime ?? 0),
                  hours: Math.floor((raw.uptime?.seconds ?? raw.uptime ?? 0) / 3600),
                  minutes: Math.floor(((raw.uptime?.seconds ?? raw.uptime ?? 0) % 3600) / 60),
                  seconds: raw.uptime?.seconds ?? raw.uptime ?? 0,
               },

               user: {
                  homedir: raw.user?.homedir ?? raw.paths?.homedir ?? "",
                  shell: raw.user?.shell ?? "",
                  username: raw.user?.username ?? raw.user?.userName ?? "",
               },
            };

            setSystemInfo(normalized);
         } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to fetch system info");
         } finally {
            setLoading(false);
         }
      };

      fetchSystemInfo();
   }, []);

   if (loading) {
      return (
         <div className="flex items-center justify-center h-screen">
            <div className="text-foreground">Loading system information...</div>
         </div>
      );
   }

   if (error) {
      return (
         <div className="flex items-center justify-center h-screen">
            <div className="text-destructive">Error: {error}</div>
         </div>
      );
   }

   if (!systemInfo) {
      return null;
   }

   return (
      <Layout>
         <div className="container mx-auto p-6 space-y-6">
            <h1 className="text-3xl font-bold text-foreground">System Information</h1>

            {/* Platform Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">Platform</h2>
               <div className="grid grid-cols-2 gap-4 text-sm">
                  <InfoItem
                     label="Platform"
                     value={systemInfo.platform.name}
                  />
                  <InfoItem
                     label="Release"
                     value={systemInfo.platform.release}
                  />
                  <InfoItem
                     label="Version"
                     value={systemInfo.platform.version}
                  />
                  <InfoItem
                     label="Architecture"
                     value={systemInfo.platform.arch}
                  />
                  <InfoItem
                     label="Hostname"
                     value={systemInfo.platform.hostname}
                  />
                  <InfoItem
                     label="Machine"
                     value={systemInfo.platform.machine}
                  />
                  <InfoItem
                     label="Type"
                     value={systemInfo.platform.type}
                  />
               </div>
            </div>

            {/* CPU Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">CPU</h2>
               <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <InfoItem
                     label="Model"
                     value={systemInfo.cpu.model}
                  />
                  <InfoItem
                     label="Cores"
                     value={systemInfo.cpu.cores.toString()}
                  />
                  <InfoItem
                     label="Speed"
                     value={`${systemInfo.cpu.speed} MHz`}
                  />
               </div>
               <div className="mt-4">
                  <h3 className="font-medium mb-2 text-foreground">Processors</h3>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                     {systemInfo.cpu.processors.map(proc => (
                        <div
                           key={proc.id}
                           className="bg-muted p-3 rounded text-xs"
                        >
                           <div className="font-medium">Core {proc.id}</div>
                           <div className="text-muted-foreground">
                              User: {proc.times.user}ms, System: {proc.times.sys}ms, Idle: {proc.times.idle}ms
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </div>

            {/* Memory Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">Memory</h2>
               <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  <InfoItem
                     label="Total"
                     value={`${systemInfo.memory.totalGB} GB`}
                  />
                  <InfoItem
                     label="Free"
                     value={`${systemInfo.memory.freeGB} GB`}
                  />
                  <InfoItem
                     label="Used"
                     value={`${systemInfo.memory.usedGB} GB`}
                  />
                  <InfoItem
                     label="Usage"
                     value={`${systemInfo.memory.usagePercent}%`}
                  />
               </div>
               <div className="w-full bg-muted rounded-full h-4">
                  <div
                     className="bg-primary h-4 rounded-full transition-all"
                     style={{ width: `${systemInfo.memory.usagePercent}%` }}
                  />
               </div>
            </div>

            {/* Network Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">Network Interfaces</h2>
               <div className="space-y-4">
                  {Object.entries(systemInfo.network.interfaces).map(([ifaceName, addresses]) => (
                     <div
                        key={ifaceName}
                        className="bg-muted p-4 rounded"
                     >
                        <div className="font-medium mb-2">{ifaceName}</div>
                        <div className="space-y-1 text-sm">
                           {addresses.map((addr, idx) => (
                              <div
                                 key={idx}
                                 className="text-muted-foreground"
                              >
                                 {addr.family}: {addr.address} {addr.internal && "(internal)"}
                              </div>
                           ))}
                        </div>
                     </div>
                  ))}
               </div>
            </div>

            {/* Uptime Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">System Uptime</h2>
               <div className="grid grid-cols-2 gap-4 text-sm">
                  <InfoItem
                     label="Formatted"
                     value={systemInfo.uptime.formatted}
                  />
                  <InfoItem
                     label="Hours"
                     value={systemInfo.uptime.hours.toString()}
                  />
                  <InfoItem
                     label="Minutes"
                     value={systemInfo.uptime.minutes.toString()}
                  />
                  <InfoItem
                     label="Seconds"
                     value={systemInfo.uptime.seconds.toString()}
                  />
               </div>
            </div>

            {/* User Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">User</h2>
               <div className="grid grid-cols-2 gap-4 text-sm">
                  <InfoItem
                     label="Username"
                     value={systemInfo.user.username}
                  />
                  <InfoItem
                     label="Home Directory"
                     value={systemInfo.user.homedir}
                  />
                  <InfoItem
                     label="Shell"
                     value={systemInfo.user.shell || "N/A"}
                  />
               </div>
            </div>

            {/* Paths Info */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">System Paths</h2>
               <div className="grid grid-cols-2 gap-4 text-sm">
                  <InfoItem
                     label="Home Directory"
                     value={systemInfo.paths.homedir}
                  />
                  <InfoItem
                     label="Temp Directory"
                     value={systemInfo.paths.tmpdir}
                  />
                  <InfoItem
                     label="Endianness"
                     value={systemInfo.paths.endianness}
                  />
               </div>
            </div>

            {/* Load Average */}
            <div className="bg-card rounded-lg border p-6">
               <h2 className="text-xl font-semibold mb-4 text-foreground">Load Average</h2>
               <div className="text-sm">
                  {systemInfo.loadavg.length > 0 ? (
                     <div className="flex gap-4">
                        <InfoItem
                           label="1 min"
                           value={systemInfo.loadavg[0].toFixed(2)}
                        />
                        <InfoItem
                           label="5 min"
                           value={systemInfo.loadavg[1].toFixed(2)}
                        />
                        <InfoItem
                           label="15 min"
                           value={systemInfo.loadavg[2].toFixed(2)}
                        />
                     </div>
                  ) : (
                     <div className="text-muted-foreground">Not available on this platform</div>
                  )}
               </div>
            </div>
         </div>
      </Layout>
   );
}

function InfoItem({ label, value }: { label: string; value?: string | number }) {
   const display = value === undefined || value === null ? "N/A" : String(value);

   return (
      <div>
         <div className="text-muted-foreground">{label}</div>
         <div className="font-medium text-foreground break-all">{display}</div>
      </div>
   );
}
