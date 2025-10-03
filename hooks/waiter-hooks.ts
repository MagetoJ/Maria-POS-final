"use client"

import { useApi } from "./use-api"
import { API_ENDPOINTS } from "@/lib/api-config"
import type { Order, StaffPerformance } from "@/lib/types"

// Place Order Hook (Waiter)
export function usePlaceWaiterOrder() {
  return useApi<Order>(API_ENDPOINTS.waiter.orders)
}

// Fetch Waiter Performance Hook
export function useFetchWaiterPerformance() {
  return useApi<StaffPerformance>(API_ENDPOINTS.waiter.performance)
}

// Print Receipt Hook
export function usePrintReceipt(orderId: string) {
  return useApi<Blob>(API_ENDPOINTS.waiter.receipt(orderId))
}

// Fetch Waiter Orders
export function useFetchWaiterOrders() {
  return useApi<Order[]>(API_ENDPOINTS.waiter.orders)
}
