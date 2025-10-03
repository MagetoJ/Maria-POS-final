"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { StatCard } from "@/components/stat-card"
import { POSSystem } from "@/components/pos-system"
import { useFetchWaiterPerformance, useFetchWaiterOrders } from "@/hooks/waiter-hooks"
import { useFetchItems } from "@/hooks/inventory-hooks"
import { useAuth } from "@/lib/auth-context"
import { DollarSign, ShoppingCart, TrendingUp, Star, Clock, Store } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Sale } from "@/lib/types"

export default function WaiterDashboardPage() {
  const { user } = useAuth()
  const { data: performance, execute: fetchPerformance } = useFetchWaiterPerformance()
  const { data: orders, execute: fetchOrders } = useFetchWaiterOrders()
  const { data: items, execute: fetchItems } = useFetchItems()
  const [sales, setSales] = useState<Sale[]>([])

  useEffect(() => {
    fetchPerformance({ method: "GET" })
    fetchOrders({ method: "GET" })
    fetchItems({ method: "GET" })
  }, [fetchPerformance, fetchOrders, fetchItems])

  const shiftTimes = {
    morning: "6AM - 2PM",
    afternoon: "2PM - 10PM",
    night: "10PM - 6AM",
  }

  const handleSaleComplete = (sale: Sale) => {
    setSales([sale, ...sales])
  }

  return (
    <ProtectedRoute allowedRoles={["waiter"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Waiter Dashboard</h1>
                  <p className="text-muted-foreground">Track your orders and performance</p>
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

            <Tabs defaultValue="dashboard" className="space-y-6">
              <TabsList>
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="pos">
                  <Store className="h-4 w-4 mr-2" />
                  POS System
                </TabsTrigger>
              </TabsList>

              <TabsContent value="dashboard">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    title="Total Orders"
                    value={performance?.totalOrders || 0}
                    icon={ShoppingCart}
                    description={performance?.period}
                  />
                  <StatCard
                    title="Total Revenue"
                    value={performance ? `$${performance.totalRevenue.toLocaleString()}` : "$0"}
                    icon={DollarSign}
                    description="Your sales"
                  />
                  <StatCard
                    title="Avg Order Value"
                    value={performance ? `$${performance.averageOrderValue.toFixed(2)}` : "$0"}
                    icon={TrendingUp}
                    description="Per order"
                  />
                  <StatCard
                    title="Rating"
                    value={performance?.rating.toFixed(1) || "0.0"}
                    icon={Star}
                    description="Customer rating"
                  />
                </div>
              </TabsContent>

              <TabsContent value="pos">
                {items && <POSSystem items={items} onSaleComplete={handleSaleComplete} />}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
