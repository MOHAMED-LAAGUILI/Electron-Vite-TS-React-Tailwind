import Home from "../pages/Home"
import About from "../pages/About"
import Settings from "../pages/Settings"
import Profile from "../pages/Profile"
import Todos from "../pages/Todos"
import SystemInfo from "../pages/SystemInfo"
import Blank from "../pages/Blank"
import Blank2 from "../pages/Blank2"
import Blank3 from "../pages/Blank3"
import Blank4 from "../pages/Blank4"


export interface RouteConfig {
  path: string
  component: React.ComponentType
}

export const protectedRoutes: RouteConfig[] = [
  { path: "/", component: Home },
  { path: "/about", component: About },
  { path: "/settings", component: Settings },
  { path: "/profile", component: Profile },
  { path: "/todos", component: Todos },
  { path: "/system-info", component: SystemInfo },
  { path: "/blank", component: Blank },
  { path: "/blank2", component: Blank2 },
  { path: "/blank3", component: Blank3 },
  { path: "/blank4", component: Blank4 },

]
