# ShopSphere — Multi-Vendor E-Commerce Marketplace

A full-stack, GoCart-inspired **multi-vendor e-commerce marketplace** built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **MongoDB (Mongoose)**. Includes a modern customer storefront, custom SVG branding & favicon, seller dashboard, admin control panel, authentication with role-based access, coupons, reviews, and server-verified checkout.

---

## Features

### Customer Storefront
- **Home (`/`)**: Promo announcement bar (`NEW20`), Hero banner with side promo cards, infinite category marquee, live **Search Autocomplete** dropdown, **Latest Products**, **Best Selling**, **Verified Sellers**, **Our Specifications**, and **Newsletter** signup.
- **Shop (`/shop`)**: Live search, category filter chips, sorting (Newest, Best Selling, Price Low→High / High→Low, Top Rated), and in-stock filter.
- **Wishlist (`/wishlist`)**: Save favorite products from cards or product pages, persisted in `localStorage`, with one-click **Move to Cart**.
- **Product Details (`/product/[id]`)**: Multi-image thumbnail gallery, MRP discount badge, stock availability, quantity stepper, Add to Cart, Buy Now, Wishlist heart toggle, seller storefront card, and **Reviews** (submit & view ratings).
- **Seller Storefronts (`/seller/[username]`)**: Individual vendor pages showing store details, verified badge, and products (`technest`, `soundcraft`, `deskline`).
- **Cart & Checkout (`/cart`)**: Persistent localStorage cart, saved delivery addresses, coupon validation, shipping calculation (free above ₹499 or for Plus members), and Payment Method selection (`Cash on Delivery` / `Card / UPI (Demo)`). `/checkout` redirects cleanly to `/cart`.
- **Order Tracking (`/orders`)**: Customer order history with 4-step tracking progress (`Order Placed → Processing → Shipped → Delivered`) and a printable **Invoice / PDF** receipt modal.
- **ShopSphere Plus (`/pricing`)**: Monthly/yearly membership plan comparison and demo activation (unlocks free shipping on all orders + `PLUS15` coupon + `plus` badge).
- **Auth (`/login`)**: Sign In / Register with `scrypt` password hashing and HMAC-SHA256 signed HTTP-only session cookies.
- **Become a Seller (`/create-store`)**: Submit a multi-vendor store application and track approval status (`pending`, `approved`, `rejected`).

