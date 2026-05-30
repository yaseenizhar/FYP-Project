# AutoMarket — PakWheels-style Vehicle Marketplace
## Project Plan (MERN Stack)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, React Router v6, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT (access + refresh tokens), bcrypt |
| Real-time Chat | Socket.io |
| File Storage | Cloudinary (vehicle images) |
| State Management | Redux Toolkit + RTK Query |
| Validation | Joi (server), React Hook Form + Zod (client) |
| UI Components | Shadcn/ui + Headless UI |
| Animations | Framer Motion |
| Icons | Lucide React |
| Dev Tools | ESLint, Prettier, dotenv |

---

## UI/UX Standards

**Goal:** Every screen must feel modern, polished, and work flawlessly on mobile, tablet, and desktop.

### Design System
- **Component library:** Shadcn/ui (built on Radix UI) — accessible, unstyled primitives styled with Tailwind
- **Color palette:** Deep navy primary (`#0F172A`), amber accent (`#F59E0B`), neutral grays — inspired by automotive brand aesthetics
- **Typography:** Inter (body) + Sora (headings) via Google Fonts
- **Spacing & layout:** 8px grid, consistent padding tokens via Tailwind config
- **Dark mode:** System-preference-aware via Tailwind `dark:` classes, toggle in navbar

### Responsive Breakpoints
| Breakpoint | Target |
|---|---|
| `sm` 640px | Large phones |
| `md` 768px | Tablets |
| `lg` 1024px | Laptops |
| `xl` 1280px | Desktops |

### Key UI Patterns
- **Navbar:** Sticky top bar with logo, search bar (desktop), hamburger menu (mobile), auth buttons / user avatar dropdown
- **Hero section (homepage):** Full-width banner with animated search form — make, model, city, price range — over a high-quality car background
- **Listing cards:** Rounded corners, subtle shadow, hover lift animation (Framer Motion), image lazy-load with blur placeholder, badge overlays (Featured, Sold)
- **Listing detail page:** Sticky sidebar (price + seller card + CTA buttons) on desktop, stacked on mobile; full-screen image lightbox
- **Filter panel:** Collapsible drawer on mobile, persistent sidebar on desktop; instant URL-sync on filter change
- **Dashboard:** Clean sidebar nav with icon labels, collapsible on mobile to bottom tab bar
- **Chat UI:** WhatsApp-inspired bubble layout, sticky header with vehicle thumbnail, input pinned to bottom
- **Forms:** Floating labels, inline validation feedback, progress stepper for multi-step listing creation
- **Loading states:** Skeleton screens (not spinners) for listings and dashboard data
- **Empty states:** Illustrated empty state components with a clear CTA (e.g., "No listings yet — Post your first vehicle")
- **Toasts:** Top-right toast notifications (Sonner library) for success/error feedback
- **Modals:** Framer Motion slide-up on mobile, centered fade-in on desktop

### Animations (Framer Motion)
- Page transitions: fade + slight vertical slide
- Listing card hover: subtle scale + shadow lift
- Filter sidebar: smooth slide-in/out
- Chat messages: stagger-in on load, slide-in for new messages
- Dashboard stat counters: animate number count-up on mount

### Accessibility
- All interactive elements keyboard-navigable
- ARIA labels on icon-only buttons
- Sufficient color contrast (WCAG AA minimum)
- Focus-visible ring styles

---

## Phase 1 — Project Foundation & Auth ✅ COMPLETE

**Goal:** Scaffold the monorepo, configure tooling, and implement full authentication.

### Backend
- Initialize Express app with folder structure: `routes/`, `controllers/`, `models/`, `middlewares/`, `utils/`
- Connect MongoDB via Mongoose
- User model with fields: `name`, `email`, `password` (hashed), `role` (`buyer` | `seller` | `admin`), `phone`, `avatar`, `createdAt`
- `POST /api/auth/register` — register and immediately activate account (no email verification)
- `POST /api/auth/login` — return JWT access token + httpOnly refresh token cookie
- `POST /api/auth/logout` — clear refresh token
- `POST /api/auth/refresh` — issue new access token from refresh cookie
- `PUT /api/auth/change-password` — update password (authenticated)
- Auth middleware: `protect` (verify JWT), `restrictTo(...roles)` (RBAC)

### Frontend
- Vite + React project setup, Tailwind CSS, Shadcn/ui, Redux Toolkit
- Pages: `Register`, `Login`, `ChangePassword`
- Auth slice in Redux: stores `user`, `accessToken`, `isAuthenticated`
- Axios instance with request interceptor (attach token) and response interceptor (silent refresh on 401)
- Protected route wrapper component
- Public route wrapper (redirect if already logged in)

### Deliverables
- Users can register (as buyer or seller), log in, and log out instantly — no email verification required
- JWT-based session with silent token refresh

---

## Phase 2 — Vehicle Listings ✅ COMPLETE (Core Marketplace)

**Goal:** Sellers can create and manage listings; public visitors can browse and view them without login.

