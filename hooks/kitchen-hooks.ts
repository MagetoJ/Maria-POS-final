"use client"

import { useApi } from "./use-api"
import { API_ENDPOINTS } from "@/lib/api-config"
import type { InventoryItem } from "@/lib/types"

// Update Stock Hook
export function useUpdateStock(itemId: string) {
  return useApi<InventoryItem>(API_ENDPOINTS.kitchen.updateStock(itemId))
}
