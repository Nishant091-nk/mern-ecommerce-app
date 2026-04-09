# LUXE — Full-Stack E-Commerce App

A professional e-commerce web application built with **React**, **Node.js**, and **MongoDB**.

---

## 🗂 Project Structure

```
ecommerce-app/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, profile
│   │   ├── productController.js   # CRUD + reviews + search
│   │   ├── orderController.js     # Create, list, update orders
│   │   └── cartController.js      # Add, remove, update cart
│   ├── middleware/
│   │   ├── auth.js                # JWT protect + admin guard
│   │   └── errorHandler.js        # Global error handler
│   ├── models/
│   │   ├── User.js                # User schema (bcrypt, cart)
│   │   ├── Product.js             # Product schema (reviews, rating)
│   │   └── Order.js               # Order schema (items, status)
│   ├── routes/
│   │   ├── auth.js
│   │   ├── products.js
│   │   ├── orders.js
│   │   └── cart.js
│   ├── seed.js                    # Database seeder
│   ├── server.js                  # Express entry point
│   ├── .env                       # Environment variables
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx          # Sticky nav with search + user menu
    │   │   ├── ProductCard.jsx     # Card with hover, wishlist, badges
    │   │   ├── CartSidebar.jsx     # Slide-out cart drawer
    │   │   ├── Footer.jsx          # Full footer with newsletter
    │   │   └── ProtectedRoute.jsx  # Auth guard wrapper
    │   ├── context/
    │   │   ├── AuthContext.jsx     # Auth state + login/logout
    │   │   └── CartContext.jsx     # Cart state + API sync
    │   ├── pages/
    │   │   ├── Home.jsx            # Hero, categories, featured
    │   │   ├── Products.jsx        # Browse with filters + pagination
    │   │   ├── ProductDetail.jsx   # Detail, images, reviews
    │   │   ├── Checkout.jsx        # 3-step checkout flow
    │   │   ├── Orders.jsx          # Order history with status
    │   │   ├── Profile.jsx         # Account settings
    │   │   ├── Login.jsx           # Login with demo hint
    │   │   └── Register.jsx        # Register with password strength
    │   ├── services/
    │   │   └── api.js              # Axios instance with interceptors
    │   ├── App.jsx                 # Routes
    │   ├── main.jsx                # Entry point
    │   └── index.css               # Global styles + design tokens
    ├── vite.config.js              # Vite + proxy config
    └── package.json
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
# Backend
cd ecommerce-app/backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Edit `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

For MongoDB Atlas:
```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/ecommerce
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- **Admin:** `admin@luxe.com` / `admin123`
- **User:** `user@luxe.com` / `user123`
- **12 sample products** across all categories

### 4. Run the App

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Create account | — |
| POST | `/api/auth/login` | Login | — |
| GET | `/api/auth/profile` | Get profile | ✅ |
| PUT | `/api/auth/profile` | Update profile | ✅ |

### Products
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products` | List (search, filter, paginate) | — |
| GET | `/api/products/featured` | Featured products | — |
| GET | `/api/products/:id` | Single product | — |
| POST | `/api/products` | Create product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |
| POST | `/api/products/:id/reviews` | Add review | ✅ |

**Query Parameters for GET /api/products:**
```
?keyword=headphones   — search by name
?category=Electronics — filter by category
?sort=-price          — sort (price, -price, -rating, -createdAt)
?page=1&limit=12      — pagination
?minPrice=50&maxPrice=500
```

### Cart
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/cart` | Get cart | ✅ |
| POST | `/api/cart` | Add item | ✅ |
| PUT | `/api/cart/:productId` | Update quantity | ✅ |
| DELETE | `/api/cart/:productId` | Remove item | ✅ |
| DELETE | `/api/cart` | Clear cart | ✅ |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/orders` | Create order | ✅ |
| GET | `/api/orders/my` | My orders | ✅ |
| GET | `/api/orders/:id` | Order by ID | ✅ |
| PUT | `/api/orders/:id/pay` | Mark as paid | ✅ |
| GET | `/api/orders` | All orders | Admin |
| PUT | `/api/orders/:id/status` | Update status | Admin |

---

## ✨ Features

### Frontend
- 🎨 **Dark luxury UI** with Playfair Display + DM Sans fonts and gold accent palette
- 🔍 **Search & Filter** — keyword search, category filter, price sort, pagination
- 🛒 **Slide-out Cart** — real-time quantity update, free shipping calculator
- 📦 **3-Step Checkout** — cart review → shipping address → payment method
- ⭐ **Product Reviews** — star rating system, per-user review submission
- 👤 **User Profile** — update name, email, address, password
- 📋 **Order History** — expandable cards with status badges and item breakdown
- 🔐 **Auth Guards** — protected routes with redirect-back on login
- 📱 **Responsive** — mobile navigation, adaptive grid layouts
- 🔔 **Toast Notifications** — styled success/error feedback

### Backend
- 🔒 **JWT Authentication** with 30-day expiry
- 🔑 **Role-based access** — user and admin roles
- 🔐 **bcrypt** password hashing
- 📄 **Pagination** on product listing
- 📦 **Auto stock decrement** on order creation
- ⭐ **Auto rating calculation** from reviews
- 🛡️ **Global error handler** with dev stack traces
- 🌱 **Database seeder** with realistic sample data

---

## 🚀 Production Build

```bash
# Build frontend
cd frontend
npm run build

# Serve static files from backend (add to server.js):
# app.use(express.static(path.join(__dirname, '../frontend/dist')))
```

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS with CSS Variables |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Dev Tools | Vite, Nodemon |
