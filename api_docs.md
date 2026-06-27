# Make My Property - API Documentation (Ultimate Reference)

This document is the single source of truth for all API endpoints in the Make My Property backend. It focuses on the specific **request payloads** required for every operation.

---

## 🔑 Authentication & Users (`/api/auth`)

### 1. Register User
`POST /api/auth/register` (JSON)
- `name`: string (Full name)
- `email`: string (Unique)
- `phone`: string (Optional)
- `password`: string
- `role`: string (buyer/vendor/sales/admin/delivery)
- `linked_id`: int (Optional, for vendor/sales members)

### 2. Login
`POST /api/auth/login` (JSON)
- `email`: string (Optional*)
- `phone`: string (Optional*)
- `password`: string
- *Either email or phone is required.

### 3. Update FCM Token
`PATCH /api/auth/update-fcm/{user_id}` (JSON)
- `fcm_token`: string

### 4. OTP Workflow
- `POST /api/auth/otp/request`: `{ "phone": "string" }`
- `POST /api/auth/otp/verify`: `{ "phone": "string", "otp": "string", "name": "string" }`

---

## 🏢 Vendors (`/api/vendors`)

### 1. Create Vendor
`POST /api/vendors/` (Multipart Form Data)
- `name`: string
- `phone`: string
- `email`: string
- `password`: string (Optional)
- `business_name`: string
- `address`, `city`: string
- `gst_number`, `aadhaar_number`, `pan_number`: string
- `category_id`: int
- `has_delivery`: bool (as string "true"/"false")
- `latitude`, `longitude`: float
- `avatar`, `shop_image`: File uploads

### 2. Update Vendor
`PUT /api/vendors/{vendor_id}` (Multipart Form Data)
- Same fields as Create Vendor.

### 3. Approve/Reject
`PATCH /api/vendors/{vendor_id}/approve` (JSON)
- `action`: string ("approve" / "reject")
- `note`: string (Optional)

---

## 👥 Sales Team (`/api/sales-team`)

### 1. Add/Update Member
`POST /api/sales-team/` | `PUT /api/sales-team/` (Multipart Form Data)
- `name`, `phone`, `email`, `password`: string
- `role`, `zone`, `status`: string
- `monthly_target`: string
- `can_add_vendors`, etc.: bool
- `avatar`: File upload

### 2. Update Status
`PATCH /api/sales-team/{id}/status` (JSON)
- `status`: string ("Active" / "Inactive")

---

## 🔩 Materials (`/api/materials`)

### 1. Create/Update Material
`POST /api/materials/` | `PUT /api/materials/{id}` (Multipart Form Data)
- `business_name`, `business_description`: string
- `category_id`, `brand_id`, `sub_brand_id`: int
- `vendor_id`: int
- `price`, `offer_percent`, `unit`, `stock_qty`: string
- `image`: File upload

### 2. Bulk Create
`POST /api/materials/bulk` (JSON)
- `items`: array of material objects (keys same as above)

---

## 🛠️ Services (`/api/services`)

### 1. Create Service
`POST /api/services/` (Multipart Form Data)
- `name`, `description`, `category`: string
- `vendor_id`: int
- `price`, `price_unit`: string
- `variants_json`: string (e.g. `"[{\"name\": \"V1\", \"price\": 100}]"`)
- `image`: File upload

---

## 🛒 Orders (`/api/orders`)

### 1. Create Order
`POST /api/orders/` (JSON)
- `order_type`: string ("material" / "service")
- `item_id`: int
- `buyer_id`, `vendor_id`: int
- `quantity`: int
- `delivery_address`, `delivery_city`: string
- `latitude`, `longitude`: float
- `notes`: string

### 2. Calculate Cart
`POST /api/orders/calculate-cart` (JSON)
- `items`: array (e.g. `[{ "item_id": 1, "order_type": "material", "quantity": 1 }]`)
- `latitude`, `longitude`: float

### 3. Update Status
`PATCH /api/orders/{order_id}/status` (JSON)
- `status`: string (placed/confirmed/out_for_delivery/delivered/cancelled)

### 4. Skip/Assign Delivery
- `PATCH /api/orders/{id}/assign-delivery`: `{ "delivery_boy_id": int }`
- `POST /api/orders/{id}/skip-delivery`: `{ "delivery_boy_id": int }`

---

## 🚚 Delivery Boys (`/api/orders`)

### 1. Create/Update Delivery Boy
`POST /api/orders/delivery-boys` | `PATCH /api/orders/delivery-boys/{id}` (JSON)
- `name`, `phone`, `password`: string
- `vehicle_type`, `vehicle_number`: string
- `fcm_token`: string (Update only)

### 2. Status Update
`PATCH /api/orders/delivery-boys/{id}/status` (JSON)
- `status`: string ("available" / "offline")

---

## 📑 Excel & Sync (`/api/excel`)

- `POST /api/excel/sync-master`: File Upload (Category/Brand sync)
- `POST /api/excel/sync-master-services`: File Upload (Service sync)
- `POST /api/excel/upload`: File Upload + `vendor_id`: int, `added_by_id`: int
- `POST /api/excel/upload-services`: File Upload + `vendor_id`: int, `added_by_id`: int

---

## 📦 Inventory (`/api/inventory`)

### 1. Log Transaction
`POST /api/inventory/transactions/log` (JSON)
- `material_id`: int
- `transaction_type`: string
- `qty_in`, `qty_out`: int
- `unit_cost`: float
- `reference_type`, `reference_id`: any

### 2. Low Stock Alerts
- `POST /api/inventory/alerts/check`: (No payload)
- `POST /api/inventory/alerts/{id}/acknowledge`: `{ "user_id": int }`

### 3. Purchase Orders & Suppliers
- `POST /api/inventory/suppliers`: `{ "business_name": "string", ... }`
- `POST /api/inventory/purchase-orders`: `{ "supplier_id": int, "vendor_id": int, "items": array }`
- `POST /api/inventory/purchase-orders/{id}/approve`: `{ "approved_by": int }`
- `POST /api/inventory/purchase-orders/{id}/receive`: `{ "items": array, "received_by": int, ... }`

### 4. Returns
- `POST /api/inventory/returns/request`: `{ "order_id": int, "buyer_id": int, "items": array, ... }`
- `POST /api/inventory/returns/{id}/review`: `{ "action": "approve"|"reject", ... }`
- `POST /api/inventory/returns/{id}/complete`: `{ "disposition": "Restock"|"Damage" }`

---

## 🔔 Notifications & Settings

- `POST /api/notifications/`: `{ "title": "string", "message": "string", "buyer_id": int }`
- `POST /api/settings/`: `{ "key": "string", "value": any }`

---

## 📍 Live Tracking (WebSocket)
`WS /ws/tracking/{boy_id}`
- Send JSON: `{ "lat": float, "lng": float }`

---

> [!NOTE]
> All endpoints return JSON responses with a `status: "success"` or `status: "error"` where applicable.
