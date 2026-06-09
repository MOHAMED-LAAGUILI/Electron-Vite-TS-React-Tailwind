import { useNavigate } from "react-router-dom";
import { InteractiveHoverButton } from "@/components/magicui/interactive-hover-button";
import { DotPattern } from "@/components/ui/dot-pattern";
import { cn } from "@/lib/utils";

export default function NotFound() {
   const navigate = useNavigate();

   return (
      <>
         <div className="flex h-screen w-full flex-col items-center justify-center bg-background p-4 relative">
            <DotPattern className={cn("[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]")} />
            <div className="text-center relative z-10">
               <h1 className="text-9xl font-bold text-muted-foreground">404</h1>
               <h2 className="mt-4 text-2xl font-semibold">Page Not Found</h2>
               <p className="mt-2 text-muted-foreground">The page you're looking for doesn't exist or has been moved.</p>

               <InteractiveHoverButton
                  onClick={() => navigate("/")}
                  className="mt-8"
               >
                  Go Home
               </InteractiveHoverButton>
            </div>
         </div>
      </>
   );
}