### Backend
- Vehicle model fields:
  - `seller` (ref User), `title`, `make`, `model`, `year`, `variant`
  - `price`, `mileage`, `fuelType`, `transmission`, `color`, `bodyType`
  - `city`, `province`, `description`
  - `images` (array of Cloudinary URLs), `thumbnail`
  - `condition` (`new` | `used`), `status` (`active` | `sold` | `draft`)
  - `views` (counter), `isFeatured`, `createdAt`
- `POST /api/vehicles` — create listing (seller only), multipart image upload → Cloudinary
- `PUT /api/vehicles/:id` — update listing (owner only)
- `DELETE /api/vehicles/:id` — delete listing (owner only)
- `PATCH /api/vehicles/:id/status` — mark as sold / draft
- `GET /api/vehicles` — public paginated list with filters:
  - make, model, year range, price range, city, fuel type, transmission, body type, condition, sort
- `GET /api/vehicles/:id` — public single listing (increments `views`)
- `GET /api/vehicles/seller/:sellerId` — all listings by a seller (public)

### Frontend
- Pages: `ListingsPage` (browse/filter), `ListingDetailPage`, `CreateListingPage`, `EditListingPage`
- Filter sidebar: dropdowns, range sliders for price/year/mileage
- Listing card component: thumbnail, title, price, city, mileage, year
- Image gallery with lightbox on detail page
- Multi-step create/edit form with drag-and-drop image upload (up to 10 photos)
- Seller info card on listing detail (name, phone, city, member since)
- Increment view count on page load

### Deliverables
- Visitors can browse, filter, and view vehicle details without login
- Sellers can create, edit, delete, and mark vehicles as sold

---

## Phase 3 — Seller Dashboard ✅ COMPLETE

**Goal:** Sellers get a private dashboard to manage listings, track performance, and update their profile.

### Backend
- `GET /api/dashboard/stats` — seller's own stats: total listings, total views, active vs sold count, inquiries count
- `GET /api/dashboard/vehicles` — seller's paginated vehicle list with status filter
- `GET /api/users/profile` — get own profile
- `PUT /api/users/profile` — update name, phone, city, avatar (Cloudinary upload)
- `PUT /api/users/change-password`

### Frontend
- Dashboard layout with sidebar navigation
- Pages inside dashboard:
  - `Overview` — stats cards (total listings, total views, inquiries, sold vehicles), recent activity feed
  - `My Listings` — table/card view of own vehicles with quick actions (edit, delete, mark sold, toggle draft)
  - `Profile Settings` — edit personal info, avatar upload, change password
- Status badges on listing rows (Active, Sold, Draft)
- Confirm-before-delete modal

### Deliverables
- Sellers have a dedicated dashboard with performance metrics and full listing management

---

## Phase 4 — Real-time Chat ✅ COMPLETE

**Goal:** Buyers can initiate chat with sellers directly from a listing; both parties can exchange messages in real time.

### Backend
- Conversation model: `participants` (buyer + seller refs), `vehicle` (ref), `lastMessage`, `updatedAt`
- Message model: `conversation` (ref), `sender` (ref), `text`, `read`, `createdAt`
- `POST /api/conversations` — start or retrieve existing conversation for a vehicle (buyer auth required)
- `GET /api/conversations` — list own conversations (auth required)
- `GET /api/conversations/:id/messages` — fetch message history (paginated)
- Socket.io events:
  - `join_conversation` — join a room
  - `send_message` — broadcast to room, persist to DB
  - `message_received` — emit to receiver
  - `typing` / `stop_typing` — typing indicators
  - `mark_read` — mark messages as read
- Auth middleware for socket handshake (JWT from query param)

### Frontend
- `ChatPage` (inbox) — list of conversations with last message preview and unread badge
- `ChatWindow` — message thread, input box, typing indicator, read receipts
- "Chat with Seller" button on listing detail page (redirects to login if unauthenticated)
- Unread message count badge in navbar
- Sellers see buyer conversations inside dashboard (Inbox tab)
- Auto-scroll to latest message, timestamp display

### Deliverables
- Real-time buyer–seller messaging tied to specific vehicle listings
- Inbox accessible to both buyers and sellers

---

## Phase 5 — Search, Filters ✅ COMPLETE & Compare

**Goal:** Enhance discovery with advanced search, saved searches, and side-by-side vehicle comparison.

### Backend
- Full-text search index on `title`, `make`, `model`, `description` (MongoDB text index)
- `GET /api/vehicles/search?q=...` — text search with filter compositing
- `POST /api/saved-searches` — save a search query (auth)
- `GET /api/saved-searches` — list saved searches (auth)
- `DELETE /api/saved-searches/:id`
- `GET /api/vehicles/compare?ids=id1,id2,id3` — return specs for up to 4 vehicles

### Frontend
- Global search bar in navbar with autocomplete suggestions (debounced)
- Advanced filter panel with URL-sync (shareable filter links)
- Compare page: side-by-side spec table for selected vehicles, add-to-compare button on listing cards (max 4)
- Saved searches section in user account

### Deliverables
- Powerful search and filter UX, saved searches, vehicle comparison tool

---

## Phase 6 — Favorites, Reviews ✅ COMPLETE & Notifications

