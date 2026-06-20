import { AuthPage } from "@/components/auth-page";
import { LogoMarquee } from "@/components/flx/blocks/logos/logo-marquee/logo-marquee";
import Layout from "@/components/layout/Layout";

export default function Blank5() {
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
      </Layout>
   );
}
