import { useState } from "react";
import { Availability, type TimeSpan } from "@/components/availability";
import { StatusPage, type StatusPageIncident, type StatusPageService } from "@/components/status-page";
import {
   Timeline,
   TimelineGrid,
   TimelineHeader,
   TimelineProvider,
   TimelineRow,
   type TimelineRowData,
   TimelineSlot,
   TimelineSlotContent,
   type TimelineSlotData,
   TimelineSlotLabel,
} from "@/components/timeline";
import Layout from "../components/layout/Layout";

const servicesSeed: StatusPageService[] = [
   {
      days: [
         { date: "2026-05-07", label: "Stable", status: "operational", uptime: 99.99 },
         { date: "2026-05-08", label: "Stable", status: "operational", uptime: 99.98 },
         { date: "2026-05-09", label: "Degraded", status: "degraded", uptime: 99.4 },
         { date: "2026-05-10", status: "operational", uptime: 99.97 },
         { date: "2026-05-11", status: "operational", uptime: 99.98 },
         { date: "2026-05-12", status: "operational", uptime: 99.99 },
         { date: "2026-05-13", status: "operational", uptime: 99.98 },
      ],
      description: "Routes requests to core services and enforces auth.",
      group: "Edge",
      id: "svc-gateway",
      latency: "28ms",
      name: "API Gateway",
      status: "operational",
      uptime: 99.98,
   },
   {
      days: [
         { date: "2026-05-07", status: "operational", uptime: 99.9 },
         { date: "2026-05-08", label: "Increased latency", status: "degraded", uptime: 99.6 },
         { date: "2026-05-09", status: "degraded", uptime: 99.5 },
         { date: "2026-05-10", status: "operational", uptime: 99.7 },
         { date: "2026-05-11", status: "operational", uptime: 99.8 },
         { date: "2026-05-12", status: "degraded", uptime: 99.6 },
         { date: "2026-05-13", label: "Degraded", status: "degraded", uptime: 99.65 },
      ],
      description: "User sessions, tokens, and role-based access control.",
      group: "Identity",
      id: "svc-auth",
      latency: "58ms",
      name: "Authentication",
      status: "degraded",
      uptime: 99.65,
   },
   {
      days: [
         { date: "2026-05-07", status: "operational", uptime: 99.99 },
         { date: "2026-05-08", status: "operational", uptime: 99.97 },
         { date: "2026-05-09", label: "Elevated errors", status: "incident", uptime: 98.1 },
         { date: "2026-05-10", status: "incident", uptime: 98.3 },
         { date: "2026-05-11", status: "degraded", uptime: 99.1 },
         { date: "2026-05-12", status: "operational", uptime: 99.5 },
         { date: "2026-05-13", label: "Ongoing incident", status: "incident", uptime: 98.92 },
      ],
      description: "Transactional persistence for the application.",
      group: "Data",
      id: "svc-db",
      latency: "142ms",
      name: "Primary Database",
      status: "incident",
      uptime: 98.92,
   },
   {
      days: [
         { date: "2026-05-07", status: "operational", uptime: 99.95 },
         { date: "2026-05-08", label: "Deploy window", status: "maintenance", uptime: 99.4 },
         { date: "2026-05-09", status: "maintenance", uptime: 99.2 },
         { date: "2026-05-10", status: "operational", uptime: 99.8 },
         { date: "2026-05-11", status: "operational", uptime: 99.9 },
         { date: "2026-05-12", status: "maintenance", uptime: 99.35 },
         { date: "2026-05-13", label: "In progress", status: "maintenance", uptime: 99.3 },
      ],
      description: "Processes async jobs: emails, sync, and indexing.",
      group: "Compute",
      id: "svc-queue",
      latency: "—",
      name: "Background Workers",
      status: "maintenance",
      uptime: 99.3,
   },
];

const incidentsSeed: StatusPageIncident[] = [
   {
      description: "Increased connection churn led to timeouts on write-heavy endpoints. Mitigation deployed and query plans monitored.",
      id: "inc-2026-05-09",
      resolvedAt: undefined,
      services: ["Primary Database"],
      startedAt: "2026-05-09 14:12 UTC",
      status: "incident",
      title: "Spike in database timeouts",
   },
   {
      description: "Worker autoscaling delayed by one cycle. Jobs recovered after scaling completed.",
      id: "inc-2026-05-12",
      resolvedAt: "2026-05-12 12:10 UTC",
      services: ["Background Workers"],
      startedAt: "2026-05-12 09:45 UTC",
      status: "degraded",
      title: "Queue lag and delayed jobs",
   },
];

const rows: TimelineRowData[] = [
   { id: "studio-a", label: "Studio A" },
   { id: "studio-b", label: "Studio B" },
];

const initialSlots: TimelineSlotData[] = [
   {
      duration: 90,
      id: "design-review",
      rowId: "studio-a",
      startTime: "09:00",
      title: "Design review",
   },
];

export default function Blank2() {
   const [slots, setSlots] = useState(initialSlots);
   const [data, setData] = useState<TimeSpan[]>([
      {
         active: true,
         end_time: "12:00",
         id: "1",
         start_time: "09:00",
         week_day: 1,
      },
      {
         active: true,
         end_time: "16:00",
         id: "2",
         start_time: "14:00",
         week_day: 3,
      },
      {
         active: true,
         end_time: "11:30",
         id: "3",
         start_time: "10:00",
         week_day: 5,
      },
   ]);

   return (
      <Layout>
         <div className="w-full p-4 bg-background border rounded-lg">
            <Availability
               value={data}
               onValueChange={setData}
               days={[1, 2, 3, 4, 5]}
               startTime={8}
               endTime={18}
               useAmPm
               defaultLabel="Available"
               slotVariant="success"
            />
            <br />
            <br />

            <TimelineProvider
               config={{ endHour: 18, snapIntervalMinutes: 15, startHour: 8 }}
               onSlotPositionChange={(slotId, newTime, newRowId) => {
                  setSlots(current => current.map(slot => (slot.id === slotId ? { ...slot, rowId: newRowId, startTime: newTime } : slot)));
                  return true;
               }}
               onSlotResize={(slotId, newTime, newDuration) => {
                  setSlots(current =>
                     current.map(slot => (slot.id === slotId ? { ...slot, duration: newDuration, startTime: newTime } : slot))
                  );
                  return true;
               }}
               onSlotClick={slotId => {
                  console.log("Open details", slotId);
               }}
            >
               <Timeline
                  slots={slots}
                  rows={rows}
               >
                  <TimelineGrid>
                     <TimelineHeader columnLabel="Room" />
                     {rows.map(row => (
                        <TimelineRow
                           key={row.id}
                           row={row}
                           slots={slots}
                        >
                           {slot => (
                              <TimelineSlot slot={slot}>
                                 <div className="px-3 py-2">
                                    <TimelineSlotLabel>{String(slot.title)}</TimelineSlotLabel>
                                    <TimelineSlotContent>{slot.startTime}</TimelineSlotContent>
                                 </div>
                              </TimelineSlot>
                           )}
                        </TimelineRow>
                     ))}
                  </TimelineGrid>
               </Timeline>
            </TimelineProvider>

            <br />
            <br />

            <StatusPage
               title="Infrastructure status"
               description="Filter core platform services by current status or service group."
               services={servicesSeed}
               incidents={incidentsSeed}
            />
         </div>
      </Layout>
   );
}