**Goal:** Buyers can save wishlist vehicles; buyers can review sellers; users receive in-app and email notifications.

### Backend
- Favorite model: `user` (ref), `vehicle` (ref)
- `POST /api/favorites/:vehicleId` — toggle favorite
- `GET /api/favorites` — list favorites (auth)
- Review model: `reviewer` (ref User), `seller` (ref User), `rating` (1–5), `comment`, `createdAt`
  - One review per buyer–seller pair
- `POST /api/reviews/:sellerId` — submit review (buyer, must have had a conversation)
- `GET /api/reviews/:sellerId` — public seller reviews + aggregate rating
- Notification model: `user`, `type`, `message`, `link`, `read`, `createdAt`
- Notification events: new message, new inquiry, listing expiry warning, review received
- `GET /api/notifications` — list unread notifications (auth)
- `PATCH /api/notifications/:id/read`

### Frontend
- Heart icon on listing cards / detail page to save favorites
- `Favorites` page in user account
- Seller profile public page: avatar, ratings, total listings, reviews list
- Star rating + comment form for buyers to review sellers
- Notification bell in navbar with dropdown of recent notifications
- Mark all read button

### Deliverables
- Favorites/wishlist, seller ratings system, in-app and email notification center

---

## Phase 7 — Admin Panel ✅ COMPLETE

**Goal:** Admins can moderate listings, manage users, and view platform-wide analytics.

### Backend
- Admin-only routes (`restrictTo('admin')`)
- `GET /api/admin/users` — list all users, filter by role/status, search by email
- `PATCH /api/admin/users/:id/ban` — ban/unban user
- `GET /api/admin/vehicles` — all listings with status filter
- `PATCH /api/admin/vehicles/:id/approve` — approve/reject listing
- `DELETE /api/admin/vehicles/:id` — remove violating listing
- `GET /api/admin/stats` — platform stats: total users, listings, messages, daily signups chart data
- `GET /api/admin/reports` — user-submitted reports on listings

### Frontend
- Separate `/admin` route with its own layout
- Dashboard: platform KPI cards + charts (Recharts)
- Users table: search, role badge, ban toggle
- Listings table: approve/reject/delete actions, flag count
- Reports queue

### Deliverables
- Full admin moderation panel with analytics

---

## Phase 8 — Polish, SEO ✅ COMPLETE & Deployment

**Goal:** Production-ready performance, SEO, and cloud deployment.

### Tasks
- React Helmet Async for per-page meta tags and OG tags (important for listing share links)
- Lazy loading routes with `React.lazy` + `Suspense`
- Image lazy loading + WebP conversion via Cloudinary transforms
- Skeleton loaders for listing cards and detail pages
- Pagination and infinite scroll option for listings
- Rate limiting (express-rate-limit) on auth and message endpoints
- Helmet.js security headers, CORS hardening, input sanitization (express-mongo-sanitize, xss-clean)
- Environment-based config (dev / staging / prod)
- CI/CD: GitHub Actions → lint + test on PR, deploy on merge to main
- Deployment:
  - Backend: Railway or Render
  - Frontend: Vercel
  - MongoDB: MongoDB Atlas
  - Media: Cloudinary (free tier)
- Write README with setup instructions

### Deliverables
- Production deployment with security hardening, SEO optimization, and CI/CD pipeline

---

## Feature Summary by Role

| Feature | Visitor | Buyer (auth) | Seller (auth) | Admin |
|---|---|---|---|---|
| Browse & filter listings | Yes | Yes | Yes | Yes |
| View listing detail + price | Yes | Yes | Yes | Yes |
| View seller profile | Yes | Yes | Yes | Yes |
| Register / Login | — | Yes | Yes | Yes |
| Save favorites | No | Yes | Yes | — |
| Chat with seller | No | Yes | — | — |
| Create / edit listings | No | No | Yes | — |
| Seller dashboard | No | No | Yes | — |
| Review sellers | No | Yes | No | — |
| Manage all users & listings | No | No | No | Yes |
| Platform analytics | No | No | No | Yes |

---

## Folder Structure

```
automarket/
├── client/                  # React (Vite)
│   ├── src/
│   │   ├── app/             # Redux store setup
│   │   ├── features/        # Redux slices (auth, vehicles, chat, …)
│   │   ├── pages/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── routes/
├── server/                  # Node/Express
│   ├── config/              # DB, cloudinary, mail
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── sockets/             # Socket.io handlers
│   └── utils/
└── README.md
```

---

## Estimated Timeline (Solo Developer)

| Phase | Scope | Est. Time |
|---|---|---|
| Phase 1 | Foundation + Auth | 1 week |
| Phase 2 | Vehicle Listings | 1.5 weeks |
| Phase 3 | Seller Dashboard | 1 week |
| Phase 4 | Real-time Chat | 1 week |
| Phase 5 | Search & Compare | 1 week |
| Phase 6 | Favorites, Reviews, Notifications | 1 week |
| Phase 7 | Admin Panel | 1 week |
| Phase 8 | Polish & Deployment | 0.5 week |
| **Total** | | **~8 weeks** |
