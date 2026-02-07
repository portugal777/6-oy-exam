# E-Commerce Website - TypeScript

Full-stack e-commerce application built with Express.js, TypeScript, and PostgreSQL.

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
Create `.env` file (already configured):
```env
PORT=4001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce_shop
DB_USER=postgres
DB_PASSWORD=7777
JWT_SECRET=your_super_secret_jwt_key
```

### 3. Setup Database
```bash
# Create database
npm run create-db

# Seed with sample data
npm run seed
```

### 4. Start Server
```bash
npm start
```

Open browser: **http://localhost:4001**

## Test Credentials
- **Admin**: admin@shophub.com / password123
- **Customer**: customer@test.com / password123

## Features

### Backend
- RESTful API with Express.js
- PostgreSQL database with Sequelize ORM
- JWT authentication
- User management (register/login)
- Product catalog
- Category system
- Shopping cart
- Order processing

### Frontend
- TypeScript with modular architecture
- Responsive UI design
- Product browsing and search
- Shopping cart interface
- User authentication
- Checkout system

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get category by ID
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart` - Add item to cart
- `PUT /api/cart/:id` - Update cart item
- `DELETE /api/cart/:id` - Remove item
- `DELETE /api/cart/clear` - Clear cart

### Orders
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order

## Project Structure

```
├── config/          # Database configuration
├── controller/      # API controllers
├── dto/            # Data transfer objects
├── model/          # Database models
├── router/         # API routes
├── public/         # Frontend files
│   ├── index.html
│   ├── styles/
│   └── src/       # TypeScript source
├── dist/          # Compiled backend
├── package.json
└── tsconfig.json
```

## Database Schema

### Users
- id, email, password, full_name, phone, address, role

### Categories
- id, name, description

### Products
- id, name, description, price, discount_price, stock, category_id, images, brand, rating, reviews_count

### Cart
- id, user_id, product_id, quantity

### Orders
- id, user_id, total_amount, status, shipping_address

### OrderItems
- id, order_id, product_id, quantity, price

## Scripts

```bash
npm start              # Start server
npm run create-db      # Create database
npm run clean-db       # Clean database
npm run seed           # Seed database with sample data
npm run build          # Compile TypeScript
npm run build:frontend # Compile frontend TypeScript
```

## Technologies

- **Backend**: Node.js, Express, TypeScript, Sequelize, PostgreSQL
- **Frontend**: TypeScript, HTML5, CSS3
- **Authentication**: JWT, bcryptjs
- **Database**: PostgreSQL

## Author

Djalolov Bobur Mirzo
