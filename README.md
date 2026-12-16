# 🍕 PizzaHub — Fresh pizza from local kitchens

PizzaHub is a multi-vendor pizza marketplace. Customers browse approved menu items, open a private
item page and order directly from the restaurant. Vendors manage their kitchen, menu and incoming
orders, while admins moderate the marketplace, manage users and review Premium payments.

- **Live app:** https://pizzahub-frontend-two.vercel.app/ *(replace with the deployed URL if it changes)*
- **Frontend repository:** https://github.com/MohamadOmarFaruk/PizzaHub-Frontend
- **Backend repository:** https://github.com/MohamadOmarFaruk/PizzaHub
- **Backend live API:** set through `NEXT_PUBLIC_APP_API_URL`

## ✨ Features

### Marketplace

- Animated landing page (Framer Motion + Lenis) with categories and featured kitchens.
- Public catalog with search, category filter, location filter and pagination.
- **Featured badge** for items from Premium vendors.
- Dark and light theme, responsive layout and accessible focus states.

### Accounts

- **Better Auth** email + password and **Google** sign-in.
- Roles: **customer**, **vendor**, **admin**, with role-aware navigation and protected routes.
- New accounts register as customers; vendors can register their kitchen from the same form.
- Blocked accounts cannot sign in or order.

### Vendors

- Business profile (name, description, address, phone, image) stored on the user profile.
- Menu item manager: category, price, location, description, up to **5 images** uploaded to ImgBB.
- Free plan: at most **3** active items (pending + approved) with a clear usage hint.
- Hide / show items, edit, delete and resubmit for approval.
- **Vendor Premium** via Stripe Checkout – unlimited items, featured badge and top placement.
- Incoming order queue with **accept / reject** actions and a status timeline.

### Customers

- Private `/menu/[id]` page with image gallery, vendor card and order form.
- Direct orders with delivery date, address and an optional message, with optional Stripe Checkout.
- Duplicate pending orders for the same item are blocked with a friendly error.
- Order list with a **status timeline** (pending → accepted / rejected / cancelled) and cancel.

### Admin

- Marketplace stats: users, vendors, customers, Premium vendors, items, orders, revenue.
- Bar charts for orders in the last 7 days and menu items per category.
- User management: search, role change, block / unblock.
- Menu moderation: approve, reject with reason, delete.
- Read-only transaction log and read-only list of every order.

## 🛠️ Tech stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · shadcn/ui primitives · Better Auth client ·
Framer Motion · Lenis · React Hot Toast · Lucide icons · Recharts-ready custom charts

## 🗂️ Routes

| Route | Access | Description |
|---|---|---|
| `/` | public | Animated landing page |
| `/browse-pizza` | public | Catalog with filters |
| `/menu/[id]` | signed in | Private item details and order form |
| `/login`, `/register` | public | Better Auth sign-in and sign-up |
| `/dashboard` | signed in | Role-aware overview with stats and charts |
| `/dashboard/menu-items` | vendor | Menu manager (+ `/new` and edit form) |
| `/dashboard/incoming-orders` | vendor | Incoming orders with accept / reject |
| `/dashboard/premium` | vendor | Vendor Premium purchase and status |
| `/dashboard/restaurant` | vendor | Business profile |
| `/dashboard/orders` | customer | Own orders and status timeline |
| `/dashboard/users` | admin | User management and blocking |
| `/dashboard/approvals` | admin | Menu item approvals |
| `/dashboard/all-menu-items` | admin | Every item with moderation actions |
| `/dashboard/all-orders` | admin | Read-only order list |
| `/dashboard/transactions` | admin | Read-only Premium transactions |
| `/dashboard/profile` | signed in | Personal profile settings |
| `/payment/success`, `/payment/cancel` | signed in | Stripe Checkout return pages |

## 🚀 Local setup

### 1. Install

```bash
git clone https://github.com/MohamadOmarFaruk/PizzaHub-Frontend.git
cd PizzaHub-Frontend
npm install
```

### 2. Environment

Create `.env` (or `.env.local`):

```env
NEXT_PUBLIC_APP_API_URL=http://localhost:5000
```

The frontend only needs the public API URL. Every secret (MongoDB, Better Auth, Google, Stripe,
ImgBB) stays in the backend environment.

Customer Stripe checkout uses `POST /api/stripe/create-order-checkout-session` and
`POST /api/stripe/verify-order-payment`. The backend calculates the price from the stored menu item,
verifies completed sessions, records paid orders idempotently and refunds paid orders that are
cancelled or rejected.

### 3. Run

```bash
npm run dev
```

Open `http://localhost:3000`. Start the backend from
[PizzaHub](https://github.com/MohamadOmarFaruk/PizzaHub) on `http://localhost:5000` first.

### 4. Checks

```bash
npm run lint
npm run build
```

## 🌐 Deployment (Vercel)

1. Import this repository in Vercel.
2. Add `NEXT_PUBLIC_APP_API_URL=https://your-api.vercel.app`.
3. Deploy, then set the deployed origin in the backend `CLIENT_URL` and `BETTER_AUTH_URL`.
4. Add the API callback `https://your-api.vercel.app/api/auth/callback/google` in Google Console.
5. Create the Stripe webhook `https://your-api.vercel.app/api/stripe/webhook` and store its secret
   as `STRIPE_WEBHOOK_SECRET` in the backend project.

## 🔐 Access control

- Sessions are cookie based (Better Auth) and shared with the API through CORS credentials.
- `/menu/[id]` and every dashboard section check the session before rendering and redirect to
  `/login?callbackUrl=...` when signed out.
- Dashboard sections verify the user role on both the client and the server.
- Admin accounts cannot be blocked or demoted from the dashboard.
- Premium can never be toggled manually – it only activates after a verified Stripe payment.

## 📸 Screens

Landing page, catalog, private item page with order form, vendor dashboard with charts, menu manager
with multi-image upload, incoming orders timeline, admin approvals, users and transactions.

## 👨‍💻 Author

**Mohammad Omar Faruk**

- GitHub: [MohamadOmarFaruk](https://github.com/MohamadOmarFaruk)
