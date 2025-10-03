"use client"

import { useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { useFetchWaiterPerformance } from "@/hooks/waiter-hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, DollarSign, ShoppingCart, Star } from "lucide-react"

export default function WaiterPerformancePage() {
  const { data: performance, execute: fetchPerformance } = useFetchWaiterPerformance()

  useEffect(() => {
    fetchPerformance({ method: "GET" })
  }, [fetchPerformance])

  return (
    <ProtectedRoute allowedRoles={["waiter"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground">My Performance</h1>
              <p className="text-muted-foreground">View your sales metrics and ratings</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground flex items-center gap-2">
                    <ShoppingCart className="h-5 w-5" />
                    Total Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-card-foreground">{performance?.totalOrders || 0}</p>
                  <p className="text-sm text-muted-foreground mt-2">{performance?.period}</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Total Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-card-foreground">
                    {performance ? `$${performance.totalRevenue.toLocaleString()}` : "$0"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">Your total sales</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Average Order Value
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-card-foreground">
                    {performance ? `$${performance.averageOrderValue.toFixed(2)}` : "$0.00"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">Per transaction</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-card-foreground flex items-center gap-2">
                    <Star className="h-5 w-5" />
                    Customer Rating
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-card-foreground">{performance?.rating.toFixed(1) || "0.0"}</p>
                  <p className="text-sm text-muted-foreground mt-2">Out of 5.0</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
