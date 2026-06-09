import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LoginForm } from "@/components/login-form";
import { DotPattern } from "@/components/ui/dot-pattern";
import { cn } from "@/lib/utils";

export default function Login() {
   const navigate = useNavigate();

   const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);
      const email = formData.get("email") as string;

      try {
         await window.authAPI.login({ email, name: email.split("@")[0] });
         toast.success("Login successful!");
         navigate("/");
      } catch (error) {
         console.error("Login failed:", error);
         toast.error("Login failed");
      }
   };

   return (
      <div className="flex min-h-screen items-center justify-center  p-4 dark:from-neutral-950 dark:to-neutral-900 relative">
         <DotPattern className={cn("[mask-image:radial-gradient(400px_circle_at_center,white,transparent)]")} />
         <div className="w-full max-w-md relative z-10">
            <LoginForm onSubmit={handleSubmit} />
         </div>
      </div>
   );
}
