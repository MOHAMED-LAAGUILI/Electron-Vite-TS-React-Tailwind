import CardFlip from "@/components/kokonutui/card-flip"
import Layout from "../components/layout/Layout"
import AppleActivityCard from "@/components/kokonutui/apple-activity-card"
import CurrencyTransfer from "@/components/kokonutui/currency-transfer"
import CarouselCards from "@/components/kokonutui/carousel-cards"
import ActionSearchBar from "@/components/kokonutui/action-search-bar"
import SmoothDrawer from "@/components/kokonutui/smooth-drawer"
import PowerOffSlide from "@/components/power-slide-off"

export default function Blank4() {

  return (
    <Layout>
      <div className="flex flex-col items-center gap-8 p-6 overflow-auto">
                <CarouselCards/>

        <CardFlip/>
        <AppleActivityCard/>
        <CurrencyTransfer/>
                <ActionSearchBar/>
                        <SmoothDrawer/>

<PowerOffSlide
        duration={1500}
        label="Slide to power off"
      />


   
      </div>
    </Layout>
  )
}
