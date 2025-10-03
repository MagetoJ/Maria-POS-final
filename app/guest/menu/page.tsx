"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { useFetchHotelMenu, usePlaceGuestOrder } from "@/hooks/guest-hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { UtensilsCrossed, ShoppingCart, Plus, Minus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"

export default function GuestMenuPage() {
  const { data: menuItems, execute: fetchMenu } = useFetchHotelMenu()
  const { execute: placeOrder } = usePlaceGuestOrder()
  const [cart, setCart] = useState<Record<string, number>>({})
  const { toast } = useToast()

  useEffect(() => {
    fetchMenu({ method: "GET" })
  }, [fetchMenu])

  const addToCart = (itemId: string) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }))
  }

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const newCart = { ...prev }
      if (newCart[itemId] > 1) {
        newCart[itemId]--
      } else {
        delete newCart[itemId]
      }
      return newCart
    })
  }

  const cartTotal = menuItems
    ? Object.entries(cart).reduce((total, [itemId, quantity]) => {
        const item = menuItems.find((i) => i.id === itemId)
        return total + (item?.price || 0) * quantity
      }, 0)
    : 0

  const cartItemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0)

  const handlePlaceOrder = async () => {
    if (cartItemCount === 0) return

    const items = Object.entries(cart).map(([itemId, quantity]) => ({
      itemId,
      quantity,
    }))

    try {
      await placeOrder({
        method: "POST",
        body: {
          items,
          orderType: "room-service",
        },
      })

      toast({
        title: "Order Placed!",
        description: `Your order of ${cartItemCount} items has been placed successfully.`,
      })

      setCart({})
    } catch (error) {
      toast({
        title: "Order Failed",
        description: "There was an error placing your order. Please try again.",
        variant: "destructive",
      })
    }
  }

  return (
    <ProtectedRoute allowedRoles={["guest"]}>
      <div className="min-h-screen bg-background">
        <header className="bg-secondary border-b border-border sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <UtensilsCrossed className="h-8 w-8 text-primary" />
                <div>
                  <h1 className="text-xl font-bold text-secondary-foreground">Maria Havens</h1>
                  <p className="text-xs text-secondary-foreground/70">Hotel Menu</p>
                </div>
              </div>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90 relative">
                <ShoppingCart className="h-5 w-5 mr-2" />
                Cart
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground mb-2">Our Menu</h2>
            <p className="text-muted-foreground">Order delicious food and drinks to your room</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {menuItems && menuItems.length > 0 ? (
              menuItems
                .filter((item) => item.isAvailable)
                .map((item) => (
                  <Card key={item.id} className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center justify-between">
                        <span>{item.name}</span>
                        <span className="text-primary font-bold">${item.price.toFixed(2)}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground text-sm mb-4">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="text-xs">
                          {item.category}
                        </Badge>
                        {cart[item.id] ? (
                          <div className="flex items-center gap-2">
                            <Button
                              size="icon"
                              variant="outline"
                              onClick={() => removeFromCart(item.id)}
                              className="h-8 w-8"
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-semibold text-card-foreground w-8 text-center">{cart[item.id]}</span>
                            <Button
                              size="icon"
                              onClick={() => addToCart(item.id)}
                              className="h-8 w-8 bg-primary text-primary-foreground hover:bg-primary/90"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={() => addToCart(item.id)}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Add
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
            ) : (
              <Card className="col-span-full bg-card border-border">
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">Menu items are currently unavailable.</p>
                </CardContent>
              </Card>
            )}
          </div>

          {cartItemCount > 0 && (
            <div className="fixed bottom-0 left-0 right-0 bg-secondary border-t border-border p-4">
              <div className="container mx-auto flex items-center justify-between">
                <div>
                  <p className="text-sm text-secondary-foreground/70">Total ({cartItemCount} items)</p>
                  <p className="text-2xl font-bold text-secondary-foreground">${cartTotal.toFixed(2)}</p>
                </div>
                <Button
                  size="lg"
                  onClick={handlePlaceOrder}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Place Order
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </ProtectedRoute>
  )
}
