import ActionSearchBar from "@/components/kokonutui/action-search-bar";
import AppleActivityCard from "@/components/kokonutui/apple-activity-card";
import CardFlip from "@/components/kokonutui/card-flip";
import CarouselCards from "@/components/kokonutui/carousel-cards";
import CurrencyTransfer from "@/components/kokonutui/currency-transfer";
import SmoothDrawer from "@/components/kokonutui/smooth-drawer";
import PowerOffSlide from "@/components/power-slide-off";
import AnimatedTooltip from "@/components/smoothui/animated-tooltip";
import FigmaComment from "@/components/smoothui/figma-comment";
import SmoothButton from "@/components/smoothui/smooth-button";
import Layout from "../components/layout/Layout";

export default function Blank4() {
   return (
      <Layout>
         <div className="flex flex-col items-center gap-8 p-6 overflow-auto">
            <CarouselCards />

            <CardFlip />
            <AppleActivityCard />
            <CurrencyTransfer />
            <ActionSearchBar />
            <SmoothDrawer />

            <PowerOffSlide
               duration={1500}
               label="Slide to power off"
            />

            <div className="flex flex-col items-center gap-12 py-8">
               <div className="flex flex-wrap items-center justify-center gap-8">
                  <AnimatedTooltip
                     content={
                        <span className="flex items-center gap-2">
                           <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
                           Rich content supported
                        </span>
                     }
                     placement="top"
                  >
                     <SmoothButton size="sm">Top</SmoothButton>
                  </AnimatedTooltip>
                  <AnimatedTooltip
                     content="Tooltip on bottom"
                     placement="bottom"
                  >
                     <SmoothButton size="sm">Bottom</SmoothButton>
                  </AnimatedTooltip>
                  <AnimatedTooltip
                     content="Tooltip on left"
                     placement="left"
                  >
                     <SmoothButton size="sm">Left</SmoothButton>
                  </AnimatedTooltip>
                  <AnimatedTooltip
                     content="Tooltip on right"
                     placement="right"
                  >
                     <SmoothButton size="sm">Right</SmoothButton>
                  </AnimatedTooltip>
               </div>
            </div>

            <div className="flex min-h-[200px] flex-col items-center justify-center gap-8 p-8">
               <FigmaComment
                  authorName="Edu Calvo"
                  avatarAlt="Edu's avatar"
                  avatarUrl="https://ik.imagekit.io/16u211libb/avatar-educalvolpz.jpeg?updatedAt=1765524159631"
                  message="What happens if we adjust this to handle a light and dark mode? I'm not sure if we're ready to handle..."
                  timestamp="Just now"
                  width={200}
               />
            </div>
         </div>
      </Layout>
   );
}
