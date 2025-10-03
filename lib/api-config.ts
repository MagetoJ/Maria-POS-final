export const API_ENDPOINTS = {
  // Admin endpoints
  admin: {
    financialReports: "/api/admin/reports/financial/",
    checkedInOutStatus: "/api/admin/status/checked-in/",
    items: "/api/admin/inventory/items/",
    itemDetail: (id: string) => `/api/admin/inventory/items/${id}/`,
    rooms: "/api/admin/rooms/",
    roomDetail: (id: string) => `/api/admin/rooms/${id}/`,
    staffPerformance: (userId: string) => `/api/admin/performance/${userId}/`,
    topSellingProducts: "/api/admin/products/top-selling/",
    guestCheckInOut: "/api/admin/guests/check-in-out/",
    userPassword: (userId: string) => `/api/admin/users/${userId}/password/`,
    notifications: "/api/admin/notifications/",
    inventoryTracking: "/api/admin/inventory/remaining/",
  },
  // Waiter endpoints
  waiter: {
    orders: "/api/waiter/orders/",
    performance: "/api/waiter/performance/",
    receipt: (orderId: string) => `/api/waiter/orders/${orderId}/receipt/`,
  },
  // Kitchen endpoints
  kitchen: {
    updateStock: (itemId: string) => `/api/kitchen/inventory/stock/${itemId}/`,
  },
  // Guest endpoints
  guest: {
    orders: "/api/guest/orders/",
    ordersServices: "/api/guest/orders-services/",
    hotelMenu: "/api/guest/hotel-menu/",
  },
  // Receptionist endpoints
  receptionist: {
    sellDrinks: "/api/receptionist/sales/drinks/",
    guestCheckInOut: "/api/receptionist/guests/check-in-out/",
    performance: "/api/receptionist/performance/",
  },
  // Auth endpoints
  auth: {
    login: "/api/auth/login/",
    logout: "/api/auth/logout/",
    refresh: "/api/auth/refresh/",
    me: "/api/auth/me/",
  },
} as const
