"use client"

import { useState, useEffect } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useFetchAdminNotifications } from "@/hooks/admin-hooks"
import { Badge } from "@/components/ui/badge"

export function NotificationBell() {
  const { data: notifications, execute } = useFetchAdminNotifications()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    execute({ method: "GET" })
  }, [execute])

  useEffect(() => {
    if (notifications) {
      setUnreadCount(notifications.filter((n) => !n.isRead).length)
    }
  }, [notifications])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="p-2">
          <h3 className="font-semibold text-sm mb-2">Notifications</h3>
          {notifications && notifications.length > 0 ? (
            notifications.slice(0, 5).map((notification) => (
              <DropdownMenuItem key={notification.id} className="flex flex-col items-start p-3">
                <div className="flex items-start justify-between w-full">
                  <p className="font-medium text-sm">{notification.title}</p>
                  {!notification.isRead && <div className="h-2 w-2 rounded-full bg-primary" />}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{notification.message}</p>
              </DropdownMenuItem>
            ))
          ) : (
            <p className="text-sm text-muted-foreground p-3">No notifications</p>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
