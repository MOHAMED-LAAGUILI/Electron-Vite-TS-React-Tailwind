import { Button } from "@/components/ui/button";
import { LayoutTextFlip } from "@/components/ui/layout-text-flip";
import { toast } from "sonner";
import { motion } from "motion/react";
import { Button as AceternityButton } from "@/components/ui/stateful-button";
import { GooeyInput } from "@/components/ui/gooey-input";
import { useEffect, useState } from "react";
import { AnimatedCircularProgressBar } from "@/components/magicui/animated-circular-progress-bar";
import { AnimatedShinyText } from "@/components/magicui/animated-shiny-text";
import { ArchiveIcon, ArrowLeftIcon, ArrowRightIcon, CalendarPlusIcon, ClockIcon, ListFilterIcon, MailCheckIcon, MoreHorizontalIcon, Trash2Icon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NumberTicker } from "@/components/magicui/number-ticker";
import { InteractiveHoverButton } from "@/components/magicui/interactive-hover-button";
import { SimpleDropdown } from "@/components/shared/SimpleDropdown";
import Layout from "@/components/layout/Layout";


export default function Home() {

   const handleClick = () => {
    return new Promise((resolve) => {
      setTimeout(resolve, 4000);
    });
  };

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
    
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-4">Welcome Home</h1>
      <p className="text-muted-foreground">This is the home page of your Electron application.</p>

       


       <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast("Event has been created")}>
        Default
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.success("Event has been created")}
      >
        Success
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.info("Be at the area 10 minutes before the event time")
        }
      >
        Info
      </Button>
      <Button
        variant="link"
        onClick={() =>
          toast.warning("Event start time cannot be earlier than 8am")
        }
      >
        Warning
      </Button>
      <Button
        variant="destructive"
        onClick={() => toast.error("Event has not been created")}
      >
        Error
      </Button>
      <Button
      variant={"default"}
        onClick={() => {
          toast.promise<{ name: string }>(
            () =>
              new Promise((resolve) =>
                setTimeout(() => resolve({ name: "Event" }), 2000)
              ),
            {
              loading: "Loading...",
              success: (data) => `${data.name} has been created`,
              error: "Error",
            }
          )
        }}
      >
        Promise
      </Button>
    </div>


 <div>
      <motion.div className="relative mx-4 my-4 flex flex-col items-center justify-center gap-4 text-center sm:mx-0 sm:mb-0 sm:flex-row">
        <LayoutTextFlip
          text="Welcome to "
          words={["Aceternity UI", "Fight Club", "The Matrix", "The Jungle"]}
        />
      </motion.div>
      <p className="mt-4 text-center text-base text-neutral-600 dark:text-neutral-400">
        Experience the power of modern UI components that bring your ideas to
        life.
      </p>
    </div>




    <div className="flex h-12 w-full items-center justify-center">
      <AceternityButton onClick={handleClick}>Send message</AceternityButton>
    </div>


        <div className="flex h-12 w-full items-center justify-center">
      <GooeyInput placeholder="Search..." />


    </div>

     <div className="flex h-40 w-full items-center justify-center">
     <AnimatedCircularProgressBar
      max={100}
      min={0}
      value={value}
      gaugePrimaryColor="rgb(79 70 229)"
      gaugeSecondaryColor="rgba(0, 0, 0, 0.1)"
    />
        </div>


  <div className="z-10 flex min-h-64 items-center justify-center">
      <div
        className={cn(
          "group rounded-full border border-black/5 bg-neutral-100 text-base text-white transition-all ease-in hover:cursor-pointer hover:bg-neutral-200 dark:border-white/5 dark:bg-neutral-900 dark:hover:bg-neutral-800",
        )}
      >
        <AnimatedShinyText className="inline-flex items-center justify-center px-4 py-1 transition ease-out hover:text-neutral-600 hover:duration-300 hover:dark:text-neutral-400">
          <span>✨ Introducing Magic UI</span>
          <ArrowRightIcon className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
        </AnimatedShinyText>
      </div>
    </div>
  <div className="z-10 flex min-h-64 items-center justify-center">

     <NumberTicker
      value={100}
      className="whitespace-pre-wrap text-8xl font-medium tracking-tighter text-black dark:text-white"
    />
        </div>

  


      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" className="hidden sm:flex" aria-label="Go Back">
          <ArrowLeftIcon className="size-4" />
        </Button>
        <Button variant="outline">Archive</Button>
        <Button variant="outline">Report</Button>
        <Button variant="outline">Snooze</Button>
        <SimpleDropdown
          trigger={
            <Button variant="outline" size="icon" aria-label="More Options">
              <MoreHorizontalIcon className="size-4" />
            </Button>
          }
          align="end"
          items={[
            {
              label: "Mark as Read",
              icon: <MailCheckIcon className="size-4" />,
              onClick: () => console.log("Mark as Read"),
            },
            {
              label: "Archive",
              icon: <ArchiveIcon className="size-4" />,
              onClick: () => console.log("Archive"),
            },
            {
              label: "Snooze",
              icon: <ClockIcon className="size-4" />,
              onClick: () => console.log("Snooze"),
            },
            {
              label: "Add to Calendar",
              icon: <CalendarPlusIcon className="size-4" />,
              onClick: () => console.log("Add to Calendar"),
            },
            {
              label: "Add to List",
              icon: <ListFilterIcon className="size-4" />,
              onClick: () => toast("Add to List"),
            },
            {
              label: "Trash",
              icon: <Trash2Icon className="size-4" />,
              destructive: true,
              onClick: () => console.log("Trash"),
            },
          ]}
        />
      </div>
    <div className="z-10 flex min-h-64 items-center justify-center">

    <InteractiveHoverButton>Hover Me</InteractiveHoverButton>
    </div>



  

    </div>


            </Layout>

  )
}
