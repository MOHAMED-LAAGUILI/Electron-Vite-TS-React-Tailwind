import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { APP_INFO } from "../global/app-info";
import RootLayout from "./components/layout/RootLayout";
import IdleModal from "./components/ui/idle-modal";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import { ProtectedRoute, protectedRoutes } from "./routes";

function App() {
   const appName = `${APP_INFO.appName} | ${APP_INFO.appVersion}`;
   const author = APP_INFO.github.owner;
   const description = `${APP_INFO.appName}-${APP_INFO.appVersion} | ${APP_INFO.description}`;

   useEffect(() => {
      document.title = appName;

      const setMetaTag = (name: string, content: string) => {
         let meta = document.querySelector(`meta[name="${name}"]`);
         if (!meta) {
            meta = document.createElement("meta");
            meta.setAttribute("name", name);
            document.head.appendChild(meta);
         }
         meta.setAttribute("content", content);
      };

      setMetaTag("description", description);
      setMetaTag("author", author);
      setMetaTag("application-name", appName);
   }, [appName, author, description]);

   return (
      <RootLayout>
         <IdleModal />
         <Routes>
            <Route
               path="/login"
               element={<Login />}
            />
            {protectedRoutes.map(({ path, component: Component }) => (
               <Route
                  key={path}
                  path={path}
                  element={
                     <ProtectedRoute>
                        <Component />
                     </ProtectedRoute>
                  }
               />
            ))}
            <Route
               path="*"
               element={<NotFound />}
            />
         </Routes>
      </RootLayout>
   );
}

export default App;
