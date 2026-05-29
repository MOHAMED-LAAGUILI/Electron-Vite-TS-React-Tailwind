import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { NetworkProvider } from './lib/network-context.tsx'
import { Ring2 } from 'ldrs/react'
import 'ldrs/react/Ring2.css'
import './index.css'

// eslint-disable-next-line react-refresh/only-export-components
const LoadingSpinner = () => (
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
)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
      <HashRouter>
        <NetworkProvider>
          <Suspense fallback={<LoadingSpinner />}>
            <App />
          </Suspense>
        </NetworkProvider>
      </HashRouter>
  </React.StrictMode>,
)

// Use contextBridge
window.ipcRenderer.on('main-process-message', (_event, message) => {
  console.log(message)
})
