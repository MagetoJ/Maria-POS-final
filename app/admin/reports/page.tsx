"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { NotificationBell } from "@/components/notification-bell"
import { useFetchFinancialReports } from "@/hooks/admin-hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TrendingUp, DollarSign, ShoppingCart, BarChart3, Users, Sun, Sunset, Moon, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Staff } from "@/lib/types"

export default function ReportsPage() {
  const { data: financialData, execute: fetchFinancial } = useFetchFinancialReports()
  const [staffList] = useState<Staff[]>([
    {
      id: "staff-1",
      name: "John Doe",
      email: "john@mariahavens.com",
      role: "waiter",
      shift: "morning",
      phone: "+1234567890",
      hireDate: "2024-01-15",
      status: "active",
      createdAt: "2024-01-15",
      updatedAt: "2024-01-15",
    },
    {
      id: "staff-2",
      name: "Jane Smith",
      email: "jane@mariahavens.com",
      role: "kitchen",
      shift: "morning",
      phone: "+1234567891",
      hireDate: "2024-02-01",
      status: "active",
      createdAt: "2024-02-01",
      updatedAt: "2024-02-01",
    },
    {
      id: "staff-3",
      name: "Mike Johnson",
      email: "mike@mariahavens.com",
      role: "waiter",
      shift: "afternoon",
      phone: "+1234567892",
      hireDate: "2024-01-20",
      status: "active",
      createdAt: "2024-01-20",
      updatedAt: "2024-01-20",
    },
    {
      id: "staff-4",
      name: "Sarah Williams",
      email: "sarah@mariahavens.com",
      role: "receptionist",
      shift: "afternoon",
      phone: "+1234567893",
      hireDate: "2024-03-01",
      status: "active",
      createdAt: "2024-03-01",
      updatedAt: "2024-03-01",
    },
    {
      id: "staff-5",
      name: "Tom Brown",
      email: "tom@mariahavens.com",
      role: "kitchen",
      shift: "night",
      phone: "+1234567894",
      hireDate: "2024-02-15",
      status: "active",
      createdAt: "2024-02-15",
      updatedAt: "2024-02-15",
    },
  ])

  useEffect(() => {
    fetchFinancial({ method: "GET" })
  }, [fetchFinancial])

  const getStaffByShift = (shift: "morning" | "afternoon" | "night") => {
    return staffList.filter((s) => s.shift === shift)
  }

  const getStaffByRole = (role: string) => {
    return staffList.filter((s) => s.role === role)
  }

  const getRoleDistributionByShift = (shift: "morning" | "afternoon" | "night") => {
    const shiftStaff = getStaffByShift(shift)
    const roles = ["admin", "waiter", "kitchen", "receptionist"]
    return roles.map((role) => ({
      role,
      count: shiftStaff.filter((s) => s.role === role).length,
    }))
  }

  const getShiftIcon = (shift: string) => {
    switch (shift) {
      case "morning":
        return <Sun className="h-4 w-4 text-amber-500" />
      case "afternoon":
        return <Sunset className="h-4 w-4 text-orange-500" />
      case "night":
        return <Moon className="h-4 w-4 text-blue-500" />
      default:
        return <Clock className="h-4 w-4" />
    }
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
                <h1 className="text-3xl font-bold text-foreground">Reports & Analytics</h1>
                <p className="text-muted-foreground">View financial and staff analytics</p>
              </div>
              <NotificationBell />
            </div>

            <Tabs defaultValue="financial" className="space-y-6">
              <TabsList>
                <TabsTrigger value="financial" className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Financial Reports
                </TabsTrigger>
                <TabsTrigger value="staff" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Staff Analytics
                </TabsTrigger>
              </TabsList>

              <TabsContent value="financial" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-3">
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4" />
                        Total Revenue
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">
                        {financialData ? `$${financialData.totalRevenue.toLocaleString()}` : "Loading..."}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{financialData?.period}</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <ShoppingCart className="h-4 w-4" />
                        Total Orders
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">
                        {financialData?.totalOrders || "Loading..."}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">All time</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <TrendingUp className="h-4 w-4" />
                        Avg Order Value
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">
                        {financialData ? `$${financialData.averageOrderValue.toFixed(2)}` : "Loading..."}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">Per transaction</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      Revenue by Category
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {financialData?.revenueByCategory ? (
                      <div className="space-y-4">
                        {Object.entries(financialData.revenueByCategory).map(([category, revenue]) => (
                          <div key={category} className="flex items-center justify-between">
                            <span className="text-card-foreground font-medium capitalize">{category}</span>
                            <span className="text-card-foreground font-semibold">${revenue.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No data available</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="staff" className="space-y-6">
                <div className="grid gap-6 md:grid-cols-4">
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4" />
                        Total Staff
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">{staffList.length}</p>
                      <p className="text-xs text-muted-foreground mt-1">Active employees</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <Sun className="h-4 w-4 text-amber-500" />
                        Morning Shift
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">{getStaffByShift("morning").length}</p>
                      <p className="text-xs text-muted-foreground mt-1">6AM - 2PM</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <Sunset className="h-4 w-4 text-orange-500" />
                        Afternoon Shift
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">{getStaffByShift("afternoon").length}</p>
                      <p className="text-xs text-muted-foreground mt-1">2PM - 10PM</p>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center gap-2 text-sm">
                        <Moon className="h-4 w-4 text-blue-500" />
                        Night Shift
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-card-foreground">{getStaffByShift("night").length}</p>
                      <p className="text-xs text-muted-foreground mt-1">10PM - 6AM</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground">Staff Distribution by Role</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {["admin", "waiter", "kitchen", "receptionist"].map((role) => {
                          const count = getStaffByRole(role).length
                          const percentage = staffList.length > 0 ? (count / staffList.length) * 100 : 0
                          return (
                            <div key={role} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-medium capitalize text-card-foreground">{role}</span>
                                <span className="text-sm text-muted-foreground">
                                  {count} ({percentage.toFixed(0)}%)
                                </span>
                              </div>
                              <div className="w-full bg-muted rounded-full h-2">
                                <div
                                  className="bg-primary h-2 rounded-full transition-all"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground">Shift Coverage Analysis</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-6">
                        {(["morning", "afternoon", "night"] as const).map((shift) => {
                          const shiftStaff = getStaffByShift(shift)
                          return (
                            <div key={shift} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {getShiftIcon(shift)}
                                  <span className="text-sm font-medium capitalize text-card-foreground">{shift}</span>
                                </div>
                                <Badge variant="outline">{shiftStaff.length} staff</Badge>
                              </div>
                              <div className="pl-6 space-y-1">
                                {["waiter", "kitchen", "receptionist"].map((role) => {
                                  const roleCount = shiftStaff.filter((s) => s.role === role).length
                                  return (
                                    <div key={role} className="flex items-center justify-between text-xs">
                                      <span className="text-muted-foreground capitalize">{role}</span>
                                      <span className="text-card-foreground font-medium">{roleCount}</span>
                                    </div>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground">Detailed Shift Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6 md:grid-cols-3">
                      {(["morning", "afternoon", "night"] as const).map((shift) => {
                        const shiftStaff = getStaffByShift(shift)
                        const roleDistribution = getRoleDistributionByShift(shift)
                        return (
                          <div key={shift} className="space-y-4">
                            <div className="flex items-center gap-2 pb-2 border-b border-border">
                              {getShiftIcon(shift)}
                              <h3 className="font-semibold capitalize text-card-foreground">{shift} Shift</h3>
                            </div>
                            <div className="space-y-3">
                              {shiftStaff.map((staff) => (
                                <div key={staff.id} className="flex items-center justify-between">
                                  <div>
                                    <p className="text-sm font-medium text-card-foreground">{staff.name}</p>
                                    <p className="text-xs text-muted-foreground capitalize">{staff.role}</p>
                                  </div>
                                  <Badge variant="outline" className="text-xs">
                                    {staff.status}
                                  </Badge>
                                </div>
                              ))}
                              {shiftStaff.length === 0 && (
                                <p className="text-sm text-muted-foreground">No staff assigned</p>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
