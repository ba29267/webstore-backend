# Webstore Backend API

A RESTful API backend for an e-commerce webstore built with Node.js, Express, and Sequelize (MySQL).

## Features

- 🔐 User authentication and authorization (JWT-based)
- 👥 Role-based access control (simple, advanced, admin)
- 📦 Product management with categories, brands, sizes, colors, and genders
- 🛒 Order management with automatic stock updates
- 💰 Discount system with date-based activation
- 📊 Sales reports and analytics
- 🔍 Advanced product search and filtering

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **npm** (v6 or higher) or **yarn**
- **MySQL** (v5.7 or higher) or **MariaDB** (v10.3 or higher)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd webstore-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory with the following variables:
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=webstore_db

   # Server Configuration
   PORT=3000

   # JWT Secret (use a strong random string)
   JWT_SECRET=your_super_secret_jwt_key_here
   ```

   **Important:** 
   - Replace `your_password` with your MySQL root password
   - Replace `your_super_secret_jwt_key_here` with a strong random string (you can generate one using: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)

## Database Setup

1. **Create the database**
   
   Connect to MySQL and create the database:
   ```sql
   CREATE DATABASE webstore_db;
   ```

2. **Database tables will be created automatically**
   
   The application uses Sequelize's `sync({ alter: true })` which automatically creates/updates tables based on your models when the server starts. No manual migration needed!

   **Note:** The `alter: true` option will modify existing tables to match your models. For production, consider using migrations instead.

## Running the Project

### Development Mode

Run the server with auto-reload using nodemon:
```bash
npm run dev
```

### Production Mode

Run the server normally:
```bash
npm start
```

The server will start on `http://localhost:3000` (or the PORT specified in your `.env` file).

You should see:
```
Database connected & tables synced.
Server running on port 3000
```

## API Documentation

For complete API documentation, see [API_ROUTES.md](./API_ROUTES.md)

### Quick Start - Testing the API

1. **Register a new user**
   ```bash
   POST http://localhost:3000/auth/register
   Content-Type: application/json
   
   {
     "name": "John Doe",
     "email": "john@example.com",
     "password": "password123",
     "role": "admin"
   }
   ```

2. **Login to get JWT token**
   ```bash
   POST http://localhost:3000/auth/login
   Content-Type: application/json
   
   {
     "email": "john@example.com",
     "password": "password123"
   }
   ```

3. **Use the token for authenticated requests**
   ```bash
   GET http://localhost:3000/products
   Authorization: Bearer <your_jwt_token>
   ```

## Project Structure

```
webstore-backend/
├── config/
│   └── db.js                 # Database configuration
├── controllers/
│   ├── adminController.js     # Admin operations (categories, brands, etc.)
│   ├── authController.js      # Authentication (register, login)
│   ├── orderController.js    # Order management
│   ├── productController.js  # Product CRUD and discounts
│   └── reportController.js   # Sales reports
├── middleware/
│   ├── auth.js               # JWT authentication middleware
│   └── roles.js              # Role-based authorization
├── models/
│   ├── associations.js       # Sequelize model associations
│   ├── Brand.js              # Brand model
│   ├── Category.js           # Category model
│   ├── Client.js             # Client model
│   ├── Color.js              # Color model
│   ├── Discount.js           # Discount model
│   ├── Gender.js             # Gender model
│   ├── Order.js              # Order model
│   ├── OrderItem.js          # Order item model
│   ├── Product.js            # Product model
│   ├── Size.js               # Size model
│   └── User.js               # User model
├── routes/
│   ├── adminRoutes.js        # Admin routes
│   ├── authRoutes.js         # Authentication routes
│   ├── orderRoutes.js        # Order routes
│   ├── productRoutes.js      # Product routes
│   └── reportRoutes.js      # Report routes
├── .env                      # Environment variables (create this)
├── index.js                  # Application entry point
├── package.json              # Dependencies and scripts
└── README.md                 # This file
```

## User Roles

The system supports three user roles:

- **simple** - Regular user (default)
  - Can view products
  - Can create orders
  - Can view own orders

- **advanced** - Advanced user
  - All simple user permissions
  - Can create/update products
  - Can view reports
  - Can view all orders
  - Can update order status

- **admin** - Administrator
  - All advanced user permissions
  - Can manage categories, brands, sizes, colors, genders
  - Can delete products and orders
  - Can apply discounts
  - Full access to all endpoints

## Key Features Explained

### Product Discounts
- Each product can have **one active discount** (latest one)
- Discounts can have date ranges (startDate, endDate)
- If dates are null, discount is always active
- Discounted price is automatically calculated and shown in product responses

### Order Management
- Stock is automatically reduced when an order is created
- If order is cancelled/rejected, stock is restored
- Orders include client details, items with product info, and calculated totals

### Authentication
- JWT tokens are used for authentication
- Tokens expire after 1 day
- Include token in Authorization header: `Bearer <token>`

## Troubleshooting

### Database Connection Issues

If you get database connection errors:

1. **Check MySQL is running**
   ```bash
   # Windows
   net start MySQL
   
   # Linux/Mac
   sudo systemctl start mysql
   ```

2. **Verify database credentials** in `.env` file

3. **Check database exists**
   ```sql
   SHOW DATABASES;
   ```

### Port Already in Use

If port 3000 is already in use:

1. Change `PORT` in `.env` file to a different port (e.g., 3001)
2. Or stop the process using port 3000

### JWT Token Issues

- Make sure `JWT_SECRET` is set in `.env`
- Tokens expire after 1 day - login again to get a new token
- Include `Bearer ` prefix in Authorization header

## Development

### Adding New Features

1. Create model in `models/` directory
2. Add associations in `models/associations.js`
3. Create controller in `controllers/` directory
4. Create routes in `routes/` directory
5. Import and use routes in `index.js`

### Database Changes

The app uses `sequelize.sync({ alter: true })` which automatically updates tables. For production, consider:

- Using Sequelize migrations instead
- Setting `alter: false` and managing migrations manually

## Dependencies

- **express** - Web framework
- **sequelize** - ORM for database operations
- **mysql2** - MySQL driver
- **jsonwebtoken** - JWT authentication
- **bcrypt** - Password hashing
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## License

This project is open source and available under the MIT License.

## Support

For issues and questions, please open an issue in the repository.

