"use client"

import { useApi } from "./use-api"
import { API_ENDPOINTS } from "@/lib/api-config"
import type {
  FinancialReport,
  Guest,
  Item,
  Room,
  StaffPerformance,
  TopSellingProduct,
  Notification,
  InventoryItem,
} from "@/lib/types"

// Financial Reports Hook
export function useFetchFinancialReports() {
  return useApi<FinancialReport>(API_ENDPOINTS.admin.financialReports)
}

// Checked In/Out Status Hook
export function useFetchCheckedInOutStatus() {
  return useApi<Guest[]>(API_ENDPOINTS.admin.checkedInOutStatus)
}

// Item Management Hooks
export function useCreateItem() {
  return useApi<Item>(API_ENDPOINTS.admin.items)
}

export function useUpdateItem(id: string) {
  return useApi<Item>(API_ENDPOINTS.admin.itemDetail(id))
}

export function useDeleteItem(id: string) {
  return useApi<void>(API_ENDPOINTS.admin.itemDetail(id))
}

export function useFetchItems() {
  return useApi<Item[]>(API_ENDPOINTS.admin.items)
}

// Room Management Hooks
export function useManageRooms() {
  return useApi<Room[]>(API_ENDPOINTS.admin.rooms)
}

export function useCreateRoom() {
  return useApi<Room>(API_ENDPOINTS.admin.rooms)
}

export function useUpdateRoom(id: string) {
  return useApi<Room>(API_ENDPOINTS.admin.roomDetail(id))
}

export function useDeleteRoom(id: string) {
  return useApi<void>(API_ENDPOINTS.admin.roomDetail(id))
}

// Staff Performance Hook
export function useFetchStaffPerformance(userId: string) {
  return useApi<StaffPerformance>(API_ENDPOINTS.admin.staffPerformance(userId))
}

// Top Selling Products Hook
export function useFetchTopSellingProducts() {
  return useApi<TopSellingProduct[]>(API_ENDPOINTS.admin.topSellingProducts)
}

// Guest Check In/Out Hook
export function useCheckInGuest() {
  return useApi<Guest>(API_ENDPOINTS.admin.guestCheckInOut)
}

// User Password Change Hook
export function useChangeUserPassword(userId: string) {
  return useApi<void>(API_ENDPOINTS.admin.userPassword(userId))
}

// Admin Notifications Hook
export function useFetchAdminNotifications() {
  return useApi<Notification[]>(API_ENDPOINTS.admin.notifications)
}

// Inventory Tracking Hook
export function useTrackInventory() {
  return useApi<InventoryItem[]>(API_ENDPOINTS.admin.inventoryTracking)
}
