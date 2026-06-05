import { Availability, TimeSpan } from "@/components/availability"
import Layout from "../components/layout/Layout"
import { useState } from "react"

export default function Blank2() {
   const [data, setData] = useState<TimeSpan[]>([
    {
      id: "1",
      week_day: 1,
      start_time: "09:00",
      end_time: "12:00",
      active: true
    },
    {
      id: "2",
      week_day: 3,
      start_time: "14:00",
      end_time: "16:00",
      active: true
    },
    {
      id: "3",
      week_day: 5,
      start_time: "10:00",
      end_time: "11:30",
      active: true
    }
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
    </div>

    </Layout>
  )
}
