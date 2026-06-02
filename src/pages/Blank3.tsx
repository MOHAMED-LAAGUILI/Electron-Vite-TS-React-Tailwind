import { Backlight } from "@/components/ui/backlight"
import Layout from "../components/layout/Layout"

export default function Blank3() {




  return (
    <Layout>
      <Backlight blur={40} className="w-full mt-10">
      <iframe
        className="mx-auto aspect-video w-full max-w-lg"
        src="https://www.youtube.com/embed/9CJLtzzUphU"
        title="Gradient Loop Background"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </Backlight>

  
    </Layout>
  )
}
