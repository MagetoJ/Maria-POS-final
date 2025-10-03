"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { useSellDrinks } from "@/hooks/receptionist-hooks"
import { useFetchItems } from "@/hooks/admin-hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt, Plus, Minus } from "lucide-react"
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

export default function ReceptionistSalesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { execute: sellDrinks } = useSellDrinks()
  const { data: menuItems, execute: fetchMenu } = useFetchItems()
  const [selectedItems, setSelectedItems] = useState<Record<string, number>>({})
  const [guestName, setGuestName] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card" | "room-charge">("cash")
  const [sales, setSales] = useState<any[]>([])

  useEffect(() => {
    fetchMenu({ method: "GET" })
  }, [fetchMenu])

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
    const items = Object.entries(selectedItems).map(([itemId, quantity]) => {
      const item = menuItems?.find((i) => i.id === itemId)
      return {
        itemId,
        itemName: item?.name || "",
        quantity,
        price: item?.price || 0,
      }
    })

    const newSale = {
      id: Date.now().toString(),
      guestName,
      items,
      total: calculateTotal(),
      paymentMethod,
      timestamp: new Date().toISOString(),
    }

    await sellDrinks({
      method: "POST",
      body: {
        guestName,
        items,
        paymentMethod,
      },
    })

    setSales((prev) => [newSale, ...prev])
    setIsDialogOpen(false)
    setSelectedItems({})
    setGuestName("")
    setPaymentMethod("cash")
  }

  const drinkItems =
    menuItems?.filter(
      (item) =>
        item.category.toLowerCase().includes("drink") ||
        item.category.toLowerCase().includes("beverage") ||
        item.category.toLowerCase().includes("bar"),
    ) || []

  return (
    <ProtectedRoute allowedRoles={["receptionist"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Sales</h1>
                <p className="text-muted-foreground">Process drink sales and transactions</p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    New Sale
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border max-w-2xl max-h-[80vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="text-card-foreground">Process Sale</DialogTitle>
                    <DialogDescription className="text-muted-foreground">Record a new drink sale</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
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
                      <Label htmlFor="paymentMethod" className="text-card-foreground">
                        Payment Method
                      </Label>
                      <Select value={paymentMethod} onValueChange={(value: any) => setPaymentMethod(value)}>
                        <SelectTrigger className="bg-input border-border text-foreground">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cash">Cash</SelectItem>
                          <SelectItem value="card">Card</SelectItem>
                          <SelectItem value="room-charge">Room Charge</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-card-foreground">Select Items</Label>
                      <div className="border border-border rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                        {drinkItems.length > 0 ? (
                          drinkItems
                            .filter((item) => item.isAvailable)
                            .map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center justify-between p-2 hover:bg-accent rounded"
                              >
                                <div className="flex-1">
                                  <p className="font-medium text-card-foreground">{item.name}</p>
                                  <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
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
                          <p className="text-muted-foreground text-center py-4">No drink items available</p>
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
                      Complete Sale
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Recent Sales
                </CardTitle>
              </CardHeader>
              <CardContent>
                {sales.length > 0 ? (
                  <div className="space-y-4">
                    {sales.map((sale) => (
                      <div key={sale.id} className="border border-border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="font-semibold text-card-foreground">{sale.guestName}</p>
                            <p className="text-xs text-muted-foreground">{new Date(sale.timestamp).toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">${sale.total.toFixed(2)}</p>
                            <p className="text-xs text-muted-foreground capitalize">{sale.paymentMethod}</p>
                          </div>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {sale.items.map((item: any, idx: number) => (
                            <span key={idx}>
                              {item.itemName} x{item.quantity}
                              {idx < sale.items.length - 1 ? ", " : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    No sales recorded yet. Create your first sale to get started.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
