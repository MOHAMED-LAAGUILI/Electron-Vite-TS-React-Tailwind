import { Availability, TimeSpan } from "@/components/availability"
import Layout from "../components/layout/Layout"
import { useState } from "react"
import { StatusPage, type StatusPageIncident, type StatusPageService } from "@/components/status-page"
import { Timeline, TimelineGrid, TimelineHeader, TimelineProvider, TimelineRow, TimelineRowData, TimelineSlot, TimelineSlotContent, TimelineSlotData, TimelineSlotLabel } from "@/components/timeline"

const servicesSeed: StatusPageService[] = [
  {
    id: "svc-gateway",
    name: "API Gateway",
    description: "Routes requests to core services and enforces auth.",
    group: "Edge",
    status: "operational",
    uptime: 99.98,
    latency: "28ms",
    days: [
      { date: "2026-05-07", status: "operational", uptime: 99.99, label: "Stable" },
      { date: "2026-05-08", status: "operational", uptime: 99.98, label: "Stable" },
      { date: "2026-05-09", status: "degraded", uptime: 99.4, label: "Degraded" },
      { date: "2026-05-10", status: "operational", uptime: 99.97 },
      { date: "2026-05-11", status: "operational", uptime: 99.98 },
      { date: "2026-05-12", status: "operational", uptime: 99.99 },
      { date: "2026-05-13", status: "operational", uptime: 99.98 },
    ],
  },
  {
    id: "svc-auth",
    name: "Authentication",
    description: "User sessions, tokens, and role-based access control.",
    group: "Identity",
    status: "degraded",
    uptime: 99.65,
    latency: "58ms",
    days: [
      { date: "2026-05-07", status: "operational", uptime: 99.9 },
      { date: "2026-05-08", status: "degraded", uptime: 99.6, label: "Increased latency" },
      { date: "2026-05-09", status: "degraded", uptime: 99.5 },
      { date: "2026-05-10", status: "operational", uptime: 99.7 },
      { date: "2026-05-11", status: "operational", uptime: 99.8 },
      { date: "2026-05-12", status: "degraded", uptime: 99.6 },
      { date: "2026-05-13", status: "degraded", uptime: 99.65, label: "Degraded" },
    ],
  },
  {
    id: "svc-db",
    name: "Primary Database",
    description: "Transactional persistence for the application.",
    group: "Data",
    status: "incident",
    uptime: 98.92,
    latency: "142ms",
    days: [
      { date: "2026-05-07", status: "operational", uptime: 99.99 },
      { date: "2026-05-08", status: "operational", uptime: 99.97 },
      { date: "2026-05-09", status: "incident", uptime: 98.1, label: "Elevated errors" },
      { date: "2026-05-10", status: "incident", uptime: 98.3 },
      { date: "2026-05-11", status: "degraded", uptime: 99.1 },
      { date: "2026-05-12", status: "operational", uptime: 99.5 },
      { date: "2026-05-13", status: "incident", uptime: 98.92, label: "Ongoing incident" },
    ],
  },
  {
    id: "svc-queue",
    name: "Background Workers",
    description: "Processes async jobs: emails, sync, and indexing.",
    group: "Compute",
    status: "maintenance",
    uptime: 99.3,
    latency: "—",
    days: [
      { date: "2026-05-07", status: "operational", uptime: 99.95 },
      { date: "2026-05-08", status: "maintenance", uptime: 99.4, label: "Deploy window" },
      { date: "2026-05-09", status: "maintenance", uptime: 99.2 },
      { date: "2026-05-10", status: "operational", uptime: 99.8 },
      { date: "2026-05-11", status: "operational", uptime: 99.9 },
      { date: "2026-05-12", status: "maintenance", uptime: 99.35 },
      { date: "2026-05-13", status: "maintenance", uptime: 99.3, label: "In progress" },
    ],
  },
]

const incidentsSeed: StatusPageIncident[] = [
  {
    id: "inc-2026-05-09",
    title: "Spike in database timeouts",
    status: "incident",
    startedAt: "2026-05-09 14:12 UTC",
    resolvedAt: undefined,
    description:
      "Increased connection churn led to timeouts on write-heavy endpoints. Mitigation deployed and query plans monitored.",
    services: ["Primary Database"],
  },
  {
    id: "inc-2026-05-12",
    title: "Queue lag and delayed jobs",
    status: "degraded",
    startedAt: "2026-05-12 09:45 UTC",
    resolvedAt: "2026-05-12 12:10 UTC",
    description:
      "Worker autoscaling delayed by one cycle. Jobs recovered after scaling completed.",
    services: ["Background Workers"],
  },
]

const rows: TimelineRowData[] = [
  { id: "studio-a", label: "Studio A" },
  { id: "studio-b", label: "Studio B" },
]
 
const initialSlots: TimelineSlotData[] = [
  {
    id: "design-review",
    rowId: "studio-a",
    startTime: "09:00",
    duration: 90,
    title: "Design review",
  },
]
 

export default function Blank2() {
    const [slots, setSlots] = useState(initialSlots)
  const [data, setData] = useState<TimeSpan[]>([
    {
      id: "1",
      week_day: 1,
      start_time: "09:00",
      end_time: "12:00",
      active: true,
    },
    {
      id: "2",
      week_day: 3,
      start_time: "14:00",
      end_time: "16:00",
      active: true,
    },
    {
      id: "3",
      week_day: 5,
      start_time: "10:00",
      end_time: "11:30",
      active: true,
    },
  ])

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
      config={{ startHour: 8, endHour: 18, snapIntervalMinutes: 15 }}
      onSlotPositionChange={(slotId, newTime, newRowId) => {
        setSlots((current) =>
          current.map((slot) =>
            slot.id === slotId
              ? { ...slot, startTime: newTime, rowId: newRowId }
              : slot
          )
        )
        return true
      }}
      onSlotResize={(slotId, newTime, newDuration) => {
        setSlots((current) =>
          current.map((slot) =>
            slot.id === slotId
              ? { ...slot, startTime: newTime, duration: newDuration }
              : slot
          )
        )
        return true
      }}
      onSlotClick={(slotId) => {
        console.log("Open details", slotId)
      }}
    >
      <Timeline slots={slots} rows={rows}>
        <TimelineGrid>
          <TimelineHeader columnLabel="Room" />
          {rows.map((row) => (
            <TimelineRow key={row.id} row={row} slots={slots}>
              {(slot) => (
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
  )
}

