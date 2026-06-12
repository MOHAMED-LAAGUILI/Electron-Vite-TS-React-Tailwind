import { AppWindowIcon, CodeIcon } from "lucide-react";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-expect-error
import Notifier from "react-desktop-notification";
import Layout from "@/components/layout/Layout";
import { AuroraText } from "@/components/ui/aurora-text";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VideoText } from "@/components/ui/video-text";
import { TiltCard } from "@/components/unlumen-ui/tilt-card";

// eslint-disable-next-line react-refresh/only-export-components
export const gotNewNotification = () => {
   Notifier.focus("Title", `Here is context`, "www.google.com", "/icons/icon.png");
};

export default function Settings() {
   return (
      <Layout>
         <div className="p-8">
            <h1 className="text-3xl font-bold mb-4">Settings</h1>
            <p className="text-muted-foreground">This is the settings page of your Electron application.</p>

            <Button
               onClick={gotNewNotification}
               className="mt-4"
            >
               Show Notification
            </Button>

            <Tabs
               defaultValue="overview"
               className="w-100"
            >
               <TabsList>
                  <TabsTrigger value="overview">
                     {" "}
                     <AppWindowIcon />
                     Overview
                  </TabsTrigger>
                  <TabsTrigger value="analytics">
                     <CodeIcon />
                     Analytics
                  </TabsTrigger>
                  <TabsTrigger value="reports">
                     <CodeIcon />
                     Reports
                  </TabsTrigger>
                  <TabsTrigger value="settings">
                     <CodeIcon />
                     Settings
                  </TabsTrigger>
               </TabsList>
               <TabsContent value="overview">
                  <Card>
                     <CardHeader>
                        <CardTitle>Overview</CardTitle>
                        <CardDescription>
                           View your key metrics and recent project activity. Track progress across all your active projects.
                        </CardDescription>
                     </CardHeader>
                     <CardContent className="text-sm text-muted-foreground">You have 12 active projects and 3 pending tasks.</CardContent>
                  </Card>
               </TabsContent>
               <TabsContent value="analytics">
                  <Card>
                     <CardHeader>
                        <CardTitle>Analytics</CardTitle>
                        <CardDescription>
                           Track performance and user engagement metrics. Monitor trends and identify growth opportunities.
                        </CardDescription>
                     </CardHeader>
                     <CardContent className="text-sm text-muted-foreground">Page views are up 25% compared to last month.</CardContent>
                  </Card>
               </TabsContent>
               <TabsContent value="reports">
                  <Card>
                     <CardHeader>
                        <CardTitle>Reports</CardTitle>
                        <CardDescription>
                           Generate and download your detailed reports. Export data in multiple formats for analysis.
                        </CardDescription>
                     </CardHeader>
                     <CardContent className="text-sm text-muted-foreground">You have 5 reports ready and available to export.</CardContent>
                  </Card>
               </TabsContent>
               <TabsContent value="settings">
                  <Card>
                     <CardHeader>
                        <CardTitle>Settings</CardTitle>
                        <CardDescription>
                           Manage your account preferences and options. Customize your experience to fit your needs.
                        </CardDescription>
                     </CardHeader>
                     <CardContent className="text-sm text-muted-foreground">Configure notifications, security, and themes.</CardContent>
                  </Card>
               </TabsContent>
            </Tabs>
         </div>

         <div className="relative h-[200px] w-full ">
            <VideoText src="https://cdn.magicui.design/ocean-small.webm">OCEAN</VideoText>
         </div>

         <h1 className="text-4xl font-bold tracking-tighter md:text-5xl lg:text-7xl">
            Ship <AuroraText>beautiful</AuroraText>
         </h1>

         <div className="grid grid-cols-1 md:grid-cols-1 gap-6 max-w-4xl mx-auto px-4">
            <TiltCard
               title="Starter Kit"
               description="Everything you need to ship fast."
               price="Free"
               badgeLabel="Popular"
               imageSrc="https://picsum.photos/seed/picsum/200/300"
               href="/templates/starter"
            />

            <TiltCard
               title="Starter Kit"
               description="Everything you need to ship fast."
               price="Free"
               badgeLabel="Popular"
               imageSrc="https://picsum.photos/seed/picsum/200/300"
               href="/templates/starter"
            />
         </div>
      </Layout>
   );
}
