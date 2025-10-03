export type UserRole = "admin" | "waiter" | "kitchen" | "guest" | "receptionist"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  shift?: "morning" | "afternoon" | "night"
  createdAt: string
  updatedAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export interface Item {
  id: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  imageUrl?: string
  isAvailable: boolean
  createdAt: string
  updatedAt: string
}

export interface Room {
  id: string
  roomNumber: string
  roomType: string
  status: "available" | "occupied" | "maintenance"
  pricePerNight: number
  guestId?: string
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: string
  orderNumber: string
  guestId?: string
  waiterId?: string
  items: OrderItem[]
  totalAmount: number
  status: "pending" | "preparing" | "ready" | "delivered" | "cancelled"
  orderType: "dine-in" | "room-service" | "bar"
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  itemId: string
  itemName: string
  quantity: number
  price: number
  subtotal: number
}

export interface Guest {
  id: string
  name: string
  email: string
  phone: string
  roomId?: string
  checkInDate?: string
  checkOutDate?: string
  status: "checked-in" | "checked-out" | "reserved"
  createdAt: string
  updatedAt: string
}

export interface FinancialReport {
  totalRevenue: number
  totalOrders: number
  averageOrderValue: number
  revenueByCategory: Record<string, number>
  revenueByDay: Array<{ date: string; revenue: number }>
  period: string
}

export interface StaffPerformance {
  userId: string
  userName: string
  totalOrders: number
  totalRevenue: number
  averageOrderValue: number
  rating: number
  period: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: "info" | "warning" | "error" | "success"
  isRead: boolean
  createdAt: string
}

export interface InventoryItem {
  id: string
  itemId: string
  itemName: string
  currentStock: number
  minimumStock: number
  unit: string
  lastRestocked: string
}

export interface TopSellingProduct {
  itemId: string
  itemName: string
  totalSold: number
  revenue: number
  category: string
}

export interface Staff {
  id: string
  name: string
  email: string
  role: UserRole
  shift: "morning" | "afternoon" | "night"
  phone: string
  hireDate: string
  status: "active" | "inactive"
  createdAt: string
  updatedAt: string
}

export interface Sale {
  id: string
  items: SaleItem[]
  totalAmount: number
  paymentMethod: "cash" | "card" | "mobile"
  cashierId: string
  cashierName: string
  createdAt: string
  receiptNumber: string
}

export interface SaleItem {
  itemId: string
  itemName: string
  quantity: number
  price: number
  subtotal: number
}

export interface Receipt {
  id: string
  receiptNumber: string
  sale: Sale
  printedAt: string
}

export interface KitchenTicket {
  id: string
  ticketNumber: string
  order: Order
  printedAt: string
  destination: "kitchen" | "bar"
}
