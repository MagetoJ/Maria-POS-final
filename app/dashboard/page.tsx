"use client"

import { useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { NotificationBell } from "@/components/notification-bell"
import { StatCard } from "@/components/stat-card"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { DollarSign } from "lucide-react"

export default function DashboardPage() {
  const { user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    // Redirect based on role
    if (user?.role === "admin") {
      router.push("/admin/dashboard")
    } else if (user?.role === "waiter") {
      router.push("/waiter/dashboard")
    } else if (user?.role === "kitchen") {
      router.push("/kitchen/dashboard")
    } else if (user?.role === "receptionist") {
      router.push("/receptionist/dashboard")
    } else if (user?.role === "guest") {
      router.push("/guest/menu")
    }
  }, [user, router])

  return (
    <ProtectedRoute>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
                <p className="text-muted-foreground">Welcome back, {user?.name}</p>
              </div>
              <NotificationBell />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Total Revenue"
                value="Loading..."
                icon={DollarSign}
                description="Redirecting to your dashboard..."
              />
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
