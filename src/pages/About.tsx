import { Minus, Plus } from "lucide-react";
import * as React from "react";
import { Bar, BarChart, ResponsiveContainer } from "recharts";
import DomeGallery from "@/components/DomeGallery";
import GooeyNav from "@/components/GooeyNav";
import Layout from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
   Drawer,
   DrawerClose,
   DrawerContent,
   DrawerDescription,
   DrawerFooter,
   DrawerHeader,
   DrawerTitle,
   DrawerTrigger,
} from "@/components/ui/drawer";
import { ImagesBadge } from "@/components/ui/images-badge";

const data = [
   {
      goal: 400,
   },
   {
      goal: 300,
   },
   {
      goal: 200,
   },
   {
      goal: 300,
   },
   {
      goal: 200,
   },
   {
      goal: 278,
   },
   {
      goal: 189,
   },
   {
      goal: 239,
   },
   {
      goal: 300,
   },
   {
      goal: 200,
   },
   {
      goal: 278,
   },
   {
      goal: 189,
   },
   {
      goal: 349,
   },
];

export default function About() {
   const [goal, setGoal] = React.useState(350);

   function onClick(adjustment: number) {
      setGoal(Math.max(200, Math.min(400, goal + adjustment)));
   }

   return (
      <Layout>
         <Drawer>
            <DrawerTrigger asChild>
               <Button variant="outline">Open Drawer</Button>
            </DrawerTrigger>
            <DrawerContent>
               <div className="mx-auto w-full max-w-sm">
                  <DrawerHeader>
                     <DrawerTitle>Move Goal</DrawerTitle>
                     <DrawerDescription>Set your daily activity goal.</DrawerDescription>
                  </DrawerHeader>
                  <div className="p-4 pb-0">
                     <div className="flex items-center justify-center space-x-2">
                        <Button
                           variant="outline"
                           size="icon"
                           className="h-8 w-8 shrink-0 rounded-full"
                           onClick={() => onClick(-10)}
                           disabled={goal <= 200}
                        >
                           <Minus />
                           <span className="sr-only">Decrease</span>
                        </Button>
                        <div className="flex-1 text-center">
                           <div className="text-7xl font-bold tracking-tighter">{goal}</div>
                           <div className="text-[0.70rem] text-muted-foreground uppercase">Calories/day</div>
                        </div>
                        <Button
                           variant="outline"
                           size="icon"
                           className="h-8 w-8 shrink-0 rounded-full"
                           onClick={() => onClick(10)}
                           disabled={goal >= 400}
                        >
                           <Plus />
                           <span className="sr-only">Increase</span>
                        </Button>
                     </div>
                     <div className="mt-3 h-[120px]">
                        <ResponsiveContainer
                           width="100%"
                           height="100%"
                        >
                           <BarChart data={data}>
                              <Bar
                                 dataKey="goal"
                                 style={
                                    {
                                       fill: "var(--chart-1)",
                                    } as React.CSSProperties
                                 }
                              />
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                  </div>
                  <DrawerFooter>
                     <Button>Submit</Button>
                     <DrawerClose asChild>
                        <Button variant="outline">Cancel</Button>
                     </DrawerClose>
                  </DrawerFooter>
               </div>
            </DrawerContent>
         </Drawer>

         <div className="flex h-[10rem] w-full items-center justify-center">
            <ImagesBadge
               text="Introducing Agenforce Marketing Template"
               images={[
                  "https://assets.aceternity.com/pro/agenforce-1.webp",
                  "https://assets.aceternity.com/pro/agenforce-2.webp",
                  "https://assets.aceternity.com/pro/agenforce-3.webp",
               ]}
            />
         </div>

         <div className="flex w-full items-center justify-center">
            <ImagesBadge
               text="Introducing Aceternity UI Pro"
               images={[
                  "https://assets.aceternity.com/pro/agenforce-2.webp",
                  "https://assets.aceternity.com/pro/minimal-3-min.webp",
                  "https://assets.aceternity.com/pro/bento-4.png",
               ]}
               folderSize={{ height: 36, width: 48 }}
               teaserImageSize={{ height: 28, width: 40 }}
               hoverImageSize={{ height: 108, width: 140 }}
               hoverTranslateY={-110}
               hoverSpread={50}
            />
         </div>

         <div className="w-full h-[80vh] mt-10">
            <DomeGallery
               fit={0.2}
               minRadius={600}
               maxVerticalRotationDeg={0}
               segments={40}
               dragDampening={2}
               grayscale
            />
         </div>

         <div className="relative h-[600px]">
            <GooeyNav
               items={[
                  { href: "#", label: "Home" },
                  { href: "#", label: "About" },
                  { href: "#", label: "Contact" },
               ]}
               particleCount={15}
               particleDistances={[90, 10]}
               particleR={100}
               initialActiveIndex={0}
               animationTime={600}
               timeVariance={300}
               colors={[1, 2, 3, 1, 2, 3, 1, 4]}
            />
         </div>
      </Layout>
   );
}
