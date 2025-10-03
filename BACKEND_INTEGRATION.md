# Django Backend Integration Guide

This document provides a comprehensive guide for integrating a Django backend with the Maria Havens POS System Next.js frontend.

## Table of Contents
1. [Current Architecture](#current-architecture)
2. [Data Models](#data-models)
3. [API Endpoints Required](#api-endpoints-required)
4. [Frontend Integration Points](#frontend-integration-points)
5. [Authentication Flow](#authentication-flow)
6. [Environment Variables](#environment-variables)
7. [Responsive Design](#responsive-design)

---

## Current Architecture

The frontend is built with Next.js 15 using the App Router and currently uses mock data stored in `lib/mock-data.ts`. All data operations are simulated client-side.

### Key Technologies
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: React Context API (`lib/auth-context.tsx`)
- **UI Components**: shadcn/ui
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints

---

## Data Models

### 1. User/Staff Model
**File Reference**: `lib/types.ts` - `User` interface

\`\`\`typescript
interface User {
  id: string
  username: string
  email: string
  role: 'admin' | 'waiter' | 'kitchen' | 'receptionist'
  shift: 'morning' | 'afternoon' | 'night'
  createdAt: string
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `username`: CharField (unique)
- `email`: EmailField (unique)
- `password`: CharField (hashed)
- `role`: CharField (choices: admin, waiter, kitchen, receptionist)
- `shift`: CharField (choices: morning, afternoon, night)
- `created_at`: DateTimeField (auto_now_add)
- `is_active`: BooleanField (default=True)

---

### 2. Menu Item Model
**File Reference**: `lib/types.ts` - `MenuItem` interface

\`\`\`typescript
interface MenuItem {
  id: string
  name: string
  category: string
  price: number
  description: string
  image: string
  available: boolean
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `name`: CharField
- `category`: CharField
- `price`: DecimalField (max_digits=10, decimal_places=2)
- `description`: TextField
- `image`: URLField or ImageField
- `available`: BooleanField (default=True)
- `created_at`: DateTimeField (auto_now_add)
- `updated_at`: DateTimeField (auto_now)

---

### 3. Order Model
**File Reference**: `lib/types.ts` - `Order` interface

\`\`\`typescript
interface Order {
  id: string
  tableNumber: number
  items: OrderItem[]
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
  total: number
  createdAt: string
  updatedAt: string
  waiterId: string
  waiterName: string
  guestName: string
  orderType: 'dine-in' | 'room-service' | 'bar'
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `table_number`: IntegerField
- `status`: CharField (choices: pending, preparing, ready, delivered, cancelled)
- `total`: DecimalField (calculated field)
- `created_at`: DateTimeField (auto_now_add)
- `updated_at`: DateTimeField (auto_now)
- `waiter`: ForeignKey to User model
- `guest_name`: CharField
- `order_type`: CharField (choices: dine-in, room-service, bar)
- `notes`: TextField (optional)

---

### 4. Order Item Model
**File Reference**: `lib/types.ts` - `OrderItem` interface

\`\`\`typescript
interface OrderItem {
  id: string
  menuItemId: string
  name: string
  quantity: number
  price: number
  notes?: string
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `order`: ForeignKey to Order model
- `menu_item`: ForeignKey to MenuItem model
- `quantity`: IntegerField
- `price`: DecimalField (snapshot of price at order time)
- `notes`: TextField (optional)

---

### 5. Table Model
**File Reference**: `lib/types.ts` - `Table` interface

\`\`\`typescript
interface Table {
  id: string
  number: number
  capacity: number
  status: 'available' | 'occupied' | 'reserved'
  currentOrderId?: string
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `number`: IntegerField (unique)
- `capacity`: IntegerField
- `status`: CharField (choices: available, occupied, reserved)
- `current_order`: ForeignKey to Order model (nullable)

---

### 6. Reservation Model
**File Reference**: `lib/types.ts` - `Reservation` interface

\`\`\`typescript
interface Reservation {
  id: string
  customerName: string
  customerPhone: string
  customerEmail: string
  date: string
  time: string
  guests: number
  tableNumber?: number
  status: 'pending' | 'confirmed' | 'seated' | 'cancelled' | 'completed'
  notes?: string
  createdAt: string
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `customer_name`: CharField
- `customer_phone`: CharField
- `customer_email`: EmailField
- `date`: DateField
- `time`: TimeField
- `guests`: IntegerField
- `table`: ForeignKey to Table model (nullable)
- `status`: CharField (choices: pending, confirmed, seated, cancelled, completed)
- `notes`: TextField (optional)
- `created_at`: DateTimeField (auto_now_add)

---

### 7. Sale Model
**File Reference**: `lib/types.ts` - `Sale` interface

\`\`\`typescript
interface Sale {
  id: string
  items: SaleItem[]
  totalAmount: number
  paymentMethod: 'cash' | 'card' | 'mobile'
  cashierId: string
  cashierName: string
  createdAt: string
  receiptNumber: string
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `receipt_number`: CharField (unique, auto-generated)
- `total_amount`: DecimalField (max_digits=10, decimal_places=2)
- `payment_method`: CharField (choices: cash, card, mobile)
- `cashier`: ForeignKey to User model
- `created_at`: DateTimeField (auto_now_add)
- `notes`: TextField (optional)

---

### 8. Sale Item Model
**File Reference**: `lib/types.ts` - `SaleItem` interface

\`\`\`typescript
interface SaleItem {
  itemId: string
  itemName: string
  quantity: number
  price: number
  subtotal: number
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `sale`: ForeignKey to Sale model
- `item`: ForeignKey to Item model
- `item_name`: CharField (snapshot of name at sale time)
- `quantity`: IntegerField
- `price`: DecimalField (snapshot of price at sale time)
- `subtotal`: DecimalField (calculated: quantity * price)

---

### 9. Kitchen Ticket Model
**File Reference**: `lib/types.ts` - `KitchenTicket` interface

\`\`\`typescript
interface KitchenTicket {
  id: string
  ticketNumber: string
  order: Order
  printedAt: string
  destination: "kitchen" | "bar"
  status: "pending" | "completed"
}
\`\`\`

**Django Model Fields**:
- `id`: UUID (primary key)
- `ticket_number`: CharField (unique, auto-generated)
- `order`: ForeignKey to Order model
- `destination`: CharField (choices: kitchen, bar)
- `printed_at`: DateTimeField (auto_now_add)
- `status`: CharField (choices: pending, completed, default: pending)
- `completed_at`: DateTimeField (nullable)
- `completed_by`: ForeignKey to User model (nullable)

---

## API Endpoints Required

### Base URL
Set `NEXT_PUBLIC_API_BASE_URL` environment variable to your Django backend URL (e.g., `http://localhost:8000/api`)

---

### Authentication Endpoints

#### 1. Login
- **Endpoint**: `POST /auth/login`
- **Request Body**:
  \`\`\`json
  {
    "username": "string",
    "password": "string"
  }
  \`\`\`
- **Response**:
  \`\`\`json
  {
    "user": {
      "id": "uuid",
      "username": "string",
      "email": "string",
      "role": "admin|waiter|kitchen|receptionist",
      "shift": "morning|afternoon|night",
      "createdAt": "ISO8601 datetime"
    },
    "token": "JWT token string"
  }
  \`\`\`
- **Frontend Integration**: `lib/auth-context.tsx` - `login` function (line ~50)

#### 2. Logout
- **Endpoint**: `POST /auth/logout`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: `204 No Content`
- **Frontend Integration**: `lib/auth-context.tsx` - `logout` function (line ~70)

#### 3. Get Current User
- **Endpoint**: `GET /auth/me`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: Same as login user object
- **Frontend Integration**: `lib/auth-context.tsx` - `useEffect` on mount (line ~30)

---

### Staff Management Endpoints

#### 4. List All Staff
- **Endpoint**: `GET /staff`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**: 
  - `shift`: Filter by shift (optional)
  - `role`: Filter by role (optional)
- **Response**:
  \`\`\`json
  [
    {
      "id": "uuid",
      "username": "string",
      "email": "string",
      "role": "string",
      "shift": "string",
      "createdAt": "ISO8601 datetime"
    }
  ]
  \`\`\`
- **Frontend Integration**: `app/admin/staff/page.tsx` - `fetchStaff` function (line ~80)

#### 5. Create Staff Member
- **Endpoint**: `POST /staff`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "username": "string",
    "email": "string",
    "password": "string",
    "role": "admin|waiter|kitchen|receptionist",
    "shift": "morning|afternoon|night"
  }
  \`\`\`
- **Response**: Created staff object
- **Frontend Integration**: `app/admin/staff/page.tsx` - `handleAddStaff` function (line ~120)

#### 6. Update Staff Member
- **Endpoint**: `PUT /staff/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "username": "string",
    "email": "string",
    "role": "string",
    "shift": "string"
  }
  \`\`\`
- **Response**: Updated staff object
- **Frontend Integration**: `app/admin/staff/page.tsx` - `handleEditStaff` function (line ~140)

#### 7. Change Staff Password (Admin Only)
- **Endpoint**: `POST /staff/{id}/change-password`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "new_password": "string"
  }
  \`\`\`
- **Response**: `200 OK`
- **Frontend Integration**: `app/admin/staff/page.tsx` - `handleChangePassword` function (line ~160)

#### 8. Delete Staff Member
- **Endpoint**: `DELETE /staff/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: `204 No Content`
- **Frontend Integration**: `app/admin/staff/page.tsx` - `handleDeleteStaff` function (line ~180)

---

### Menu Management Endpoints

#### 9. List Menu Items
- **Endpoint**: `GET /menu`
- **Query Parameters**:
  - `category`: Filter by category (optional)
  - `available`: Filter by availability (optional)
- **Response**: Array of menu items
- **Frontend Integration**: `app/admin/menu/page.tsx` - `fetchMenuItems` function (line ~60)

#### 10. Create Menu Item
- **Endpoint**: `POST /menu`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "name": "string",
    "category": "string",
    "price": number,
    "description": "string",
    "image": "string (URL)",
    "available": boolean
  }
  \`\`\`
- **Response**: Created menu item
- **Frontend Integration**: `app/admin/menu/page.tsx` - `handleAddItem` function (line ~100)

#### 11. Update Menu Item
- **Endpoint**: `PUT /menu/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**: Same as create
- **Response**: Updated menu item
- **Frontend Integration**: `app/admin/menu/page.tsx` - `handleEditItem` function (line ~120)

#### 12. Delete Menu Item
- **Endpoint**: `DELETE /menu/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: `204 No Content`
- **Frontend Integration**: `app/admin/menu/page.tsx` - `handleDeleteItem` function (line ~140)

#### 13. Toggle Menu Item Availability
- **Endpoint**: `PATCH /menu/{id}/availability`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "available": boolean
  }
  \`\`\`
- **Response**: Updated menu item
- **Frontend Integration**: `app/admin/menu/page.tsx` - `handleToggleAvailability` function (line ~160)

---

### Order Management Endpoints

#### 14. List Orders
- **Endpoint**: `GET /orders`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `status`: Filter by status (optional)
  - `waiter_id`: Filter by waiter (optional)
  - `date`: Filter by date (optional)
- **Response**: Array of orders with items
- **Frontend Integration**: 
  - `app/waiter/orders/page.tsx` - `fetchOrders` function (line ~50)
  - `app/kitchen/dashboard/page.tsx` - `fetchOrders` function (line ~40)

#### 15. Create Order
- **Endpoint**: `POST /orders`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "guest_name": "string",
    "table_number": "string",
    "order_type": "dine-in|room-service|bar",
    "items": [
      {
        "item_id": "uuid",
        "quantity": number,
        "notes": "string (optional)"
      }
    ]
  }
  \`\`\`
- **Response**: Created order object with order_number
- **Frontend Integration**: 
  - `app/waiter/orders/page.tsx` - `handleCreateOrder` function (line ~100)
  - `components/pos-system.tsx` - `createOrder` function (line ~180)

#### 16. Update Order Status
- **Endpoint**: `PATCH /orders/{id}/status`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "status": "pending|preparing|ready|delivered|cancelled"
  }
  \`\`\`
- **Response**: Updated order
- **Frontend Integration**: 
  - `app/kitchen/dashboard/page.tsx` - `handleStatusChange` function (line ~80)
  - `app/waiter/orders/page.tsx` - `handleStatusChange` function (line ~120)

#### 17. Get Order Details
- **Endpoint**: `GET /orders/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: Full order object with items
- **Frontend Integration**: Order detail views across all role dashboards

#### 18. Cancel Order
- **Endpoint**: `DELETE /orders/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: `204 No Content`
- **Frontend Integration**: `app/waiter/orders/page.tsx` - `handleCancelOrder` function (line ~140)

---

### Kitchen Ticket Endpoints

#### 37. Create Kitchen Ticket
- **Endpoint**: `POST /kitchen-tickets`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "order_id": "uuid",
    "destination": "kitchen|bar"
  }
  \`\`\`
- **Response**:
  \`\`\`json
  {
    "id": "uuid",
    "ticket_number": "string",
    "order": {
      "id": "uuid",
      "order_number": "string",
      "guest_id": "string",
      "items": [...],
      "order_type": "string",
      "created_at": "ISO8601 datetime"
    },
    "destination": "kitchen|bar",
    "printed_at": "ISO8601 datetime",
    "status": "pending|completed"
  }
  \`\`\`
- **Frontend Integration**: 
  - `components/pos-system.tsx` - `createOrder` function (line ~180)
  - Automatically created when order is placed through POS

#### 38. List Kitchen Tickets
- **Endpoint**: `GET /kitchen-tickets`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `destination`: Filter by destination (kitchen|bar) (optional)
  - `status`: Filter by status (pending|completed) (optional)
  - `date`: Filter by date (optional)
- **Response**: Array of kitchen ticket objects
- **Frontend Integration**: Kitchen and bar dashboard views

#### 39. Update Kitchen Ticket Status
- **Endpoint**: `PATCH /kitchen-tickets/{id}/status`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "status": "pending|completed"
  }
  \`\`\`
- **Response**: Updated kitchen ticket
- **Frontend Integration**: Kitchen staff marking orders as completed

#### 40. Get Kitchen Ticket Details
- **Endpoint**: `GET /kitchen-tickets/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: Full kitchen ticket object with order details
- **Frontend Integration**: Ticket reprinting and order tracking

---

### POS and Sales Endpoints

#### 31. Create Sale (POS Transaction)
- **Endpoint**: `POST /sales`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "items": [
      {
        "item_id": "uuid",
        "quantity": number,
        "price": number
      }
    ],
    "payment_method": "cash|card|mobile",
    "total_amount": number
  }
  \`\`\`
- **Response**:
  \`\`\`json
  {
    "id": "uuid",
    "receipt_number": "string",
    "items": [...],
    "total_amount": number,
    "payment_method": "string",
    "cashier_id": "uuid",
    "cashier_name": "string",
    "created_at": "ISO8601 datetime"
  }
  \`\`\`
- **Frontend Integration**: 
  - `components/pos-system.tsx` - `completeSale` function (line ~120)
  - `app/admin/dashboard/page.tsx` - POS tab (line ~150)
  - `app/waiter/dashboard/page.tsx` - POS tab (line ~120)
  - `app/receptionist/dashboard/page.tsx` - POS tab (line ~120)

#### 32. List Sales
- **Endpoint**: `GET /sales`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `cashier_id`: Filter by cashier (optional)
  - `start_date`: Filter by date range start (optional)
  - `end_date`: Filter by date range end (optional)
  - `payment_method`: Filter by payment method (optional)
- **Response**: Array of sale objects
- **Frontend Integration**: Sales reports and analytics pages

#### 33. Get Sale Details / Receipt
- **Endpoint**: `GET /sales/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Response**: Full sale object with items and receipt details
- **Frontend Integration**: Receipt viewing and reprinting functionality

#### 34. Get Sales by User
- **Endpoint**: `GET /sales/user/{user_id}`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `start_date`: Filter by date range start (optional)
  - `end_date`: Filter by date range end (optional)
- **Response**:
  \`\`\`json
  {
    "user_id": "uuid",
    "user_name": "string",
    "total_sales": number,
    "total_revenue": number,
    "sales": [
      {
        "id": "uuid",
        "receipt_number": "string",
        "total_amount": number,
        "payment_method": "string",
        "created_at": "ISO8601 datetime"
      }
    ]
  }
  \`\`\`
- **Frontend Integration**: Staff performance reports and individual sales tracking

#### 35. Get Daily Sales Summary
- **Endpoint**: `GET /sales/summary/daily`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `date`: Specific date (optional, defaults to today)
- **Response**:
  \`\`\`json
  {
    "date": "YYYY-MM-DD",
    "total_sales": number,
    "total_revenue": number,
    "sales_by_payment_method": {
      "cash": number,
      "card": number,
      "mobile": number
    },
    "sales_by_cashier": [
      {
        "cashier_id": "uuid",
        "cashier_name": "string",
        "total_sales": number,
        "total_revenue": number
      }
    ]
  }
  \`\`\`
- **Frontend Integration**: Daily reports and analytics dashboards

---

### Table Management Endpoints

#### 19. List Tables
- **Endpoint**: `GET /tables`
- **Query Parameters**:
  - `status`: Filter by status (optional)
- **Response**: Array of tables
- **Frontend Integration**: `app/receptionist/tables/page.tsx` - `fetchTables` function (line ~50)

#### 20. Update Table Status
- **Endpoint**: `PATCH /tables/{id}/status`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "status": "available|occupied|reserved"
  }
  \`\`\`
- **Response**: Updated table
- **Frontend Integration**: `app/receptionist/tables/page.tsx` - `handleStatusChange` function (line ~80)

#### 21. Create Table
- **Endpoint**: `POST /tables`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "number": number,
    "capacity": number,
    "status": "available"
  }
  \`\`\`
- **Response**: Created table
- **Frontend Integration**: `app/admin/tables/page.tsx` - `handleAddTable` function

#### 22. Update Table
- **Endpoint**: `PUT /tables/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**: Same as create
- **Response**: Updated table
- **Frontend Integration**: `app/admin/tables/page.tsx` - `handleEditTable` function

---

### Reservation Management Endpoints

#### 23. List Reservations
- **Endpoint**: `GET /reservations`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `status`: Filter by status (optional)
  - `date`: Filter by date (optional)
- **Response**: Array of reservations
- **Frontend Integration**: `app/receptionist/reservations/page.tsx` - `fetchReservations` function (line ~60)

#### 24. Create Reservation
- **Endpoint**: `POST /reservations`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "customer_name": "string",
    "customer_phone": "string",
    "customer_email": "string",
    "date": "YYYY-MM-DD",
    "time": "HH:MM",
    "guests": number,
    "notes": "string (optional)"
  }
  \`\`\`
- **Response**: Created reservation
- **Frontend Integration**: `app/receptionist/reservations/page.tsx` - `handleAddReservation` function (line ~100)

#### 25. Update Reservation
- **Endpoint**: `PUT /reservations/{id}`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**: Same as create + status
- **Response**: Updated reservation
- **Frontend Integration**: `app/receptionist/reservations/page.tsx` - `handleEditReservation` function (line ~120)

#### 26. Update Reservation Status
- **Endpoint**: `PATCH /reservations/{id}/status`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "status": "pending|confirmed|seated|cancelled|completed"
  }
  \`\`\`
- **Response**: Updated reservation
- **Frontend Integration**: `app/receptionist/reservations/page.tsx` - `handleStatusChange` function (line ~140)

#### 27. Assign Table to Reservation
- **Endpoint**: `PATCH /reservations/{id}/assign-table`
- **Headers**: `Authorization: Bearer {token}`
- **Request Body**:
  \`\`\`json
  {
    "table_number": number
  }
  \`\`\`
- **Response**: Updated reservation
- **Frontend Integration**: `app/receptionist/reservations/page.tsx` - `handleAssignTable` function (line ~160)

---

### Analytics/Reports Endpoints

#### 28. Get Dashboard Statistics
- **Endpoint**: `GET /analytics/dashboard`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `period`: "today"|"week"|"month" (optional, default: today)
- **Response**:
  \`\`\`json
  {
    "total_revenue": number,
    "total_orders": number,
    "active_tables": number,
    "pending_reservations": number,
    "revenue_by_category": [
      {
        "category": "string",
        "revenue": number
      }
    ],
    "orders_by_status": {
      "pending": number,
      "preparing": number,
      "ready": number,
      "delivered": number
    }
  }
  \`\`\`
- **Frontend Integration**: `app/admin/dashboard/page.tsx` - `fetchDashboardStats` function (line ~50)

#### 29. Get Sales Report
- **Endpoint**: `GET /analytics/sales`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `start_date`: YYYY-MM-DD
  - `end_date`: YYYY-MM-DD
- **Response**:
  \`\`\`json
  {
    "total_revenue": number,
    "total_orders": number,
    "average_order_value": number,
    "daily_breakdown": [
      {
        "date": "YYYY-MM-DD",
        "revenue": number,
        "orders": number
      }
    ],
    "top_items": [
      {
        "item_name": "string",
        "quantity_sold": number,
        "revenue": number
      }
    ]
  }
  \`\`\`
- **Frontend Integration**: `app/admin/reports/page.tsx` - `fetchSalesReport` function (line ~80)

#### 30. Get Staff Performance Report
- **Endpoint**: `GET /analytics/staff`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `shift`: Filter by shift (optional)
  - `start_date`: YYYY-MM-DD (optional)
  - `end_date`: YYYY-MM-DD (optional)
- **Response**:
  \`\`\`json
  {
    "staff_by_shift": {
      "morning": number,
      "afternoon": number,
      "night": number
    },
    "staff_by_role": {
      "admin": number,
      "waiter": number,
      "kitchen": number,
      "receptionist": number
    },
    "shift_details": [
      {
        "shift": "string",
        "roles": {
          "waiter": number,
          "kitchen": number,
          "receptionist": number
        },
        "staff_list": [
          {
            "id": "uuid",
            "username": "string",
            "role": "string"
          }
        ]
      }
    ]
  }
  \`\`\`
- **Frontend Integration**: `app/admin/reports/page.tsx` - Staff Analytics tab (line ~200)

#### 36. Get Sales Analytics
- **Endpoint**: `GET /analytics/sales`
- **Headers**: `Authorization: Bearer {token}`
- **Query Parameters**:
  - `period`: "today"|"week"|"month"|"year" (optional, default: today)
  - `cashier_id`: Filter by specific cashier (optional)
- **Response**:
  \`\`\`json
  {
    "period": "string",
    "total_sales": number,
    "total_revenue": number,
    "average_sale_value": number,
    "sales_by_payment_method": {
      "cash": { "count": number, "revenue": number },
      "card": { "count": number, "revenue": number },
      "mobile": { "count": number, "revenue": number }
    },
    "top_selling_items": [
      {
        "item_id": "uuid",
        "item_name": "string",
        "quantity_sold": number,
        "revenue": number
      }
    ],
    "sales_by_hour": [
      {
        "hour": number,
        "sales_count": number,
        "revenue": number
      }
    ],
    "cashier_performance": [
      {
        "cashier_id": "uuid",
        "cashier_name": "string",
        "total_sales": number,
        "total_revenue": number
      }
    ]
  }
  \`\`\`
- **Frontend Integration**: Sales analytics and reporting dashboards

---

## Frontend Integration Points

### 1. Authentication Context (`lib/auth-context.tsx`)

**Lines to Update**: ~30-80

Replace mock authentication with real API calls:

\`\`\`typescript
// Current: Uses mock data from lib/mock-data.ts
// Update to: Make API calls to Django backend

const login = async (username: string, password: string) => {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  })
  
  if (!response.ok) throw new Error('Login failed')
  
  const data = await response.json()
  localStorage.setItem('token', data.token)
  setUser(data.user)
}
\`\`\`

---

### 2. Staff Management (`app/admin/staff/page.tsx`)

**Lines to Update**: ~80-200

Replace mock data operations with API calls:

\`\`\`typescript
// Fetch staff
const fetchStaff = async () => {
  const token = localStorage.getItem('token')
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff`, {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  const data = await response.json()
  setStaff(data)
}

// Create staff
const handleAddStaff = async (staffData) => {
  const token = localStorage.getItem('token')
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/staff`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(staffData)
  })
  // Handle response and refresh list
}
\`\`\`

**Integration Points**:
- Admin Dashboard: `app/admin/dashboard/page.tsx` - Staff tab (line ~150)

---

### 3. Menu Management (`app/admin/menu/page.tsx`)

**Lines to Update**: ~60-180

Replace mock menu operations with API calls for CRUD operations.

---

### 4. Order Management

**Files to Update**:
- `app/waiter/orders/page.tsx` (lines ~50-150)
- `app/kitchen/dashboard/page.tsx` (lines ~40-100)

Replace mock order operations with API calls.

---

### 5. Table Management (`app/receptionist/tables/page.tsx`)

**Lines to Update**: ~50-120

Replace mock table operations with API calls.

---

### 6. Reservation Management (`app/receptionist/reservations/page.tsx`)

**Lines to Update**: ~60-180

Replace mock reservation operations with API calls.

---

### 7. Reports and Analytics (`app/admin/reports/page.tsx`)

**Files to Update**:
- `app/admin/reports/page.tsx` - Add sales analytics tab
- Create new component: `components/sales-report.tsx`

**Features to Implement**:
- Daily/weekly/monthly sales summaries
- Sales by cashier/user
- Payment method breakdown
- Top-selling items from POS
- Receipt history and reprinting

---

### 8. POS System (`components/pos-system.tsx`)

**Lines to Update**: ~120-250

The POS system now supports two modes:
1. **Direct Sale Mode**: Immediate payment and receipt generation
2. **Order Mode**: Create orders that send tickets to kitchen/bar

**Direct Sale Integration** (lines ~120-150):

\`\`\`typescript
const completeSale = async (paymentMethod: 'cash' | 'card' | 'mobile') => {
  const token = localStorage.getItem('token')
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/sales`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      items: cart.map(item => ({
        item_id: item.itemId,
        quantity: item.quantity,
        price: item.price
      })),
      payment_method: paymentMethod,
      total_amount: calculateTotal()
    })
  })
  
  if (!response.ok) throw new Error('Sale failed')
  
  const sale = await response.json()
  setCurrentSale(sale)
  setShowReceipt(true)
  setCart([])
}
\`\`\`

**Order Creation Integration** (lines ~180-220):

\`\`\`typescript
const createOrder = async () => {
  const token = localStorage.getItem('token')
  
  // Create the order
  const orderResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/orders`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      guest_name: guestName,
      table_number: tableNumber,
      order_type: orderType,
      items: cart.map(item => ({
        item_id: item.itemId,
        quantity: item.quantity,
        price: item.price
      }))
    })
  })
  
  if (!orderResponse.ok) throw new Error('Order creation failed')
  
  const order = await orderResponse.json()
  
  // Create kitchen ticket
  const ticketResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/kitchen-tickets`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      order_id: order.id,
      destination: orderType === 'bar' ? 'bar' : 'kitchen'
    })
  })
  
  if (!ticketResponse.ok) throw new Error('Kitchen ticket creation failed')
  
  const ticket = await ticketResponse.json()
  setCurrentTicket(ticket)
  setShowKitchenTicket(true)
  setCart([])
}
\`\`\`

**Integration Points**:
- Admin Dashboard: `app/admin/dashboard/page.tsx` - POS tab (line ~150)
- Waiter Dashboard: `app/waiter/dashboard/page.tsx` - POS tab (line ~120)
- Receptionist Dashboard: `app/receptionist/dashboard/page.tsx` - POS tab (line ~120)

**Features**:
- Tab-based interface switching between "Direct Sale" and "Create Order" modes
- Direct Sale: Immediate payment processing with receipt generation
- Create Order: Guest information collection, order type selection, kitchen/bar ticket printing
- Kitchen tickets formatted for easy reading by kitchen staff
- Automatic destination routing (bar orders → bar, others → kitchen)
- Print functionality for both receipts and kitchen tickets

---

## Authentication Flow

### Token-Based Authentication (JWT)

1. **Login**: User submits credentials → Django returns JWT token + user object
2. **Store Token**: Frontend stores token in `localStorage`
3. **Authenticated Requests**: Include token in `Authorization` header for all API calls
4. **Token Refresh**: Implement token refresh mechanism (optional but recommended)
5. **Logout**: Clear token from `localStorage`

### Middleware Protection

Django should implement role-based access control:
- **Admin**: Full access to all endpoints
- **Waiter**: Access to orders, menu (read-only), tables (read-only)
- **Kitchen**: Access to orders (read + update status)
- **Receptionist**: Access to reservations, tables

---

## Environment Variables

### Frontend (.env.local)

\`\`\`env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
\`\`\`

### Django Backend

\`\`\`env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/maria_havens_pos

# Security
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# CORS (for Next.js frontend)
CORS_ALLOWED_ORIGINS=http://localhost:3000

# JWT Settings
JWT_SECRET_KEY=your-jwt-secret
JWT_ALGORITHM=HS256
JWT_EXPIRATION_HOURS=24
\`\`\`

---

## Implementation Steps

### Phase 1: Setup Django Project
1. Create Django project and apps (users, menu, orders, tables, reservations, analytics, sales, kitchen_tickets)
2. Define models based on the data models section
3. Create serializers for all models
4. Set up JWT authentication

### Phase 2: Implement Core Endpoints
1. Authentication endpoints (login, logout, me)
2. Staff management endpoints
3. Menu management endpoints
4. Order management endpoints
5. Kitchen ticket endpoints

### Phase 3: Implement Additional Features
1. Table management endpoints
2. Reservation management endpoints
3. Analytics/reports endpoints
4. POS and sales endpoints
5. Kitchen ticket status tracking

### Phase 4: Frontend Integration
1. Create API utility functions (`lib/api.ts`)
2. Update auth context to use real API
3. Update all pages to use API calls instead of mock data
4. Integrate POS system with backend (both sale and order modes)
5. Add error handling and loading states
6. Test all functionality
7. Test kitchen ticket printing and order flow
8. **Test responsive design across all devices**

### Phase 5: Testing & Deployment
1. Test all API endpoints
2. Test frontend integration
3. Test POS transactions and receipt generation
4. Test order creation and kitchen ticket printing
5. Test kitchen workflow (order → ticket → status updates)
6. **Test responsive layouts on mobile, tablet, and desktop**
7. **Test touch interactions on mobile devices**
8. Add proper error handling
9. Deploy Django backend
10. Update frontend environment variables
11. Deploy frontend

---

## Notes

- All datetime fields should be in ISO 8601 format
- All IDs should be UUIDs
- Implement proper error handling with appropriate HTTP status codes
- Add pagination for list endpoints (recommended for orders, reservations, sales, kitchen tickets)
- Implement rate limiting on Django backend
- Add request validation using Django REST Framework serializers
- Consider implementing WebSocket for real-time order updates and kitchen ticket notifications
- Receipt numbers should be unique and auto-generated (format: RCP-{timestamp}-{random})
- Ticket numbers should be unique and auto-generated (format: TKT-{timestamp}-{random})
- POS transactions should update inventory stock levels
- Implement receipt reprinting functionality
- Implement kitchen ticket reprinting functionality
- Track sales by shift for better analytics
- Kitchen tickets should be optimized for thermal printers (if applicable)
- Orders created through POS should automatically generate kitchen tickets
- Kitchen staff should be able to mark tickets as completed
- Consider adding ticket completion time tracking for kitchen performance metrics
- **The POS system is fully responsive and works on mobile, tablet, and desktop devices**
- **Mobile users access the cart via a floating button that opens a slide-in sheet**
- **Desktop users see a fixed cart sidebar for quick access**
- **All touch targets meet minimum size requirements for mobile usability**
- **Test the application on real devices, not just browser dev tools**

---

## Support

For questions or issues with the frontend integration, refer to:
- Type definitions: `lib/types.ts`
- Mock data structure: `lib/mock-data.ts`
- Component implementations in respective role directories
- POS System component: `components/pos-system.tsx`
- Responsive design patterns: Tailwind CSS documentation
