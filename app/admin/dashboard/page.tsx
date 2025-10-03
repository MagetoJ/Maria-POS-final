"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { NotificationBell } from "@/components/notification-bell"
import { StatCard } from "@/components/stat-card"
import { POSSystem } from "@/components/pos-system"
import {
  useFetchFinancialReports,
  useFetchTopSellingProducts,
  useFetchCheckedInOutStatus,
  useTrackInventory,
} from "@/hooks/admin-hooks"
import { useFetchItems } from "@/hooks/inventory-hooks"
import { useAuth } from "@/lib/auth-context"
import { DollarSign, ShoppingCart, Users, TrendingUp, Package, AlertTriangle, Store } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Sale } from "@/lib/types"

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const { data: financialData, execute: fetchFinancial } = useFetchFinancialReports()
  const { data: topProducts, execute: fetchTopProducts } = useFetchTopSellingProducts()
  const { data: guestStatus, execute: fetchGuestStatus } = useFetchCheckedInOutStatus()
  const { data: inventory, execute: fetchInventory } = useTrackInventory()
  const { data: items, execute: fetchItems } = useFetchItems()
  const [sales, setSales] = useState<Sale[]>([])

  useEffect(() => {
    fetchFinancial({ method: "GET" })
    fetchTopProducts({ method: "GET" })
    fetchGuestStatus({ method: "GET" })
    fetchInventory({ method: "GET" })
    fetchItems({ method: "GET" })
  }, [fetchFinancial, fetchTopProducts, fetchGuestStatus, fetchInventory, fetchItems])

  const lowStockItems = inventory?.filter((item) => item.currentStock <= item.minimumStock) || []

  const handleSaleComplete = (sale: Sale) => {
    setSales([sale, ...sales])
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage your hotel operations</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{user?.name}</p>
                  <Badge variant="outline" className="mt-1">
                    {user?.role}
                  </Badge>
                </div>
                <NotificationBell />
              </div>
            </div>

            <Tabs defaultValue="dashboard" className="space-y-6">
              <TabsList>
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="pos">
                  <Store className="h-4 w-4 mr-2" />
                  POS System
                </TabsTrigger>
              </TabsList>

              <TabsContent value="dashboard" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    title="Total Revenue"
                    value={financialData ? `$${financialData.totalRevenue.toLocaleString()}` : "Loading..."}
                    icon={DollarSign}
                    description={financialData?.period}
                  />
                  <StatCard
                    title="Total Orders"
                    value={financialData?.totalOrders || "Loading..."}
                    icon={ShoppingCart}
                    description="All time orders"
                  />
                  <StatCard
                    title="Checked In Guests"
                    value={guestStatus?.filter((g) => g.status === "checked-in").length || 0}
                    icon={Users}
                    description="Currently staying"
                  />
                  <StatCard
                    title="Avg Order Value"
                    value={financialData ? `$${financialData.averageOrderValue.toFixed(2)}` : "Loading..."}
                    icon={TrendingUp}
                    description="Per transaction"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Top Selling Products
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {topProducts && topProducts.length > 0 ? (
                        <div className="space-y-4">
                          {topProducts.slice(0, 5).map((product, index) => (
                            <div key={product.itemId} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                                  <span className="text-sm font-semibold text-primary">{index + 1}</span>
                                </div>
                                <div>
                                  <p className="font-medium text-card-foreground">{product.itemName}</p>
                                  <p className="text-xs text-muted-foreground">{product.category}</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-card-foreground">{product.totalSold} sold</p>
                                <p className="text-xs text-muted-foreground">${product.revenue.toLocaleString()}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No data available</p>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-warning" />
                        Low Stock Alerts
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {lowStockItems.length > 0 ? (
                        <div className="space-y-4">
                          {lowStockItems.slice(0, 5).map((item) => (
                            <div key={item.id} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <Package className="h-5 w-5 text-warning" />
                                <div>
                                  <p className="font-medium text-card-foreground">{item.itemName}</p>
                                  <p className="text-xs text-muted-foreground">
                                    Min: {item.minimumStock} {item.unit}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-warning">
                                  {item.currentStock} {item.unit}
                                </p>
                                <p className="text-xs text-muted-foreground">Restock needed</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">All items are well stocked</p>
                      )}
                    </CardContent>
                  </Card>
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
