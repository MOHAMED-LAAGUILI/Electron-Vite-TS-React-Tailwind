import { Routes, Route, Navigate } from "react-router-dom"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import RootLayout from "./components/layout/RootLayout"
import { protectedRoutes } from "./routes"
import { useState, useEffect } from "react"
import Spinner from "./components/layout/Spinner"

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
    return <Spinner/>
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
