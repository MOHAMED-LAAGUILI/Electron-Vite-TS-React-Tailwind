import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Spinner from "@/components/layout/Spinner";
import About from "../pages/About";
import Blank from "../pages/Blank";
import Blank2 from "../pages/Blank2";
import Blank3 from "../pages/Blank3";
import Blank4 from "../pages/Blank4";
import Blank5 from "../pages/Blank5";
import Home from "../pages/Home";
import Profile from "../pages/Profile";
import Settings from "../pages/Settings";
import SystemInfo from "../pages/SystemInfo";
import Todos from "../pages/Todos";

export interface RouteConfig {
   path: string;
   component: React.ComponentType;
}

export const protectedRoutes: RouteConfig[] = [
   { component: Home, path: "/" },
   { component: About, path: "/about" },
   { component: Settings, path: "/settings" },
   { component: Profile, path: "/profile" },
   { component: Todos, path: "/todos" },
   { component: SystemInfo, path: "/system-info" },
   { component: Blank, path: "/blank" },
   { component: Blank2, path: "/blank2" },
   { component: Blank3, path: "/blank3" },
   { component: Blank4, path: "/blank4" },
   { component: Blank5, path: "/blank5" },
];

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
   const [isAuthenticated, setIsAuthenticated] = useState(false);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      const checkAuth = async () => {
         try {
            const authenticated = await window.authAPI.isAuthenticated();
            setIsAuthenticated(authenticated);
         } catch (error) {
            console.error("Auth check failed:", error);
            setIsAuthenticated(false);
         } finally {
            setLoading(false);
         }
      };

      checkAuth();
   }, []);

   if (loading) {
      return <Spinner />;
   }

   if (!isAuthenticated) {
      return (
         <Navigate
            to="/login"
            replace
         />
      );
   }

   return <>{children}</>;
};
