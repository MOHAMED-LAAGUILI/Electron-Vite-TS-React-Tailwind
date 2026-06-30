import { AuthPage } from "@/components/auth-page";
import { LogoMarquee } from "@/components/flx/blocks/logos/logo-marquee/logo-marquee";
import Layout from "@/components/layout/Layout";
import { useState } from "react";

import { LinkIcon } from "lucide-react"
import { Banner } from "@/components/ui/banner";

export default function Blank5() {
    const [show, setShow] = useState(true)
   const items = [
      {
         title: "Supabase",
         url: "https://cdn.brandfetch.io/idsSceG8fK/w/800/h/156/theme/dark/logo.png?c=1dxbfHSJFAPEGdCLU4o5B",
      },
      {
         title: "Google",
         url: "https://cdn.brandfetch.io/id6O2oGzv-/theme/dark/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B",
      },
      {
         title: "Shopify",
         url: "https://cdn.brandfetch.io/idAgPm7IvG/theme/dark/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B",
      },
      {
         title: "Mongo",
         url: "https://cdn.brandfetch.io/ideyyfT0Lp/theme/dark/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B",
      },
      {
         title: "LottieFiles",
         url: "https://cdn.brandfetch.io/idEExqEvR9/theme/dark/logo.svg?c=1dxbfHSJFAPEGdCLU4o5B",
      },
   ];

   return (
      <Layout>
         <div className="flex min-h-screen items-center justify-center overflow-auto p-6">
            <AuthPage />
         </div>
         <LogoMarquee items={items} />





 


    <Banner
      show={show}
      onHide={() => setShow(false)}
      icon={<LinkIcon className="m-px h-4 w-4 text-green-800" />}
      title={
        <>
          Claim a free <span className="font-semibold">.link</span> domain, free
          for 1 year.
        </>
      }
      action={{
        label: "Claim Domain",
        onClick: () => console.log("Claim domain clicked"),
      }}
      learnMoreUrl="https://dub.co/help/article/free-dot-link-domain"
    />

      </Layout>
   );
}
