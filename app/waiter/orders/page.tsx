"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { useFetchWaiterOrders, usePlaceWaiterOrder } from "@/hooks/waiter-hooks"
import { useFetchItems } from "@/hooks/admin-hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, ShoppingCart, Minus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function WaiterOrdersPage() {
  const { data: orders, execute: fetchOrders } = useFetchWaiterOrders()
  const { data: menuItems, execute: fetchMenu } = useFetchItems()
  const { execute: placeOrder } = usePlaceWaiterOrder()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({})
  const [guestName, setGuestName] = useState("")
  const [tableNumber, setTableNumber] = useState("")
  const [orderType, setOrderType] = useState<"dine-in" | "room-service" | "bar">("dine-in")

  useEffect(() => {
    fetchOrders({ method: "GET" })
    fetchMenu({ method: "GET" })
  }, [fetchOrders, fetchMenu])

  const addItem = (itemId: string) => {
    setSelectedItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }))
  }

  const removeItem = (itemId: string) => {
    setSelectedItems((prev) => {
      const newItems = { ...prev }
      if (newItems[itemId] > 1) {
        newItems[itemId]--
      } else {
        delete newItems[itemId]
      }
      return newItems
    })
  }

  const calculateTotal = () => {
    if (!menuItems) return 0
    return Object.entries(selectedItems).reduce((total, [itemId, quantity]) => {
      const item = menuItems.find((i) => i.id === itemId)
      return total + (item?.price || 0) * quantity
    }, 0)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const items = Object.entries(selectedItems).map(([itemId, quantity]) => ({
      itemId,
      quantity,
    }))

    await placeOrder({
      method: "POST",
      body: {
        guestName,
        tableNumber,
        items,
        orderType,
      },
    })

    setIsDialogOpen(false)
    setSelectedItems({})
    setGuestName("")
    setTableNumber("")
    setOrderType("dine-in")
    fetchOrders({ method: "GET" })
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-warning/10 text-warning border-warning/20"
      case "preparing":
        return "bg-primary/10 text-primary border-primary/20"
      case "ready":
        return "bg-success/10 text-success border-success/20"
      case "delivered":
        return "bg-muted text-muted-foreground border-border"
      case "cancelled":
        return "bg-destructive/10 text-destructive border-destructive/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <ProtectedRoute allowedRoles={["waiter"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Orders</h1>
                <p className="text-muted-foreground">Manage customer orders</p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    New Order
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-card-foreground">Create New Order</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Place a new order for a customer
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="guestName" className="text-card-foreground">
                          Guest Name
                        </Label>
                        <Input
                          id="guestName"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="tableNumber" className="text-card-foreground">
                          Table/Room Number
                        </Label>
                        <Input
                          id="tableNumber"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="orderType" className="text-card-foreground">
                        Order Type
                      </Label>
                      <Select value={orderType} onValueChange={(value: any) => setOrderType(value)}>
                        <SelectTrigger className="bg-input border-border text-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dine-in">Dine In</SelectItem>
                          <SelectItem value="room-service">Room Service</SelectItem>
                          <SelectItem value="bar">Bar</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-card-foreground">Select Items</Label>
                      <div className="border border-border rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                        {menuItems && menuItems.length > 0 ? (
                          menuItems
                            .filter((item) => item.isAvailable)
                            .map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between p-2 hover:bg-accent rounded"
                              >
                                <div className="flex-1">
                                  <p className="font-medium text-card-foreground">{item.name}</p>
                                  <p className="text-sm text-muted-foreground">
                                    ${item.price.toFixed(2)} • {item.category}
                                  </p>
                                </div>
                                {selectedItems[item.id] ? (
                                  <div className="flex items-center gap-2">
                                    <Button
                                      type="button"
                                      size="icon"
                                      variant="outline"
                                      onClick={() => removeItem(item.id)}
                                      className="h-8 w-8"
                                    >
                                      <Minus className="h-4 w-4" />
                                    </Button>
                                    <span className="font-semibold text-card-foreground w-8 text-center">
                                      {selectedItems[item.id]}
                                    </span>
                                    <Button
                                      type="button"
                                      size="icon"
                                      onClick={() => addItem(item.id)}
                                      className="h-8 w-8 bg-primary text-primary-foreground hover:bg-primary/90"
                                    >
                                      <Plus className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => addItem(item.id)}
                                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                                  >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add
                                  </Button>
                                )}
                              </div>
                            ))
                        ) : (
                          <p className="text-muted-foreground text-center py-4">No menu items available</p>
                        )}
                      </div>
                    </div>

                    {Object.keys(selectedItems).length > 0 && (
                      <div className="bg-accent p-4 rounded-lg">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-card-foreground">Total:</span>
                          <span className="text-2xl font-bold text-primary">${calculateTotal().toFixed(2)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {Object.values(selectedItems).reduce((sum, qty) => sum + qty, 0)} items selected
                        </p>
                      </div>
                    )}

                    <Button
                      type="submit"
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      disabled={Object.keys(selectedItems).length === 0}
                    >
                      Place Order
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {orders && orders.length > 0 ? (
                orders.map((order) => (
                  <Card key={order.id} className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <ShoppingCart className="h-5 w-5" />#{order.orderNumber}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                            order.status,
                          )}`}
                        >
                          {order.status}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Items:</span>
                          <span className="font-medium text-card-foreground">{order.items.length}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total:</span>
                          <span className="font-medium text-card-foreground">${order.totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type:</span>
                          <span className="font-medium text-card-foreground capitalize">{order.orderType}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="col-span-full bg-card border-border">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">No orders yet. Create your first order to get started.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