### Seller Dashboard (`/store`)
- **Dashboard (`/store`)**: KPI cards (Total Products, Total Earnings, Total Orders, Average Rating), interactive 7-day revenue chart, **Low-Stock Alerts** (`stock <= 5`), and recent orders.
- **Add Product (`/store/add-product`)**: Studio image preset picker or custom image URL, MRP/offer pricing, category, stock, and featured/best-seller toggles.
- **Manage Products (`/store/manage-products`)**: Inventory table with inline **Edit Product Modal**, stock toggle switch, low-stock badges, and delete action.
- **Orders (`/store/orders`)**: Update order fulfillment status (`ORDER_PLACED`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`).

### Admin Panel (`/admin`)
- **Dashboard (`/admin`)**: Platform revenue, orders, active stores, pending approvals, total products, registered users, and 7-day revenue chart.
- **Stores (`/admin/stores`)**: View approved stores and toggle active/paused status.
- **Approve Stores (`/admin/approve`)**: Approve or reject pending seller applications (automatically promotes approved owners to `seller`).
- **Coupons (`/admin/coupons`)**: Create and delete discount coupons with expiry date, new-user-only, and Plus-member-only rules.
- **Orders (`/admin/orders`)**: Platform-wide order oversight with search, status filter, status updates, and **CSV Export**.

### Branding & Assets
- Custom **ShopSphere** geometric SVG emblem (shopping bag + globe sphere) in [icon.svg](src/app/icon.svg) (browser tab favicon) and reusable [BrandLogo.tsx](src/components/BrandLogo.tsx).
- 9 local studio product/hero images in `public/images/` (no broken external image links).
- Automatic graceful fallback to demo catalog/stores on public pages when MongoDB is unreachable.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 14.2 (App Router) + React 18 |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 + Outfit font + `lucide-react` |
| Database | MongoDB Atlas / Local MongoDB + Mongoose 8 |
| Auth & Security | Node.js `crypto` (`scrypt` + HMAC-SHA256 `HttpOnly` cookies) |
| Charts | Zero-dependency responsive SVG analytics charts |

---

## Project Structure

```text
shopsphere-ecommerce/
├── public/images/                 # Local studio hero & product images
├── scripts/
│   └── seed.ts                    # Seeds users, stores, products, coupons, reviews & orders
└── src/
    ├── app/
    │   ├── icon.svg               # Next.js App Router favicon
    │   ├── page.tsx               # Homepage
    │   ├── shop/                  # Full catalog + filters
    │   ├── product/[id]/          # Product detail + reviews
    │   ├── seller/[username]/     # Public vendor storefront
    │   ├── cart/                  # Cart + checkout summary
    │   ├── wishlist/              # Saved favorite products
    │   ├── orders/                # Customer order tracking + printable invoices
    │   ├── login/                 # Sign in / Register
    │   ├── create-store/          # Seller application portal
    │   ├── pricing/               # ShopSphere Plus membership
    │   ├── store/                 # Vendor dashboard (add/manage products, orders)
    │   ├── admin/                 # Admin panel (stores, approve, coupons, orders)
    │   └── api/                   # REST route handlers
    ├── components/                # Shared UI (BrandLogo, Header, Hero, ProductCard, etc.)
    ├── context/                   # AuthContext, CartContext, ToastContext
    ├── lib/                       # mongodb.ts, auth.ts, catalog.ts, demo-data.ts, format.ts, validators.ts
    ├── models/                    # User, Store, Product, Review, Coupon, Order, Newsletter
    └── types/                     # Shared TypeScript interfaces
```

---

## Getting Started (Local Setup)

### 1. Prerequisites
- Node.js 20 LTS (or newer LTS)
- Git + GitHub account
- MongoDB Atlas cluster (or local MongoDB)

### 2. Install Dependencies
```powershell
npm install
```

### 3. Configure `.env.local`
Copy [.env.example](.env.example) to `.env.local` in the project root:

```env
MONGODB_URI=mongodb+srv://YOUR_DB_USER:YOUR_DB_PASSWORD@YOUR_CLUSTER.mongodb.net/shopsphere?retryWrites=true&w=majority
NEXT_PUBLIC_STORE_NAME=ShopSphere
AUTH_SECRET=replace-with-a-long-random-secret-key-at-least-16-chars
```

**Important `.env.local` tips:**
- Remove any `<` `>` angle brackets around your password.
- Include the database name (`/shopsphere?retryWrites=true&w=majority`) after `.mongodb.net`.
- URL-encode special characters in your password (e.g., `@` → `%40`, `#` → `%23`).
- `AUTH_SECRET` must be at least 16 characters long (required in production).
- **Never commit `.env.local`** — it is already ignored by `.gitignore`.

### 4. MongoDB Atlas Setup
1. Create a free cluster in [MongoDB Atlas](https://www.mongodb.com/atlas/database).
2. Under **Security → Database Access**, create a database user with **Read and write to any database**.
3. Under **Security → Network Access**, click **Add IP Address → Add Current IP Address** (wait ~1 minute until status is **Active**).
4. Under **Database → Connect → Drivers**, copy the connection string and paste it into `.env.local`.

### 5. Seed Sample Data
```powershell
npm run seed
```

`scripts/seed.ts` automatically loads `.env.local` and seeds 3 stores, 9 products, 3 coupons, sample reviews, sample orders, and the demo accounts below:

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@shopsphere.local` | `Admin@1234` |
| **Seller** (`TechNest Studio`) | `seller@shopsphere.local` | `Seller@1234` |
| **Shopper** | `shopper@shopsphere.local` | `Shopper@1234` |

### 6. Run the App
```powershell
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

> Public storefront pages automatically display demo products if MongoDB isn't reachable yet, so you can preview the UI immediately. Login, cart persistence to DB, orders, reviews, seller store, and admin actions require a working MongoDB connection.

---

## Demo Coupons

| Code | Discount | Eligibility |
| --- | --- | --- |
| `NEW20` | 20% off | First order only |
| `SAVE10` | 10% off | Everyone |
| `PLUS15` | 15% off | ShopSphere Plus members only |

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create production build |
| `npm run start` | Run production server |
| `npm run lint` | Run Next.js ESLint checks |
| `npm run seed` | Reset & seed sample MongoDB data (local/demo use only) |

---

## API Overview

| Endpoint | Methods | Access | Purpose |
| --- | --- | --- | --- |
| `/api/auth/register` | `POST` | Public | Register a new customer account |
| `/api/auth/login` | `POST` | Public | Sign in and set HTTP-only session cookie |
| `/api/auth/logout` | `POST` | Public | Clear session cookie |
| `/api/auth/me` | `GET` | Public | Return current session user, store & saved addresses |
| `/api/user/address` | `POST` | Auth | Save a delivery address |
| `/api/user/plus` | `POST` | Auth | Toggle ShopSphere Plus (demo mode) |
| `/api/products` | `GET`, `POST` | Public / Seller or Admin | List or create products |
| `/api/products/[id]` | `GET`, `PATCH`, `DELETE` | Public / Owner or Admin | Product details, update & delete |
| `/api/products/[id]/reviews` | `GET`, `POST` | Public / Auth | List or submit product review |
| `/api/orders` | `GET`, `POST` | Auth / Public checkout | Fetch user orders or place server-verified order |
| `/api/coupons/validate` | `POST` | Public | Validate coupon eligibility & discount |
| `/api/newsletter` | `POST` | Public | Save newsletter subscriber email |
| `/api/stores` | `GET`, `POST` | Public / Auth | List approved stores or submit seller application |
| `/api/stores/[username]` | `GET` | Public | Public seller storefront & products |
| `/api/store/dashboard` | `GET` | Approved Seller / Admin | Seller KPIs & 7-day analytics |
| `/api/store/products` | `GET` | Approved Seller / Admin | List seller's own products |
| `/api/store/orders` | `GET` | Approved Seller / Admin | List seller's incoming orders |
| `/api/store/orders/[id]` | `PATCH` | Owner Seller / Admin | Update order fulfillment status |
| `/api/admin/dashboard` | `GET` | Admin | Platform KPIs & 7-day analytics |
| `/api/admin/stores` | `GET` | Admin | List all stores (filter by `?status=`) |
| `/api/admin/stores/[id]` | `PATCH` | Admin | Approve/reject store or toggle active status |
| `/api/admin/coupons` | `GET`, `POST` | Admin | List or create coupons |
| `/api/admin/coupons/[id]` | `DELETE` | Admin | Delete a coupon |
| `/api/admin/orders` | `GET` | Admin | List all platform orders |

---

## Troubleshooting

- **`Cannot reach MongoDB Atlas` (`MongooseServerSelectionError`)**:
  - Whitelist your current IP in Atlas → **Security → Network Access**.
  - Confirm your cluster is not **Paused** in Atlas → **Database**.
- **`MongoDB authentication failed` (`bad auth`)**:
  - Remove `<` `>` angle brackets around the password in `.env.local`.
  - Double-check username/password in Atlas → **Database Access** and URL-encode special characters.
- **`Invalid email or password` after connecting**:
  - Make sure you ran `npm run seed` against your active database (or register a new account via `/login`).
- **Changes to `.env.local` not picked up**:
  - Stop and restart `npm run dev`.

---

## Deploying to Vercel

1. Push the repository to GitHub (confirm `.env.local` is not committed).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add Environment Variables under **Project Settings → Environment Variables**:
   - `MONGODB_URI`
   - `NEXT_PUBLIC_STORE_NAME` = `ShopSphere`
   - `AUTH_SECRET` (strong random 32+ char string)
4. In MongoDB Atlas **Network Access**, allow Vercel deployments as appropriate for your Atlas setup.
5. Deploy and verify `/`, `/shop`, `/login`, `/cart`, `/store`, and `/admin`.

---

## Before Launching to Real Customers

This project is great for learning, demos, and portfolios. Before taking real customer payments:
- Integrate a real payment gateway (**Razorpay** or **Stripe**) with verified server-side webhooks (do not rely on `ONLINE_DEMO`).
- Add real cloud image uploads (**Cloudinary** or **ImageKit**) for seller products and store logos.
- Add email verification, password reset, and transactional order emails (**Resend** / **Nodemailer**).
- Add rate limiting on `/api/auth/*`, `/api/orders`, and `/api/newsletter`, plus audit logging.
- Replace default demo credentials and disable/remove `npm run seed` in production.
- Add legal pages (Privacy Policy, Terms, Shipping & Refund Policy).
