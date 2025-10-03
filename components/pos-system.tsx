"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { Item, Sale, SaleItem, Order, OrderItem, KitchenTicket } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  Receipt,
  CreditCard,
  Banknote,
  Smartphone,
  X,
  Printer,
  UtensilsCrossed,
  Wine,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface POSSystemProps {
  items: Item[]
  onSaleComplete?: (sale: Sale) => void
  onOrderCreate?: (order: Order) => void
}

export function POSSystem({ items, onSaleComplete, onOrderCreate }: POSSystemProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [cart, setCart] = useState<SaleItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [showReceipt, setShowReceipt] = useState(false)
  const [showKitchenTicket, setShowKitchenTicket] = useState(false)
  const [currentSale, setCurrentSale] = useState<Sale | null>(null)
  const [currentTicket, setCurrentTicket] = useState<KitchenTicket | null>(null)
  const [activeTab, setActiveTab] = useState<"sale" | "order">("sale")

  const [guestName, setGuestName] = useState("")
  const [tableNumber, setTableNumber] = useState("")
  const [orderType, setOrderType] = useState<"dine-in" | "room-service" | "bar">("dine-in")

  const categories = ["all", ...Array.from(new Set(items.map((item) => item.category)))]

  const filteredItems = items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    return matchesSearch && matchesCategory && item.isAvailable
  })

  const addToCart = (item: Item) => {
    const existingItem = cart.find((cartItem) => cartItem.itemId === item.id)

    if (existingItem) {
      setCart(
        cart.map((cartItem) =>
          cartItem.itemId === item.id
            ? {
                ...cartItem,
                quantity: cartItem.quantity + 1,
                subtotal: (cartItem.quantity + 1) * cartItem.price,
              }
            : cartItem,
        ),
      )
    } else {
      setCart([
        ...cart,
        {
          itemId: item.id,
          itemName: item.name,
          quantity: 1,
          price: item.price,
          subtotal: item.price,
        },
      ])
    }
  }

  const updateQuantity = (itemId: string, change: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.itemId === itemId) {
            const newQuantity = item.quantity + change
            if (newQuantity <= 0) return null
            return {
              ...item,
              quantity: newQuantity,
              subtotal: newQuantity * item.price,
            }
          }
          return item
        })
        .filter((item): item is SaleItem => item !== null),
    )
  }

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter((item) => item.itemId !== itemId))
  }

  const clearCart = () => {
    setCart([])
    setGuestName("")
    setTableNumber("")
    setOrderType("dine-in")
  }

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.subtotal, 0)
  }

  const completeSale = (paymentMethod: "cash" | "card" | "mobile") => {
    if (cart.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to the cart before completing the sale.",
        variant: "destructive",
      })
      return
    }

    const receiptNumber = `RCP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    const sale: Sale = {
      id: `sale-${Date.now()}`,
      items: cart,
      totalAmount: calculateTotal(),
      paymentMethod,
      cashierId: user?.id || "",
      cashierName: user?.name || "",
      createdAt: new Date().toISOString(),
      receiptNumber,
    }

    setCurrentSale(sale)
    setShowReceipt(true)
    setCart([])

    toast({
      title: "Sale completed",
      description: `Receipt #${receiptNumber} generated successfully.`,
    })

    if (onSaleComplete) {
      onSaleComplete(sale)
    }
  }

  const createOrder = () => {
    if (cart.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to the cart before creating an order.",
        variant: "destructive",
      })
      return
    }

    if (!guestName || !tableNumber) {
      toast({
        title: "Missing information",
        description: "Please provide guest name and table/room number.",
        variant: "destructive",
      })
      return
    }

    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`
    const ticketNumber = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    const orderItems: OrderItem[] = cart.map((item) => ({
      itemId: item.itemId,
      itemName: item.itemName,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.subtotal,
    }))

    const order: Order = {
      id: `order-${Date.now()}`,
      orderNumber,
      guestId: guestName,
      waiterId: user?.id || "",
      items: orderItems,
      totalAmount: calculateTotal(),
      status: "pending",
      orderType,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const destination = orderType === "bar" ? "bar" : "kitchen"

    const ticket: KitchenTicket = {
      id: `ticket-${Date.now()}`,
      ticketNumber,
      order,
      printedAt: new Date().toISOString(),
      destination,
    }

    setCurrentTicket(ticket)
    setShowKitchenTicket(true)
    setCart([])
    setGuestName("")
    setTableNumber("")

    toast({
      title: "Order created",
      description: `Order #${orderNumber} sent to ${destination}.`,
    })

    if (onOrderCreate) {
      onOrderCreate(order)
    }
  }

  const printReceipt = () => {
    window.print()
  }

  const printKitchenTicket = () => {
    window.print()
  }

  const CartContent = () => (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "sale" | "order")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sale">Direct Sale</TabsTrigger>
          <TabsTrigger value="order">Create Order</TabsTrigger>
        </TabsList>

        <TabsContent value="sale" className="space-y-4 mt-4">
          <ScrollArea className="h-[250px] md:h-[300px]">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Cart is empty</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <Card key={item.itemId} className="p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{item.itemName}</h4>
                        <p className="text-xs text-muted-foreground">${item.price.toFixed(2)} each</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.itemId)}
                        className="h-6 w-6 p-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.itemId, -1)}
                          className="h-7 w-7 p-0"
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="font-medium w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateQuantity(item.itemId, 1)}
                          className="h-7 w-7 p-0"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="font-bold text-primary">${item.subtotal.toFixed(2)}</p>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-primary">${calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Button className="w-full" size="lg" onClick={() => completeSale("cash")} disabled={cart.length === 0}>
              <Banknote className="h-5 w-5 mr-2" />
              Cash Payment
            </Button>
            <Button
              className="w-full bg-transparent"
              size="lg"
              variant="outline"
              onClick={() => completeSale("card")}
              disabled={cart.length === 0}
            >
              <CreditCard className="h-5 w-5 mr-2" />
              Card Payment
            </Button>
            <Button
              className="w-full bg-transparent"
              size="lg"
              variant="outline"
              onClick={() => completeSale("mobile")}
              disabled={cart.length === 0}
            >
              <Smartphone className="h-5 w-5 mr-2" />
              Mobile Payment
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="order" className="space-y-4 mt-4">
          <div className="space-y-3">
            <div className="space-y-2">
              <Label htmlFor="guestName">Guest Name</Label>
              <Input
                id="guestName"
                placeholder="Enter guest name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tableNumber">Table/Room Number</Label>
              <Input
                id="tableNumber"
                placeholder="Enter table or room number"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="orderType">Order Type</Label>
              <Select value={orderType} onValueChange={(value: any) => setOrderType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dine-in">
                    <div className="flex items-center gap-2">
                      <UtensilsCrossed className="h-4 w-4" />
                      Dine In
                    </div>
                  </SelectItem>
                  <SelectItem value="room-service">
                    <div className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4" />
                      Room Service
                    </div>
                  </SelectItem>
                  <SelectItem value="bar">
                    <div className="flex items-center gap-2">
                      <Wine className="h-4 w-4" />
                      Bar
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <ScrollArea className="h-[150px] md:h-[200px]">
            {cart.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>Cart is empty</p>
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.itemId} className="flex justify-between items-center p-2 bg-muted rounded">
                    <div className="flex-1">
                      <p className="font-medium text-sm">{item.itemName}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} x ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="font-bold">${item.subtotal.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-primary">${calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          <Button className="w-full" size="lg" onClick={createOrder} disabled={cart.length === 0}>
            <Printer className="h-5 w-5 mr-2" />
            Send to {orderType === "bar" ? "Bar" : "Kitchen"}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  )

  return (
    <div className="space-y-4">
      <div className="lg:hidden fixed bottom-4 right-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <Button size="lg" className="rounded-full h-14 w-14 shadow-lg relative">
              <ShoppingCart className="h-6 w-6" />
              {cart.length > 0 && (
                <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center">
                  {cart.length}
                </Badge>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
            <SheetHeader>
              <SheetTitle className="flex items-center justify-between">
                <span>Cart</span>
                {cart.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearCart}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                )}
              </SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              <CartContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Products Section */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-card-foreground flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Products
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1"
                />
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <ScrollArea className="h-[400px] sm:h-[500px] lg:h-[600px]">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-3">
                  {filteredItems.map((item) => (
                    <Card
                      key={item.id}
                      className="cursor-pointer hover:border-primary transition-colors"
                      onClick={() => addToCart(item)}
                    >
                      <CardContent className="p-3 sm:p-4">
                        <div className="aspect-square bg-muted rounded-md mb-2 flex items-center justify-center">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl || "/placeholder.svg"}
                              alt={item.name}
                              className="w-full h-full object-cover rounded-md"
                            />
                          ) : (
                            <ShoppingCart className="h-6 w-6 sm:h-8 sm:w-8 text-muted-foreground" />
                          )}
                        </div>
                        <h3 className="font-medium text-xs sm:text-sm truncate">{item.name}</h3>
                        <p className="text-xs text-muted-foreground truncate">{item.category}</p>
                        <p className="text-base sm:text-lg font-bold text-primary mt-1">${item.price.toFixed(2)}</p>
                        <Badge variant="outline" className="mt-1 text-xs">
                          Stock: {item.stock}
                        </Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </div>

        <div className="hidden lg:block space-y-4">
          <Card className="bg-card border-border">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-card-foreground">Cart</CardTitle>
                {cart.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={clearCart}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <CartContent />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Receipt Dialog */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Receipt</DialogTitle>
          </DialogHeader>
          {currentSale && (
            <div className="space-y-4" id="receipt-content">
              <div className="text-center border-b pb-4">
                <h2 className="text-2xl font-bold">Maria Havens</h2>
                <p className="text-sm text-muted-foreground">Hotel & Restaurant</p>
                <p className="text-xs text-muted-foreground mt-1">Receipt #{currentSale.receiptNumber}</p>
              </div>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="text-right">{new Date(currentSale.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cashier:</span>
                  <span>{currentSale.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment:</span>
                  <span className="capitalize">{currentSale.paymentMethod}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                {currentSale.items.map((item) => (
                  <div key={item.itemId} className="flex justify-between text-sm">
                    <div className="flex-1 pr-2">
                      <p className="font-medium">{item.itemName}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.quantity} x ${item.price.toFixed(2)}
                      </p>
                    </div>
                    <p className="font-medium">${item.subtotal.toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span>${currentSale.totalAmount.toFixed(2)}</span>
              </div>

              <div className="text-center text-xs text-muted-foreground border-t pt-4">
                <p>Thank you for your business!</p>
                <p>Please come again</p>
              </div>

              <Button className="w-full" onClick={printReceipt}>
                <Receipt className="h-4 w-4 mr-2" />
                Print Receipt
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showKitchenTicket} onOpenChange={setShowKitchenTicket}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {currentTicket?.destination === "bar" ? (
                <>
                  <Wine className="h-5 w-5" />
                  Bar Order Ticket
                </>
              ) : (
                <>
                  <UtensilsCrossed className="h-5 w-5" />
                  Kitchen Order Ticket
                </>
              )}
            </DialogTitle>
          </DialogHeader>
          {currentTicket && (
            <div className="space-y-4 font-mono" id="kitchen-ticket-content">
              <div className="text-center border-b-2 border-dashed pb-4">
                <h2 className="text-2xl sm:text-3xl font-bold">#{currentTicket.order.orderNumber}</h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">Ticket: {currentTicket.ticketNumber}</p>
                <Badge variant="outline" className="mt-2">
                  {currentTicket.destination.toUpperCase()}
                </Badge>
              </div>

              <div className="space-y-1 text-xs sm:text-sm bg-muted p-3 rounded">
                <div className="flex justify-between font-bold">
                  <span>Guest:</span>
                  <span className="text-right">{currentTicket.order.guestId}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Table/Room:</span>
                  <span>TBL-{tableNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Type:</span>
                  <span className="capitalize">{currentTicket.order.orderType}</span>
                </div>
                <div className="flex justify-between">
                  <span>Time:</span>
                  <span>{new Date(currentTicket.order.createdAt).toLocaleTimeString()}</span>
                </div>
              </div>

              <Separator className="border-dashed" />

              <div className="space-y-3">
                <h3 className="font-bold text-base sm:text-lg">ITEMS:</h3>
                {currentTicket.order.items.map((item, index) => (
                  <div key={item.itemId} className="border-b border-dashed pb-2">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm sm:text-lg break-words">
                          {index + 1}. {item.itemName}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-base sm:text-lg font-bold shrink-0">
                        x{item.quantity}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="border-dashed" />

              <div className="text-center text-xs sm:text-sm bg-muted p-3 rounded">
                <p className="font-bold">Total Items: {currentTicket.order.items.length}</p>
                <p className="font-bold">
                  Total Quantity: {currentTicket.order.items.reduce((sum, item) => sum + item.quantity, 0)}
                </p>
              </div>

              <div className="text-center text-xs text-muted-foreground border-t-2 border-dashed pt-4">
                <p>Prepared by: {user?.name}</p>
                <p className="break-words">Printed: {new Date(currentTicket.printedAt).toLocaleString()}</p>
              </div>

              <Button className="w-full" onClick={printKitchenTicket}>
                <Printer className="h-4 w-4 mr-2" />
                Print Kitchen Ticket
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
