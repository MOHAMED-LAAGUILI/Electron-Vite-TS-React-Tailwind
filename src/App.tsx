import { Routes, Route, Navigate } from "react-router-dom"
import Home from "./pages/Home"
import About from "./pages/About"
import Settings from "./pages/Settings"
import Profile from "./pages/Profile"
import Todos from "./pages/Todos"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import Blank from "./pages/Blank"
import Blank2 from "./pages/Blank2"
import Blank3 from "./pages/Blank3"
import Blank4 from "./pages/Blank4"
import Blank5 from "./pages/Blank5"
import Blank6 from "./pages/Blank6"
import Blank7 from "./pages/Blank7"
import Blank8 from "./pages/Blank8"
import Blank9 from "./pages/Blank9"
import Blank10 from "./pages/Blank10"
import RootLayout from "./components/layout/RootLayout"
import { useState, useEffect } from "react"
import { Ring2 } from 'ldrs/react'
import 'ldrs/react/Ring2.css'

const protectedRoutes = [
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

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authenticated = await window.authAPI.isAuthenticated()
        setIsAuthenticated(authenticated)
      } catch (error) {
        console.error('Auth check failed:', error)
        setIsAuthenticated(false)
      } finally {
        setLoading(false)
      }
    }
    checkAuth()
  }, [])



  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background">
        <Ring2
          size="40"
          stroke="4"
          strokeLength="0.25"
          bgOpacity="0.1"
          speed="0.8"
               color="var(--foreground)"
        />
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  return <>{children}</>
}

function App() {
  return (
<RootLayout>

    <Routes>
      <Route path="/login" element={<Login />} />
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
      <Route path="*" element={<NotFound />} />
    </Routes>
    </RootLayout>

  )
}

export default App
