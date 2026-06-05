import 'ldrs/react/Ring2.css'
import './index.css'

import React, { Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { NetworkProvider } from './lib/network-context.tsx'
import Spinner from './components/layout/Spinner.tsx'


createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
      <HashRouter>
        <NetworkProvider>
          <Suspense fallback={<Spinner />}>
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
