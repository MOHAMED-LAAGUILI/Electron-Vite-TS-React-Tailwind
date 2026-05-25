import { useEffect, useState } from "react"
import Layout from "@/components/layout/Layout"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { AppWindowIcon, CodeIcon } from "lucide-react"
import { VideoText } from "@/components/ui/video-text"
import { AuroraText } from "@/components/ui/aurora-text"

export default function Settings() {
  const [timeLeft, setTimeLeft] = useState({
    days: 15,
    hours: 10,
    min: 24,
    sec: 59
  })

  useEffect(() => {
    console.log('Timer started')
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, min, sec } = prev
        
        sec -= 1
        if (sec < 0) {
          sec = 59
          min -= 1
          if (min < 0) {
            min = 59
            hours -= 1
            if (hours < 0) {
              hours = 23
              days -= 1
              if (days < 0) {
                clearInterval(timer)
                return prev
              }
            }
          }
        }
        
        console.log('Time updated:', { days, hours, min, sec })
        return { days, hours, min, sec }
      })
    }, 1000)

    return () => {
      console.log('Timer cleared')
      clearInterval(timer)
    }
  }, [])
  return (
      <Layout>

    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Settings</h1>
      <p className="text-muted-foreground">This is the settings page of your Electron application.</p>
    

        <Tabs defaultValue="overview" className="w-[400px]">
      <TabsList>
        <TabsTrigger value="overview">           <AppWindowIcon />
Overview</TabsTrigger>
        <TabsTrigger value="analytics"><CodeIcon />Analytics</TabsTrigger>
        <TabsTrigger value="reports"><CodeIcon/>Reports</TabsTrigger>
        <TabsTrigger value="settings"><CodeIcon/>Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>
              View your key metrics and recent project activity. Track progress
              across all your active projects.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            You have 12 active projects and 3 pending tasks.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="analytics">
        <Card>
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
            <CardDescription>
              Track performance and user engagement metrics. Monitor trends and
              identify growth opportunities.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Page views are up 25% compared to last month.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="reports">
        <Card>
          <CardHeader>
            <CardTitle>Reports</CardTitle>
            <CardDescription>
              Generate and download your detailed reports. Export data in
              multiple formats for analysis.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            You have 5 reports ready and available to export.
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="settings">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>
              Manage your account preferences and options. Customize your
              experience to fit your needs.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Configure notifications, security, and themes.
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
    </div>

    <button className="btn btn-primary">One</button>
<button className="btn btn-secondary">Two</button>
<button className="btn btn-accent btn-outline">Three</button>




{/* Open the modal using document.getElementById('ID').showModal() method */}
<button className="btn" onClick={()=>(document.getElementById('my_modal_1') as HTMLDialogElement)?.showModal()}>open modal</button>
<dialog id="my_modal_1" className="modal">
  <div className="modal-box">
    <h3 className="font-bold text-lg">Hello!</h3>
    <p className="py-4">Press ESC key or click the button below to close</p>
    <div className="modal-action">
      <form method="dialog">
        {/* if there is a button in form, it will close the modal */}
        <button className="btn">Close</button>
      </form>
    </div>
  </div>
</dialog>


<div className="badge badge-soft badge-primary">Primary</div>
<div className="badge badge-soft badge-secondary">Secondary</div>
<div className="badge badge-soft badge-accent">Accent</div>
<div className="badge badge-soft badge-info">Info</div>
<div className="badge badge-soft badge-success">Success</div>
<div className="badge badge-soft badge-warning">Warning</div>
<div className="badge badge-soft badge-error">Error</div>


{/* For TSX uncomment the commented types below */}
<div className="grid grid-flow-col gap-5 text-center auto-cols-max">
  <div className="flex flex-col p-2 bg-neutral rounded-box text-neutral-content">
    <span className="font-mono text-5xl">
      {timeLeft.days}
    </span>
    days
  </div>
  <div className="flex flex-col p-2 bg-neutral rounded-box text-neutral-content">
    <span className="font-mono text-5xl">
      {timeLeft.hours}
    </span>
    hours
  </div>
  <div className="flex flex-col p-2 bg-neutral rounded-box text-neutral-content">
    <span className="font-mono text-5xl">
      {timeLeft.min}
    </span>
    min
  </div>
  <div className="flex flex-col p-2 bg-neutral rounded-box text-neutral-content">
    <span className="font-mono text-5xl">
      {timeLeft.sec}
    </span>
    sec
  </div>
</div>


    <div className="relative h-[200px] w-full overflow-hidden">
      <VideoText src="https://cdn.magicui.design/ocean-small.webm">
        OCEAN
      </VideoText>
    </div>

<h1 className="text-4xl font-bold tracking-tighter md:text-5xl lg:text-7xl">
      Ship <AuroraText>beautiful</AuroraText>
    </h1>

     </Layout>

  )
}
