import Home from "../pages/Home"
import About from "../pages/About"
import Settings from "../pages/Settings"
import Profile from "../pages/Profile"
import Todos from "../pages/Todos"
import Blank from "../pages/Blank"
import Blank2 from "../pages/Blank2"
import Blank3 from "../pages/Blank3"
import Blank4 from "../pages/Blank4"
import Blank5 from "../pages/Blank5"
import Blank6 from "../pages/Blank6"
import Blank7 from "../pages/Blank7"
import Blank8 from "../pages/Blank8"
import Blank9 from "../pages/Blank9"
import Blank10 from "../pages/Blank10"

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
  { path: "/blank", component: Blank },
  { path: "/blank2", component: Blank2 },
  { path: "/blank3", component: Blank3 },
  { path: "/blank4", component: Blank4 },
  { path: "/blank5", component: Blank5 },
  { path: "/blank6", component: Blank6 },
  { path: "/blank7", component: Blank7 },
  { path: "/blank8", component: Blank8 },
  { path: "/blank9", component: Blank9 },
  { path: "/blank10", component: Blank10 },
]
