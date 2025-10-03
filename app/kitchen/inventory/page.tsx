"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { useTrackInventory } from "@/hooks/admin-hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Package, AlertTriangle } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

export default function KitchenInventoryPage() {
  const { data: inventory, execute: fetchInventory } = useTrackInventory()
  const [selectedItem, setSelectedItem] = useState<string | null>(null)
  const [newStock, setNewStock] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  useEffect(() => {
    fetchInventory({ method: "GET" })
  }, [fetchInventory])

  const handleUpdateStock = async (itemId: string) => {
    // This will be implemented with the actual API call
    setIsDialogOpen(false)
    setNewStock("")
    fetchInventory({ method: "GET" })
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
              <h1 className="text-3xl font-bold text-foreground">Inventory Management</h1>
              <p className="text-muted-foreground">Update stock levels for kitchen items</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {inventory && inventory.length > 0 ? (
                inventory.map((item) => {
                  const isLowStock = item.currentStock <= item.minimumStock
                  return (
                    <Card key={item.id} className="bg-card border-border">
                      <CardHeader>
                        <CardTitle className="text-card-foreground flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            {item.itemName}
                          </span>
                          {isLowStock && <AlertTriangle className="h-5 w-5 text-warning" />}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Current Stock:</span>
                            <span className={`font-medium ${isLowStock ? "text-warning" : "text-card-foreground"}`}>
                              {item.currentStock} {item.unit}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Minimum:</span>
                            <span className="font-medium text-card-foreground">
                              {item.minimumStock} {item.unit}
                            </span>
                          </div>
                          <Dialog open={isDialogOpen && selectedItem === item.itemId} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                              <Button
                                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                                onClick={() => setSelectedItem(item.itemId)}
                              >
                                Update Stock
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="bg-card border-border">
                              <DialogHeader>
                                <DialogTitle className="text-card-foreground">Update Stock Level</DialogTitle>
                                <DialogDescription className="text-muted-foreground">
                                  Update the stock level for {item.itemName}
                                </DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="space-y-2">
                                  <Label htmlFor="newStock" className="text-card-foreground">
                                    New Stock Level ({item.unit})
                                  </Label>
                                  <Input
                                    id="newStock"
                                    type="number"
                                    value={newStock}
                                    onChange={(e) => setNewStock(e.target.value)}
                                    placeholder={`Current: ${item.currentStock}`}
                                    className="bg-input border-border text-foreground"
                                  />
                                </div>
                                <Button
                                  onClick={() => handleUpdateStock(item.itemId)}
                                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                  Update
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })
              ) : (
                <Card className="col-span-full bg-card border-border">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">No inventory items found.</p>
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
