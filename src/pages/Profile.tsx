import ProfileSetup from "@/components/kokonutui/avatar-picker";
import Layout from "@/components/layout/Layout";

export default function Profile() {
   return (
      <Layout>
         <div className="relative h-[450px]">
            <ProfileSetup />
         </div>
      </Layout>
   );
}
