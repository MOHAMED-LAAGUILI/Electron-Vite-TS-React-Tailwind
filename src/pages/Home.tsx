import { ArrowRightIcon } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "@/components/layout/Layout";
import { AnimatedCircularProgressBar } from "@/components/magicui/animated-circular-progress-bar";
import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text";
import { InteractiveHoverButton } from "@/components/magicui/interactive-hover-button";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { Button } from "@/components/ui/button";
import { GooeyInput } from "@/components/ui/gooey-input";
import { LayoutTextFlip } from "@/components/ui/layout-text-flip";
import { cn } from "@/lib/utils";

export default function Home() {
   const [value, setValue] = useState(0);

   useEffect(() => {
      const handleIncrement = (prev: number) => {
         if (prev === 100) {
            return 0;
         }
         return prev + 10;
      };
      setValue(handleIncrement);
      const interval = setInterval(() => setValue(handleIncrement), 2000);
      return () => clearInterval(interval);
   }, []);

   return (
      <Layout>
         <div className="p-8 space-y-12">
            <div className="space-y-4">
               <motion.div className="relative flex flex-col items-center justify-center gap-4 text-center">
                  <LayoutTextFlip
                     text="Welcome to "
                     words={["Your App", "the Future", "Innovation", "Success"]}
                  />
               </motion.div>
               <p className="text-center text-base text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
                  Experience the power of modern UI components that bring your ideas to life. new
               </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
               <div className="space-y-4 p-6 rounded-xl border border-border/50 bg-card">
                  <h3 className="text-lg font-semibold">Quick Search</h3>
                  <GooeyInput placeholder="Search anything..." />
               </div>

               <div className="space-y-4 p-6 rounded-xl border border-border/50 bg-card flex flex-col items-center justify-center">
                  <h3 className="text-lg font-semibold">Progress</h3>
                  <AnimatedCircularProgressBar
                     max={100}
                     min={0}
                     value={value}
                     gaugePrimaryColor="rgb(79 70 229)"
                     gaugeSecondaryColor="rgba(0, 0, 0, 0.1)"
                  />
               </div>

               <div className="space-y-4 p-6 rounded-xl border border-border/50 bg-card flex flex-col items-center justify-center">
                  <h3 className="text-lg font-semibold">Statistics</h3>
                  <NumberTicker
                     value={100}
                     className="whitespace-pre-wrap text-5xl font-medium tracking-tighter text-black dark:text-white"
                  />
               </div>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
               <div className="space-y-4 p-6 rounded-xl border border-border/50 bg-card flex flex-col items-center justify-center">
                  <h3 className="text-lg font-semibold">Interactive Elements</h3>
                  <InteractiveHoverButton>Hover Me</InteractiveHoverButton>
               </div>

               <div className="space-y-4 p-6 rounded-xl border border-border/50 bg-card flex flex-col items-center justify-center">
                  <h3 className="text-lg font-semibold">New Features</h3>
                  <div
                     className={cn(
                        "group rounded-full border border-black/5 bg-neutral-100 text-base text-white transition-all ease-in hover:cursor-pointer hover:bg-neutral-200 dark:border-white/5 dark:bg-neutral-900 dark:hover:bg-neutral-800"
                     )}
                  >
                     <AnimatedShinyText className="inline-flex items-center justify-center px-4 py-1 transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400">
                        <span>✨ Introducing Magic UI</span>
                        <ArrowRightIcon className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
                     </AnimatedShinyText>
                  </div>
               </div>
            </div>

            <div className="space-y-4 p-6 rounded-xl border border-border/50 bg-card">
               <h3 className="text-lg font-semibold">Quick Actions</h3>
               <div className="flex flex-wrap gap-2">
                  <Button
                     variant="outline"
                     onClick={() => toast("Event has been created")}
                  >
                     Create Event
                  </Button>
                  <Button
                     variant="outline"
                     onClick={() => toast.success("Settings saved")}
                  >
                     Save Settings
                  </Button>
                  <Button
                     variant="outline"
                     onClick={() => toast.info("Sync started")}
                  >
                     Sync Data
                  </Button>
                  <Button
                     variant="destructive"
                     onClick={() => toast.error("Action failed")}
                  >
                     Delete
                  </Button>
               </div>
            </div>
         </div>
      </Layout>
   );
}
