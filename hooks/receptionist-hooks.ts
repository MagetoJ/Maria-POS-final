"use client"

import { useApi } from "./use-api"
import { API_ENDPOINTS } from "@/lib/api-config"
import type { Order, Guest, StaffPerformance } from "@/lib/types"

// Sell Drinks Hook
export function useSellDrinks() {
  return useApi<Order>(API_ENDPOINTS.receptionist.sellDrinks)
}

// Manage Guest Check In/Out Hook
export function useManageGuestCheckInOut() {
  return useApi<Guest>(API_ENDPOINTS.receptionist.guestCheckInOut)
}

// Fetch Receptionist Performance Hook
export function useFetchReceptionistPerformance() {
  return useApi<StaffPerformance>(API_ENDPOINTS.receptionist.performance)
}

// Fetch Checked In/Out Status Hook
export function useFetchCheckedInOutStatus() {
  return useApi<{ checkedIn: Guest[]; checkedOut: Guest[] }>(API_ENDPOINTS.admin.guestStatus)
}
