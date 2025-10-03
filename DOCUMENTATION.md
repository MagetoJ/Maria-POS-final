# Maria Havens POS System - Backend Development Documentation

## Overview
This document provides comprehensive specifications for developing the Django backend API for the Maria Havens POS (Point of Sale) system. The frontend has been built with Next.js and React, implementing all required pages and custom hooks that connect to the API endpoints specified below.

## System Architecture

### Technology Stack
- **Frontend**: Next.js 14+ with React, TypeScript, Tailwind CSS v4
- **Backend**: Django (to be implemented)
- **Authentication**: JWT-based authentication
- **Database**: PostgreSQL (recommended) or MySQL

### User Roles
The system supports five distinct user roles with specific permissions:
1. **Admin** - Full system access, reports, inventory management, staff management
2. **Waiter** - Order management, performance tracking
3. **Kitchen** - Inventory/stock updates
4. **Guest** - Menu viewing, order placement, order history
5. **Receptionist** - Guest check-in/out, drink sales, performance tracking

## API Endpoints Specification

### Base URL
\`\`\`
http://localhost:8000
\`\`\`
Configure via environment variable: `NEXT_PUBLIC_API_BASE_URL`

### Authentication Endpoints

#### POST /api/auth/login/
**Purpose**: User authentication
**Request Body**:
\`\`\`json
{
  "email": "string",
  "password": "string"
}
\`\`\`
**Response**:
\`\`\`json
{
  "token": "string (JWT)",
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "admin|waiter|kitchen|guest|receptionist",
    "createdAt": "ISO 8601 datetime",
    "updatedAt": "ISO 8601 datetime"
  }
}
\`\`\`

#### POST /api/auth/logout/
**Purpose**: User logout
**Headers**: `Authorization: Bearer {token}`
**Response**: 204 No Content

#### POST /api/auth/refresh/
**Purpose**: Refresh JWT token
**Request Body**:
\`\`\`json
{
  "token": "string (current JWT)"
}
\`\`\`
**Response**:
\`\`\`json
{
  "token": "string (new JWT)"
}
\`\`\`

#### GET /api/auth/me/
**Purpose**: Get current user information
**Headers**: `Authorization: Bearer {token}`
**Response**: User object (same as login response)

---

## Admin Endpoints

### GET /api/admin/reports/financial/
**Purpose**: Retrieve financial reports and analytics
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `period` (optional): "today", "week", "month", "year"
- `start_date` (optional): ISO 8601 date
- `end_date` (optional): ISO 8601 date

**Response**:
\`\`\`json
{
  "totalRevenue": "number",
  "totalOrders": "number",
  "averageOrderValue": "number",
  "revenueByCategory": {
    "food": "number",
    "drinks": "number",
    "room_service": "number"
  },
  "revenueByDay": [
    {
      "date": "ISO 8601 date",
      "revenue": "number"
    }
  ],
  "period": "string"
}
\`\`\`

### GET /api/admin/status/checked-in/
**Purpose**: Get list of checked-in and checked-out guests
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `status` (optional): "checked-in", "checked-out", "reserved"

**Response**:
\`\`\`json
[
  {
    "id": "string",
    "name": "string",
    "email": "string",
    "phone": "string",
    "roomId": "string (optional)",
    "checkInDate": "ISO 8601 datetime (optional)",
    "checkOutDate": "ISO 8601 datetime (optional)",
    "status": "checked-in|checked-out|reserved",
    "createdAt": "ISO 8601 datetime",
    "updatedAt": "ISO 8601 datetime"
  }
]
\`\`\`

### GET /api/admin/inventory/items/
**Purpose**: Get all inventory items
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `category` (optional): Filter by category
- `available` (optional): true/false

**Response**:
\`\`\`json
[
  {
    "id": "string",
    "name": "string",
    "description": "string",
    "price": "number",
    "category": "string",
    "stock": "number",
    "imageUrl": "string (optional)",
    "isAvailable": "boolean",
    "createdAt": "ISO 8601 datetime",
    "updatedAt": "ISO 8601 datetime"
  }
]
\`\`\`

### POST /api/admin/inventory/items/
**Purpose**: Create a new inventory item
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "name": "string",
  "description": "string",
  "price": "number",
  "category": "string",
  "stock": "number",
  "imageUrl": "string (optional)",
  "isAvailable": "boolean"
}
\`\`\`
**Response**: Item object (same structure as GET response)

### PUT /api/admin/inventory/items/{id}/
**Purpose**: Update an existing item
**Headers**: `Authorization: Bearer {token}`
**Request Body**: Same as POST (all fields optional for partial update)
**Response**: Updated item object

### PATCH /api/admin/inventory/items/{id}/
**Purpose**: Partially update an item
**Headers**: `Authorization: Bearer {token}`
**Request Body**: Any subset of item fields
**Response**: Updated item object

### DELETE /api/admin/inventory/items/{id}/
**Purpose**: Delete an item
**Headers**: `Authorization: Bearer {token}`
**Response**: 204 No Content

### GET /api/admin/rooms/
**Purpose**: Get all rooms
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `status` (optional): "available", "occupied", "maintenance"

**Response**:
\`\`\`json
[
  {
    "id": "string",
    "roomNumber": "string",
    "roomType": "string",
    "status": "available|occupied|maintenance",
    "pricePerNight": "number",
    "guestId": "string (optional)",
    "createdAt": "ISO 8601 datetime",
    "updatedAt": "ISO 8601 datetime"
  }
]
\`\`\`

### POST /api/admin/rooms/
**Purpose**: Create a new room
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "roomNumber": "string",
  "roomType": "string",
  "pricePerNight": "number",
  "status": "available|occupied|maintenance"
}
\`\`\`
**Response**: Room object

### PUT /api/admin/rooms/{id}/
**Purpose**: Update a room
**Headers**: `Authorization: Bearer {token}`
**Request Body**: Same as POST
**Response**: Updated room object

### DELETE /api/admin/rooms/{id}/
**Purpose**: Delete a room
**Headers**: `Authorization: Bearer {token}`
**Response**: 204 No Content

### GET /api/admin/performance/{user_id}/
**Purpose**: Get staff performance metrics
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `period` (optional): "today", "week", "month", "year"

**Response**:
\`\`\`json
{
  "userId": "string",
  "userName": "string",
  "totalOrders": "number",
  "totalRevenue": "number",
  "averageOrderValue": "number",
  "rating": "number (0-5)",
  "period": "string"
}
\`\`\`

### GET /api/admin/products/top-selling/
**Purpose**: Get top-selling products
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `limit` (optional): Number of products to return (default: 10)
- `period` (optional): "today", "week", "month", "year"

**Response**:
\`\`\`json
[
  {
    "itemId": "string",
    "itemName": "string",
    "totalSold": "number",
    "revenue": "number",
    "category": "string"
  }
]
\`\`\`

### POST /api/admin/guests/check-in-out/
**Purpose**: Check in or check out a guest
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "guestId": "string (optional, for check-out)",
  "name": "string (required for check-in)",
  "email": "string (required for check-in)",
  "phone": "string (required for check-in)",
  "roomId": "string (required for check-in)",
  "action": "check-in|check-out"
}
\`\`\`
**Response**: Guest object

### PATCH /api/admin/users/{user_id}/password/
**Purpose**: Change user password
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "newPassword": "string"
}
\`\`\`
**Response**: 200 OK with success message

### GET /api/admin/notifications/
**Purpose**: Get admin notifications
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `unread` (optional): true/false

**Response**:
\`\`\`json
[
  {
    "id": "string",
    "title": "string",
    "message": "string",
    "type": "info|warning|error|success",
    "isRead": "boolean",
    "createdAt": "ISO 8601 datetime"
  }
]
\`\`\`

### GET /api/admin/inventory/remaining/
**Purpose**: Track inventory levels and low stock alerts
**Headers**: `Authorization: Bearer {token}`
**Response**:
\`\`\`json
[
  {
    "id": "string",
    "itemId": "string",
    "itemName": "string",
    "currentStock": "number",
    "minimumStock": "number",
    "unit": "string",
    "lastRestocked": "ISO 8601 datetime"
  }
]
\`\`\`

---

## Waiter Endpoints

### GET /api/waiter/orders/
**Purpose**: Get waiter's orders
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `status` (optional): Filter by order status

**Response**:
\`\`\`json
[
  {
    "id": "string",
    "orderNumber": "string",
    "guestId": "string (optional)",
    "waiterId": "string",
    "items": [
      {
        "itemId": "string",
        "itemName": "string",
        "quantity": "number",
        "price": "number",
        "subtotal": "number"
      }
    ],
    "totalAmount": "number",
    "status": "pending|preparing|ready|delivered|cancelled",
    "orderType": "dine-in|room-service|bar",
    "createdAt": "ISO 8601 datetime",
    "updatedAt": "ISO 8601 datetime"
  }
]
\`\`\`

### POST /api/waiter/orders/
**Purpose**: Place a new order
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "guestId": "string (optional)",
  "items": [
    {
      "itemId": "string",
      "quantity": "number"
    }
  ],
  "orderType": "dine-in|room-service|bar"
}
\`\`\`
**Response**: Order object

### GET /api/waiter/performance/
**Purpose**: Get waiter's performance metrics
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `period` (optional): "today", "week", "month", "year"

**Response**:
\`\`\`json
{
  "userId": "string",
  "userName": "string",
  "totalOrders": "number",
  "totalRevenue": "number",
  "averageOrderValue": "number",
  "rating": "number (0-5)",
  "period": "string"
}
\`\`\`

### GET /api/waiter/orders/{id}/receipt/
**Purpose**: Generate and retrieve order receipt
**Headers**: `Authorization: Bearer {token}`
**Response**: PDF file (Content-Type: application/pdf) or JSON with receipt data

---

## Kitchen Endpoints

### PATCH /api/kitchen/inventory/stock/{item_id}/
**Purpose**: Update stock level for an item
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "currentStock": "number",
  "unit": "string (optional)"
}
\`\`\`
**Response**:
\`\`\`json
{
  "id": "string",
  "itemId": "string",
  "itemName": "string",
  "currentStock": "number",
  "minimumStock": "number",
  "unit": "string",
  "lastRestocked": "ISO 8601 datetime"
}
\`\`\`

---

## Guest Endpoints

### POST /api/guest/orders/
**Purpose**: Place an order as a guest
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "items": [
    {
      "itemId": "string",
      "quantity": "number"
    }
  ],
  "orderType": "room-service",
  "specialInstructions": "string (optional)"
}
\`\`\`
**Response**: Order object

### GET /api/guest/orders-services/
**Purpose**: View guest's order history
**Headers**: `Authorization: Bearer {token}`
**Response**: Array of order objects (same structure as waiter orders)

### GET /api/guest/hotel-menu/
**Purpose**: Get available menu items for guests
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `category` (optional): Filter by category

**Response**: Array of item objects (same structure as admin inventory items, only available items)

---

## Receptionist Endpoints

### POST /api/receptionist/sales/drinks/
**Purpose**: Record a drink sale
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "items": [
    {
      "itemId": "string",
      "quantity": "number"
    }
  ],
  "guestId": "string (optional)",
  "paymentMethod": "cash|card|room-charge"
}
\`\`\`
**Response**: Order/Sale object

### POST /api/receptionist/guests/check-in-out/
**Purpose**: Check in or check out a guest
**Headers**: `Authorization: Bearer {token}`
**Request Body**: Same as admin check-in-out endpoint
**Response**: Guest object

### PATCH /api/receptionist/guests/check-in-out/
**Purpose**: Update guest check-in/out status
**Headers**: `Authorization: Bearer {token}`
**Request Body**:
\`\`\`json
{
  "guestId": "string",
  "action": "check-out",
  "checkOutDate": "ISO 8601 datetime (optional)"
}
\`\`\`
**Response**: Updated guest object

### GET /api/receptionist/performance/
**Purpose**: Get receptionist's performance metrics
**Headers**: `Authorization: Bearer {token}`
**Query Parameters**:
- `period` (optional): "today", "week", "month", "year"

**Response**: Same structure as waiter performance

---

## Error Handling

All endpoints should return appropriate HTTP status codes and error messages:

### Success Codes
- `200 OK` - Successful GET, PUT, PATCH requests
- `201 Created` - Successful POST requests
- `204 No Content` - Successful DELETE requests

### Error Codes
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Missing or invalid authentication token
- `403 Forbidden` - User doesn't have permission for this action
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., duplicate entry)
- `500 Internal Server Error` - Server error

### Error Response Format
\`\`\`json
{
  "error": {
    "code": "string",
    "message": "string",
    "details": "object (optional)"
  }
}
\`\`\`

---

## Authentication & Authorization

### JWT Token Structure
- Include user ID, role, and expiration in JWT payload
- Token expiration: 24 hours (configurable)
- Refresh token expiration: 7 days (configurable)

### Role-Based Access Control (RBAC)
Implement middleware to check user roles for each endpoint:

| Endpoint Pattern | Allowed Roles |
|-----------------|---------------|
| /api/admin/* | admin |
| /api/waiter/* | waiter, admin |
| /api/kitchen/* | kitchen, admin |
| /api/guest/* | guest, admin |
| /api/receptionist/* | receptionist, admin |

---

## Database Schema Recommendations

### Users Table
- id (UUID, Primary Key)
- email (String, Unique)
- password (Hashed String)
- name (String)
- role (Enum: admin, waiter, kitchen, guest, receptionist)
- created_at (Timestamp)
- updated_at (Timestamp)

### Items Table
- id (UUID, Primary Key)
- name (String)
- description (Text)
- price (Decimal)
- category (String)
- stock (Integer)
- image_url (String, Nullable)
- is_available (Boolean)
- created_at (Timestamp)
- updated_at (Timestamp)

### Rooms Table
- id (UUID, Primary Key)
- room_number (String, Unique)
- room_type (String)
- status (Enum: available, occupied, maintenance)
- price_per_night (Decimal)
- guest_id (UUID, Foreign Key, Nullable)
- created_at (Timestamp)
- updated_at (Timestamp)

### Guests Table
- id (UUID, Primary Key)
- name (String)
- email (String)
- phone (String)
- room_id (UUID, Foreign Key, Nullable)
- check_in_date (Timestamp, Nullable)
- check_out_date (Timestamp, Nullable)
- status (Enum: checked-in, checked-out, reserved)
- created_at (Timestamp)
- updated_at (Timestamp)

### Orders Table
- id (UUID, Primary Key)
- order_number (String, Unique)
- guest_id (UUID, Foreign Key, Nullable)
- waiter_id (UUID, Foreign Key, Nullable)
- receptionist_id (UUID, Foreign Key, Nullable)
- total_amount (Decimal)
- status (Enum: pending, preparing, ready, delivered, cancelled)
- order_type (Enum: dine-in, room-service, bar)
- special_instructions (Text, Nullable)
- created_at (Timestamp)
- updated_at (Timestamp)

### Order Items Table
- id (UUID, Primary Key)
- order_id (UUID, Foreign Key)
- item_id (UUID, Foreign Key)
- quantity (Integer)
- price (Decimal)
- subtotal (Decimal)
- created_at (Timestamp)

### Inventory Tracking Table
- id (UUID, Primary Key)
- item_id (UUID, Foreign Key)
- current_stock (Integer)
- minimum_stock (Integer)
- unit (String)
- last_restocked (Timestamp)
- created_at (Timestamp)
- updated_at (Timestamp)

### Notifications Table
- id (UUID, Primary Key)
- user_id (UUID, Foreign Key)
- title (String)
- message (Text)
- type (Enum: info, warning, error, success)
- is_read (Boolean)
- created_at (Timestamp)

---

## Environment Variables

The frontend expects the following environment variable:

\`\`\`
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
\`\`\`

For production, update to your production API URL.

---

## CORS Configuration

The Django backend must allow requests from the frontend origin. Configure CORS to allow:
- Origin: Frontend URL (e.g., http://localhost:3000 for development)
- Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS
- Headers: Content-Type, Authorization
- Credentials: true (for cookie-based sessions if needed)

---

## Testing Recommendations

### Unit Tests
- Test all model validations
- Test authentication and authorization logic
- Test business logic in views/serializers

### Integration Tests
- Test all API endpoints with various scenarios
- Test role-based access control
- Test error handling

### Test Data
Create fixtures or factories for:
- Users with different roles
- Sample menu items
- Sample rooms
- Sample orders

---

## Security Considerations

1. **Password Security**
   - Use Django's built-in password hashing (PBKDF2)
   - Enforce strong password requirements
   - Implement password reset functionality

2. **SQL Injection Prevention**
   - Use Django ORM (avoids raw SQL)
   - Validate and sanitize all inputs

3. **XSS Prevention**
   - Django templates auto-escape by default
   - Validate JSON responses

4. **CSRF Protection**
   - Use Django's CSRF middleware
   - Exempt API endpoints using JWT (stateless)

5. **Rate Limiting**
   - Implement rate limiting on authentication endpoints
   - Consider rate limiting on resource-intensive endpoints

6. **Data Validation**
   - Use Django REST Framework serializers
   - Validate all input data
   - Return appropriate error messages

---

## Performance Optimization

1. **Database Indexing**
   - Index foreign keys
   - Index frequently queried fields (email, order_number, room_number)

2. **Query Optimization**
   - Use select_related() and prefetch_related() for related objects
   - Implement pagination for list endpoints

3. **Caching**
   - Cache frequently accessed data (menu items, room availability)
   - Use Redis for session storage and caching

4. **API Response Optimization**
   - Implement field filtering (allow clients to request specific fields)
   - Use compression for large responses

---

## Deployment Checklist

- [ ] Set DEBUG=False in production
- [ ] Configure allowed hosts
- [ ] Set up proper database (PostgreSQL recommended)
- [ ] Configure static files serving
- [ ] Set up HTTPS/SSL
- [ ] Configure environment variables securely
- [ ] Set up logging and monitoring
- [ ] Implement database backups
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Run security checks (Django's check --deploy)

---

## API Versioning

Consider implementing API versioning for future updates:
- URL versioning: `/api/v1/...`
- Header versioning: `Accept: application/vnd.mariahavens.v1+json`

---

## Additional Features to Consider

1. **Real-time Updates**
   - Implement WebSocket support for real-time order status updates
   - Use Django Channels for WebSocket support

2. **File Uploads**
   - Support image uploads for menu items
   - Implement proper file storage (local or cloud storage like S3)

3. **Reporting**
   - Generate PDF reports for financial data
   - Export data to CSV/Excel

4. **Email Notifications**
   - Send order confirmations to guests
   - Send low stock alerts to admin
   - Send performance reports to staff

5. **Payment Integration**
   - Integrate payment gateway for online payments
   - Support multiple payment methods

---

## Frontend Integration Notes

The frontend application includes:
- Complete authentication flow with JWT token management
- Role-based routing and access control
- Custom hooks for all API endpoints
- Yellow and black themed UI matching POS requirements
- Responsive design for all screen sizes
- Real-time notifications system
- Comprehensive error handling

All API calls are made using the custom `useApi` hook which:
- Automatically includes JWT token in headers
- Handles loading and error states
- Provides consistent error handling
- Supports all HTTP methods (GET, POST, PUT, PATCH, DELETE)

---

## Support and Maintenance

### Logging
Implement comprehensive logging:
- API request/response logging
- Error logging with stack traces
- User action logging (audit trail)
- Performance metrics logging

### Monitoring
Set up monitoring for:
- API response times
- Error rates
- Database query performance
- Server resource usage

### Documentation
Maintain:
- API documentation (consider using Swagger/OpenAPI)
- Database schema documentation
- Deployment documentation
- Troubleshooting guides

---

## Conclusion

This documentation provides a complete specification for building the Django backend for the Maria Havens POS system. The frontend is fully implemented and ready to integrate with the backend once the API endpoints are developed according to these specifications.

**Key Points:**
- All endpoints are designed to work seamlessly with the existing frontend hooks
- Authentication uses JWT tokens stored in localStorage
- Role-based access control is enforced on both frontend and backend
- The system is designed to be accessible from any network (no metered network restrictions)
- No mock data is used - all data comes from the backend API

For questions or clarifications, refer to the frontend code in the respective hook files (`hooks/admin-hooks.ts`, `hooks/waiter-hooks.ts`, etc.) which show exactly how the API is being called.
