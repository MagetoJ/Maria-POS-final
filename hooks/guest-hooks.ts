"use client"

import { useApi } from "./use-api"
import { API_ENDPOINTS } from "@/lib/api-config"
import type { Order, Item } from "@/lib/types"

// Place Guest Order Hook
export function usePlaceGuestOrder() {
  return useApi<Order>(API_ENDPOINTS.guest.orders)
}

// View Guest Order History Hook
export function useViewGuestHistory() {
  return useApi<Order[]>(API_ENDPOINTS.guest.ordersServices)
}

// Fetch Hotel Menu Hook
export function useFetchHotelMenu() {
  return useApi<Item[]>(API_ENDPOINTS.guest.hotelMenu)
}
