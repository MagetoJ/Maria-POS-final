"use client"

import { useState, useCallback } from "react"

interface UseApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: any
  headers?: Record<string, string>
}

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: Error | null
}

function generateMockData(endpoint: string, method = "GET"): any {
  // Financial Reports
  if (endpoint.includes("/reports/financial")) {
    return {
      totalRevenue: 125430.5,
      totalOrders: 342,
      averageOrderValue: 366.78,
      period: "Last 30 days",
      revenueByCategory: {
        food: 65230.25,
        drinks: 35420.75,
        roomService: 24779.5,
      },
    }
  }

  // Top Selling Products
  if (endpoint.includes("/products/top-selling")) {
    return [
      {
        itemId: "1",
        itemName: "Grilled Salmon",
        category: "Food",
        totalSold: 145,
        revenue: 4350.0,
      },
      {
        itemId: "2",
        itemName: "Caesar Salad",
        category: "Food",
        totalSold: 132,
        revenue: 1980.0,
      },
      {
        itemId: "3",
        itemName: "Red Wine",
        category: "Drinks",
        totalSold: 98,
        revenue: 2940.0,
      },
      {
        itemId: "4",
        itemName: "Club Sandwich",
        category: "Food",
        totalSold: 87,
        revenue: 1305.0,
      },
      {
        itemId: "5",
        itemName: "Fresh Orange Juice",
        category: "Drinks",
        totalSold: 76,
        revenue: 456.0,
      },
    ]
  }

  // Checked In/Out Status
  if (endpoint.includes("/status/checked-in")) {
    return [
      {
        id: "1",
        name: "John Smith",
        email: "john@example.com",
        phone: "+1234567890",
        roomNumber: "101",
        checkInDate: new Date().toISOString(),
        checkOutDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        status: "checked-in" as const,
        specialRequests: "Late checkout",
      },
      {
        id: "2",
        name: "Sarah Johnson",
        email: "sarah@example.com",
        phone: "+1234567891",
        roomNumber: "205",
        checkInDate: new Date().toISOString(),
        checkOutDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: "checked-in" as const,
        specialRequests: "",
      },
      {
        id: "3",
        name: "Michael Brown",
        email: "michael@example.com",
        phone: "+1234567892",
        roomNumber: "310",
        checkInDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        checkOutDate: new Date().toISOString(),
        status: "checked-out" as const,
        specialRequests: "",
      },
    ]
  }

  // Inventory Tracking
  if (endpoint.includes("/inventory/remaining") || endpoint.includes("/inventory/tracking")) {
    return [
      {
        id: "1",
        itemName: "Salmon Fillet",
        category: "Food",
        currentStock: 15,
        minimumStock: 20,
        unit: "kg",
        lastRestocked: new Date().toISOString(),
      },
      {
        id: "2",
        itemName: "Red Wine Bottles",
        category: "Drinks",
        currentStock: 8,
        minimumStock: 12,
        unit: "bottles",
        lastRestocked: new Date().toISOString(),
      },
      {
        id: "3",
        itemName: "Fresh Lettuce",
        category: "Food",
        currentStock: 25,
        minimumStock: 15,
        unit: "heads",
        lastRestocked: new Date().toISOString(),
      },
      {
        id: "4",
        itemName: "Orange Juice",
        category: "Drinks",
        currentStock: 5,
        minimumStock: 10,
        unit: "liters",
        lastRestocked: new Date().toISOString(),
      },
    ]
  }

  // Items/Menu
  if (endpoint.includes("/inventory/items") || endpoint.includes("/hotel-menu")) {
    return [
      {
        id: "1",
        name: "Grilled Salmon",
        category: "Food",
        price: 30.0,
        description: "Fresh Atlantic salmon with herbs",
        available: true,
        image: "/grilled-salmon-plate.png",
      },
      {
        id: "2",
        name: "Caesar Salad",
        category: "Food",
        price: 15.0,
        description: "Classic Caesar with parmesan",
        available: true,
        image: "/caesar-salad.png",
      },
      {
        id: "3",
        name: "Red Wine",
        category: "Drinks",
        price: 30.0,
        description: "Premium red wine selection",
        available: true,
        image: "/glass-of-red-wine.png",
      },
      {
        id: "4",
        name: "Club Sandwich",
        category: "Food",
        price: 15.0,
        description: "Triple-decker with turkey and bacon",
        available: true,
        image: "/club-sandwich.jpg",
      },
      {
        id: "5",
        name: "Fresh Orange Juice",
        category: "Drinks",
        price: 6.0,
        description: "Freshly squeezed orange juice",
        available: true,
        image: "/glass-of-orange-juice.png",
      },
      {
        id: "6",
        name: "Margherita Pizza",
        category: "Food",
        price: 18.0,
        description: "Classic Italian pizza",
        available: true,
        image: "/margherita-pizza.png",
      },
      {
        id: "7",
        name: "Espresso",
        category: "Drinks",
        price: 4.0,
        description: "Strong Italian coffee",
        available: true,
        image: "/espresso-shot.png",
      },
      {
        id: "8",
        name: "Chocolate Cake",
        category: "Food",
        price: 12.0,
        description: "Rich chocolate layer cake",
        available: true,
        image: "/decadent-chocolate-cake.png",
      },
    ]
  }

  // Rooms
  if (endpoint.includes("/rooms")) {
    return [
      {
        id: "1",
        roomNumber: "101",
        type: "Standard",
        status: "occupied" as const,
        price: 150.0,
        floor: 1,
        capacity: 2,
      },
      {
        id: "2",
        roomNumber: "205",
        type: "Deluxe",
        status: "occupied" as const,
        price: 250.0,
        floor: 2,
        capacity: 3,
      },
      {
        id: "3",
        roomNumber: "310",
        type: "Suite",
        status: "available" as const,
        price: 400.0,
        floor: 3,
        capacity: 4,
      },
    ]
  }

  // Orders
  if (endpoint.includes("/orders")) {
    return [
      {
        id: "1",
        guestName: "John Smith",
        roomNumber: "101",
        items: [
          { name: "Grilled Salmon", quantity: 1, price: 30.0 },
          { name: "Red Wine", quantity: 1, price: 30.0 },
        ],
        total: 60.0,
        status: "pending" as const,
        orderType: "room-service" as const,
        createdAt: new Date().toISOString(),
      },
    ]
  }

  // Notifications
  if (endpoint.includes("/notifications")) {
    return [
      {
        id: "1",
        message: "Low stock alert: Salmon Fillet",
        type: "warning" as const,
        read: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: "2",
        message: "New order from Room 101",
        type: "info" as const,
        read: false,
        createdAt: new Date().toISOString(),
      },
    ]
  }

  // Staff Performance
  if (endpoint.includes("/performance")) {
    return {
      userId: "1",
      name: "Staff Member",
      ordersServed: 45,
      totalRevenue: 3450.0,
      averageRating: 4.5,
      period: "Last 30 days",
    }
  }

  // Default empty response
  return null
}

export function useApi<T = any>(endpoint: string) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    loading: false,
    error: null,
  })

  const execute = useCallback(
    async (options: UseApiOptions = {}) => {
      setState({ data: null, loading: true, error: null })

      try {
        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 800))

        const mockData = generateMockData(endpoint, options.method)

        setState({ data: mockData as T, loading: false, error: null })
        return mockData as T
      } catch (error) {
        const err = error instanceof Error ? error : new Error("An error occurred")
        setState({ data: null, loading: false, error: err })
        return null
      }
    },
    [endpoint],
  )

  return { ...state, execute }
}
