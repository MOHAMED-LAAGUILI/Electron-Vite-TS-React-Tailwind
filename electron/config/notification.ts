import { app, Notification } from "electron"
import { VITE_PUBLIC } from "./env-config"
import path from "node:path"
import { APP_INFO } from '../../global/app-info'

export function showNotification(body?: string) {

  const notification = new Notification({
    title: APP_INFO.appName,
    body: body,
    icon: path.join(VITE_PUBLIC, 'icon.png') 
  })

  notification.show()

  const count = app.getBadgeCount() || 0
    app.setBadgeCount(count + 1)

    app.on('browser-window-focus', () => {
      app.setBadgeCount(0)
    }
    )

    
}
