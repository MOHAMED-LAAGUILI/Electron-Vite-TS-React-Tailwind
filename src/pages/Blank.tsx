import { IconSquareRoundedX } from "@tabler/icons-react";

import { useState } from "react";
import { Link } from "react-router-dom";
import { LinkPreview } from "@/components/ui/link-preview";
import { MultiStepLoader } from "@/components/ui/multi-step-loader";
import { StickyBanner } from "@/components/ui/sticky-banner";
import Layout from "../components/layout/Layout";

const loadingStates = [
   {
      text: "Buying a condo",
   },
   {
      text: "Travelling in a flight",
   },
   {
      text: "Meeting Tyler Durden",
   },
   {
      text: "He makes soap",
   },
   {
      text: "We goto a bar",
   },
   {
      text: "Start a fight",
   },
   {
      text: "We like it",
   },
   {
      text: "Welcome to ",
   },
];
export default function Blank() {
   const [loading, setLoading] = useState(false);

   return (
      <Layout>
         <StickyBanner className="bg-gradient-to-b from-blue-500 to-blue-600">
            <p className="mx-0 max-w-[90%] text-white drop-shadow-md">
               Announcing $10M seed funding from project mayhem ventures.{" "}
               <Link
                  to="#"
                  className="transition duration-200 hover:underline"
               >
                  Read announcement
               </Link>
            </p>
         </StickyBanner>

         <div className="w-full h-[20vh] flex items-center justify-center">
            {/* Core Loader Modal */}
            <MultiStepLoader
               loadingStates={loadingStates}
               loading={loading}
               duration={2000}
            />

            {/* The buttons are for demo only, remove it in your actual code ⬇️ */}
            <button
               onClick={() => setLoading(true)}
               className="bg-[#39C3EF] hover:bg-[#39C3EF]/90 text-black mx-auto text-sm md:text-base transition font-medium duration-200 h-10 rounded-lg px-8 flex items-center justify-center"
               style={{
                  boxShadow: "0px -1px 0px 0px #ffffff40 inset, 0px 1px 0px 0px #ffffff40 inset",
               }}
            >
               Click to load
            </button>

            {loading && (
               <button
                  className="fixed top-4 right-4 text-black dark:text-white z-[120]"
                  onClick={() => setLoading(false)}
               >
                  <IconSquareRoundedX className="h-10 w-10" />
               </button>
            )}
         </div>

         <div className="flex justify-center items-center h-[10rem] flex-col px-4">
            <p className="text-neutral-500 dark:text-neutral-400 text-xl md:text-3xl max-w-3xl mx-auto mb-10">
               <LinkPreview
                  url="https://tailwindcss.com"
                  className="font-bold"
               >
                  Tailwind CSS
               </LinkPreview>{" "}
               and{" "}
               <LinkPreview
                  url="https://framer.com/motion"
                  className="font-bold"
               >
                  Framer Motion
               </LinkPreview>{" "}
               are a great way to build modern websites.
            </p>
            <p className="text-neutral-500 dark:text-neutral-400 text-xl md:text-3xl max-w-3xl mx-auto">
               Visit{" "}
               <LinkPreview
                  url="https://ui.aceternity.com"
                  className="font-bold bg-clip-text text-transparent bg-linear-to-br from-purple-500 to-pink-500"
               >
                  Aceternity UI
               </LinkPreview>{" "}
               for amazing Tailwind and Framer Motion components.
            </p>
         </div>
      </Layout>
   );
}
