# Webstore Backend API Routes

Base URL: `http://localhost:3000` (or your configured PORT)

## Authentication Routes (`/auth`)

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | `/auth/register` | No | Register a new user |
| POST | `/auth/login` | No | Login user (returns JWT token) |
| GET | `/auth/me` | Yes | Get current user profile |
| POST | `/auth/logout` | Yes | Logout user |

**Request Body Examples:**

**Register:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "simple" // optional: "simple", "advanced", "admin"
}
```

**Login:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## Product Routes (`/products`)

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| GET | `/products` | No | - | Get all products (with relations) |
| GET | `/products/search` | No | - | Search products with filters |
| GET | `/products/filter` | No | - | Filter products |
| GET | `/products/sort` | No | - | Sort products |
| GET | `/products/:id` | No | - | Get product by ID |
| GET | `/products/:id/quantity` | No | - | Get product quantity info |
| POST | `/products` | Yes | admin, advanced | Create new product |
| PUT | `/products/:id` | Yes | admin, advanced | Update product |
| DELETE | `/products/:id` | Yes | admin | Delete product |
| POST | `/products/:id/discount` | Yes | admin | Apply discount to product |

**Query Parameters for `/products/search`:**
- `category` - Filter by category name
- `gender` - Filter by gender name
- `brand` - Filter by brand name
- `price_min` - Minimum price
- `price_max` - Maximum price
- `size` - Filter by size name
- `color` - Filter by color name
- `availability` - "in_stock" or "out_of_stock"

**Query Parameters for `/products/filter`:**
- `category`, `brand`, `size`, `color`, `gender`
- `minPrice`, `maxPrice`

**Query Parameters for `/products/sort`:**
- `by` - Field to sort by: "price", "name", "quantity"
- `order` - "ASC" or "DESC" (default: "ASC")

**Request Body for Create/Update Product:**
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "quantity": 100,
  "categoryId": 1,
  "brandId": 1,
  "sizeId": 1,
  "colorId": 1,
  "genderId": 1
}
```

**Request Body for Apply Discount:**
```json
{
  "percent": 10,
  "startDate": "2024-01-01",
  "endDate": "2024-12-31"
}
```

---

## Order Routes (`/orders`)

| Method | Endpoint | Auth Required | Role Required | Description |
|--------|----------|---------------|---------------|-------------|
| POST | `/orders` | Yes | - | Create new order |
| GET | `/orders` | Yes | admin, advanced | Get all orders (admin/advanced only) |
| GET | `/orders/my` | Yes | - | Get current user's orders |
| GET | `/orders/:id` | Yes | - | Get order by ID (own orders or admin) |
| PUT | `/orders/:id/status` | Yes | admin, advanced | Update order status |
| DELETE | `/orders/:id` | Yes | admin | Delete order |

**Request Body for Create Order:**
```json
{
  "client": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "address": "123 Main St"
  },
  "items": [
    {
      "productId": 1,
      "quantity": 2,
      "price": 99.99
    }
  ],
  "total_price": 199.98
}
```

**Request Body for Update Order Status:**
```json
{
  "status": "confirmed" // "pending", "confirmed", "cancelled", "rejected"
}
```

**Note:** Stock is automatically reduced when order is created. If order is cancelled/rejected, stock is restored.

---

## Admin Routes (`/admin`)

**All admin routes require authentication and admin role.**

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/categories` | Get all categories |
| POST | `/admin/categories` | Create category |
| PUT | `/admin/categories/:id` | Update category |
| DELETE | `/admin/categories/:id` | Delete category |

**Request Body:**
```json
{
  "name": "Category Name"
}
```

### Brands

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/brands` | Get all brands |
| POST | `/admin/brands` | Create brand |
| PUT | `/admin/brands/:id` | Update brand |
| DELETE | `/admin/brands/:id` | Delete brand |

**Request Body:**
```json
{
  "name": "Brand Name"
}
```

### Sizes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/sizes` | Get all sizes |
| POST | `/admin/sizes` | Create size |
| PUT | `/admin/sizes/:id` | Update size |
| DELETE | `/admin/sizes/:id` | Delete size |

**Request Body:**
```json
{
  "name": "M" // S, M, L, XL, etc.
}
```

### Colors

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/colors` | Get all colors |
| POST | `/admin/colors` | Create color |
| PUT | `/admin/colors/:id` | Update color |
| DELETE | `/admin/colors/:id` | Delete color |

**Request Body:**
```json
{
  "name": "Red"
}
```

### Genders

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/genders` | Get all genders |
| POST | `/admin/genders` | Create gender |
| PUT | `/admin/genders/:id` | Update gender |
| DELETE | `/admin/genders/:id` | Delete gender |

**Request Body:**
```json
{
  "name": "Men" // Men, Women, Children, etc.
}
```

---

## Report Routes (`/reports`)

**All report routes require authentication and admin/advanced role.**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/reports/sales/daily` | Get daily earnings report |
| GET | `/reports/sales/monthly` | Get monthly earnings report |
| GET | `/reports/top-products` | Get top selling products |

---

## Authentication Header

For protected routes, include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

**Example using fetch:**
```javascript
fetch('http://localhost:3000/orders/my', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
```

---

## User Roles

- **simple** - Regular user (default)
- **advanced** - Advanced user (can create products, view reports)
- **admin** - Administrator (full access)

---

## Response Format

**Success Response:**
```json
{
  "id": 1,
  "name": "Product Name",
  ...
}
```

**Error Response:**
```json
{
  "error": "Error message",
  "message": "Detailed error message"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

