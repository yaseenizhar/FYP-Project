<<<<<<< HEAD
# AutoMarket — Pakistan's Vehicle Marketplace

A full-stack PakWheels-style vehicle marketplace built with the MERN stack. Buyers can browse, search, compare, and favorite vehicles. Sellers manage listings through a dashboard. Real-time chat connects buyers and sellers directly.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Auth | JWT (access + refresh tokens), bcrypt, httpOnly cookies |
| Real-time | Socket.io |
| File Storage | Cloudinary |
| State | Redux Toolkit |
| Validation | React Hook Form + Zod (client), Mongoose (server) |

---

## Features

- **Public browsing** — No login required to browse, filter, and view listings
- **Auth** — Register as buyer or seller, JWT with silent refresh
- **Listings** — Multi-step create/edit form with up to 10 photos, Cloudinary upload
- **Filters** — Make, model, city, fuel type, transmission, body type, price range, year range
- **Search** — Full-text search with autocomplete in navbar
- **Compare** — Side-by-side spec comparison of up to 4 vehicles
- **Real-time chat** — Socket.io messaging between buyer and seller, typing indicators
- **Favorites** — Save vehicles to a wishlist
- **Reviews** — Buyers can rate and review sellers (requires prior chat)
- **Seller dashboard** — Stats, listing management, profile settings
- **Admin panel** — User management (ban/unban), listing moderation, platform analytics
- **Notifications** — In-app notifications for messages and activity

---

## Project Structure

```
automarket/
├── client/               # React (Vite)
│   └── src/
│       ├── app/          # Redux store
│       ├── components/   # Reusable UI components
│       ├── features/     # Redux slices
│       ├── hooks/        # Custom hooks
│       ├── pages/        # Route pages
│       ├── routes/       # ProtectedRoute, PublicRoute
│       └── utils/        # axios, formatters, cn
├── server/               # Node/Express
│   ├── config/           # DB, Cloudinary
│   ├── controllers/      # Route handlers
│   ├── middlewares/      # Auth, error handler
│   ├── models/           # Mongoose schemas
│   ├── routes/           # Express routers
│   ├── sockets/          # Socket.io chat handler
│   └── utils/            # AppError, catchAsync, JWT
└── README.md
```

---

## Local Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account

### 1. Clone & install

```bash
git clone <repo-url>
cd automarket

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Environment variables

Create `server/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/automarket
JWT_ACCESS_SECRET=your_access_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5174
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Run

```bash
# Terminal 1 — backend
cd server && node index.js

# Terminal 2 — frontend
cd client && npm run dev
```

Open `http://localhost:5174`

---

## API Endpoints

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | — | Register |
| POST | /api/auth/login | — | Login |
| POST | /api/auth/logout | ✓ | Logout |
| POST | /api/auth/refresh | cookie | Refresh token |
| GET | /api/vehicles | — | List + filter vehicles |
| GET | /api/vehicles/:id | — | Single vehicle |
| POST | /api/vehicles | seller | Create listing |
| PUT | /api/vehicles/:id | seller | Update listing |
| DELETE | /api/vehicles/:id | owner | Delete listing |
| GET | /api/vehicles/compare | — | Compare up to 4 |
| GET | /api/dashboard/stats | seller | Seller stats |
| GET | /api/chat/conversations | ✓ | List conversations |
| POST | /api/chat/conversations | buyer | Start conversation |
| GET | /api/favorites | ✓ | List favorites |
| POST | /api/favorites/:id | ✓ | Toggle favorite |
| GET | /api/reviews/:sellerId | — | Seller reviews |
| POST | /api/reviews/:sellerId | buyer | Submit review |
| GET | /api/notifications | ✓ | List notifications |
| GET | /api/admin/stats | admin | Platform stats |
| GET | /api/admin/users | admin | All users |
| PATCH | /api/admin/users/:id/ban | admin | Ban/unban user |

---

## Roles

| Feature | Visitor | Buyer | Seller | Admin |
|---|---|---|---|---|
| Browse & view listings | ✓ | ✓ | ✓ | ✓ |
| Register / Login | — | ✓ | ✓ | ✓ |
| Save favorites | ✗ | ✓ | ✓ | — |
| Chat with seller | ✗ | ✓ | — | — |
| Review sellers | ✗ | ✓ | ✗ | — |
| Create listings | ✗ | ✗ | ✓ | — |
| Seller dashboard | ✗ | ✗ | ✓ | — |
| Admin panel | ✗ | ✗ | ✗ | ✓ |
=======
# FYP-Project
final year project
>>>>>>> 2040567555735fbe6bcaa1c496756c5936637a22
