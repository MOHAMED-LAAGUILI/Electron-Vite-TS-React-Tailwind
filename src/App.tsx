import { Routes, Route } from "react-router-dom"
import Login from "./pages/Login"
import NotFound from "./pages/NotFound"
import RootLayout from "./components/layout/RootLayout"
import { ProtectedRoute, protectedRoutes } from "./routes"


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
