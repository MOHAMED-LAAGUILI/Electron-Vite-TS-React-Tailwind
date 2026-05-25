import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { TooltipProvider } from "./components/ui/tooltip"
import './index.css'
import { NetworkProvider } from './lib/network-context.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <TooltipProvider>
      <HashRouter>
            <NetworkProvider>

        <App />
            </NetworkProvider>
        
      </HashRouter>
    </TooltipProvider>
  </React.StrictMode>,
)

// Use contextBridge
window.ipcRenderer.on('main-process-message', (_event, message) => {
  console.log(message)
})
