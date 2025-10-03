"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/lib/auth-context"
import { ChefHat, Clock } from "lucide-react"

export default function KitchenDashboardPage() {
  const { user } = useAuth()

  const shiftTimes = {
    morning: "6AM - 2PM",
    afternoon: "2PM - 10PM",
    night: "10PM - 6AM",
  }

  return (
    <ProtectedRoute allowedRoles={["kitchen"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Kitchen Dashboard</h1>
                  <p className="text-muted-foreground">Manage inventory and stock levels</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{user?.name}</p>
                  <Badge variant="outline" className="mt-1">
                    {user?.role}
                  </Badge>
                </div>
              </div>
              {user?.shift && (
                <Card className="bg-card border-border mt-4">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <Clock className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-sm font-medium text-foreground">Your Shift</p>
                        <p className="text-lg font-bold text-primary capitalize">
                          {user.shift} ({shiftTimes[user.shift]})
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <ChefHat className="h-5 w-5" />
                  Kitchen Operations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Use the inventory page to update stock levels</p>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
