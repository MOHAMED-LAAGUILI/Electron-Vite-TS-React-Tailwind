import { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";

interface SystemInfo {
   platform: {
      name: string;
      release: string;
      version: string;
      arch: string;
      hostname: string;
      machine: string;
      type: string;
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
            nice: number;
            sys: number;
            idle: number;
            irq: number;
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
      interfaces: Record<
         string,
         Array<{
            address: string;
            netmask: string;
            family: string;
            mac: string;
            internal: boolean;
            cidr: string;
         }>
      >;
   };
   uptime: {
      seconds: number;
      hours: number;
      minutes: number;
      formatted: string;
   };
   user: {
      username: string;
      homedir: string;
      shell: string;
   };
   paths: {
      homedir: string;
      tmpdir: string;
      endianness: string;
   };
   loadavg: number[];
   constants: {
      EOL: string;
      signals: Record<string, number>;
      errno: Record<string, number>;
   };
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
            const info = (await window.systemAPI.getInfo()) as unknown as SystemInfo;
            setSystemInfo(info);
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

function InfoItem({ label, value }: { label: string; value: string }) {
   return (
      <div>
         <div className="text-muted-foreground">{label}</div>
         <div className="font-medium text-foreground break-all">{value}</div>
      </div>
   );
}
