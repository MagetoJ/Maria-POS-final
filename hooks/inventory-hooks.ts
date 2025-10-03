"use client"

import { useApi } from "./use-api"
import { API_ENDPOINTS } from "@/lib/api-config"
import type { Item } from "@/lib/types"

// Fetch Items Hook - shared across all roles
export function useFetchItems() {
  return useApi<Item[]>(API_ENDPOINTS.admin.items)
}
