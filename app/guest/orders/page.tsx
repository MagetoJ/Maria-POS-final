"use client"

import { useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { useViewGuestHistory } from "@/hooks/guest-hooks"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UtensilsCrossed, ShoppingCart, ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function GuestOrdersPage() {
  const { data: orders, execute: fetchOrders } = useViewGuestHistory()

  useEffect(() => {
    fetchOrders({ method: "GET" })
  }, [fetchOrders])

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
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <ProtectedRoute allowedRoles={["guest"]}>
      <div className="min-h-screen bg-background">
        <header className="bg-secondary border-b border-border">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UtensilsCrossed className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-xl font-bold text-secondary-foreground">Maria Havens</h1>
                  <p className="text-xs text-secondary-foreground/70">My Orders</p>
                </div>
              </div>
              <Link href="/guest/menu">
                <Button variant="outline" className="border-border bg-transparent">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Menu
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Order History</h2>
            <p className="text-muted-foreground">View your past and current orders</p>
          </div>

          <div className="space-y-4">
            {orders && orders.length > 0 ? (
              orders.map((order) => (
                <Card key={order.id} className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-card-foreground flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <ShoppingCart className="h-5 w-5" />
                        Order #{order.orderNumber}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Items:</p>
                        {order.items.map((item, index) => (
                          <div key={index} className="flex justify-between text-sm">
                            <span className="text-card-foreground">
                              {item.quantity}x {item.itemName}
                            </span>
                            <span className="text-card-foreground">${item.subtotal.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-border flex justify-between">
                        <span className="font-semibold text-card-foreground">Total:</span>
                        <span className="font-semibold text-card-foreground">${order.totalAmount.toFixed(2)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Ordered on {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="bg-card border-border">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground mb-4">You haven't placed any orders yet.</p>
                  <Link href="/guest/menu">
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Browse Menu</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
