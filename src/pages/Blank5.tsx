import Layout from "../components/layout/Layout";

const circles = [40, 30, 20, 10, 0];

export default function Blank5() {
   return (
      <Layout>
         <div className="flex min-h-screen items-center justify-center overflow-auto p-6">
            <div className="relative h-62.5 w-62.5">
               {circles.map((inset, index) => (
                  <div
                     key={inset}
                     className="absolute rounded-full backdrop-blur-[5px] animate-[ripple_2s_ease-in-out_infinite]"
                     style={{
                        animationDelay: `${index * 0.2}s`,
                        background: "linear-gradient(0deg, rgba(50,50,50,0.2) 0%, rgba(100,100,100,0.2) 100%)",
                        borderTop: `1px solid rgba(100,100,100,${1 - index * 0.2})`,
                        boxShadow: "0 10px 10px rgba(0,0,0,0.3)",
                        inset: `${inset}%`,
                        zIndex: 99 - index,
                     }}
                  >
                     {index === 0 && (
                        <div className="absolute inset-0 grid place-content-center p-[20%]">
                           <img
                              src="/icon.png"
                              alt="Logo"
                              className="w-full "
                           />
                        </div>
                     )}
                  </div>
               ))}
            </div>
         </div>

         <style>{`
            @keyframes ripple {
               0% {
                  transform: scale(1);
                  box-shadow: 0 10px 10px rgba(0, 0, 0, 0.3);
               }

               50% {
                  transform: scale(1.3);
                  box-shadow: 0 30px 20px rgba(0, 0, 0, 0.3);
               }

               100% {
                  transform: scale(1);
                  box-shadow: 0 10px 10px rgba(0, 0, 0, 0.3);
               }
            }

            @keyframes logoPulse {
               0% {
                  filter: brightness(1);
                  transform: scale(1);
               }

               50% {
                  filter: brightness(2.5);
                  transform: scale(1.08);
               }

               100% {
                  filter: brightness(1);
                  transform: scale(1);
               }
            }
         `}</style>
      </Layout>
   );
}
