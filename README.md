# ShopSphere E-commerce (Next.js + TypeScript + Tailwind + MongoDB)

A beginner-friendly intermediate full-stack starter. Includes a responsive storefront, product cards, persistent cart, checkout form, MongoDB product/order models, and API routes.

## 1. Requirements
- Node.js 20 LTS (or newer compatible LTS)
- VS Code
- Git + GitHub account
- MongoDB Atlas account (or local MongoDB)

## 2. Run locally (Windows PowerShell)
1. Extract `ShopSphere-Ecommerce.zip`.
2. Open the extracted `shopsphere-ecommerce` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run:
   ```bash
   npm install
   ```
5. Create a file named `.env.local` in the project root. Copy the contents from `.env.example` and replace the MongoDB connection string:
   ```env
   MONGODB_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/shopsphere?retryWrites=true&w=majority
   NEXT_PUBLIC_STORE_NAME=ShopSphere
   ```
6. Start the app:
   ```bash
   npm run dev
   ```
7. Open http://localhost:3000

The home page has demo products so the UI can be viewed before connecting MongoDB. Cart works in the browser. Product and order API routes require a valid MongoDB URI.

## 3. Create MongoDB Atlas database
1. Go to https://www.mongodb.com/atlas/database and create a free cluster.
2. In Database Access, create a database user and password.
3. In Network Access, allow your current IP for local development. For hosted deployment, configure the appropriate network access rule supported by your Atlas plan.
4. Click Connect > Drivers > Node.js and copy the connection string.
5. Replace username, password and cluster host in `.env.local`. URL-encode special characters in the password.
6. Seed sample products:
   ```bash
   npm run seed
   ```
   If the seed script reports a connection issue, verify the URI, user/password and Network Access.

## 4. API endpoints
- `GET /api/products` – list products from MongoDB
- `POST /api/products` – create a product (development starter; add admin authentication before public production use)
- `POST /api/orders` – create an order

Example product POST body:
```json
{
  "name": "Desk Lamp",
  "description": "Warm light for your workspace",
  "price": 1499,
  "category": "Home",
  "image": "https://example.com/lamp.jpg",
  "stock": 10,
  "featured": true
}
```

## 5. Test
- `npm run dev`, then check `/` and `/cart`.
- Add a product, refresh the page, and confirm cart remains.
- Change quantity and remove an item.
- Add items and submit checkout with valid name/email/address.
- Check MongoDB Atlas > Browse Collections > `orders` for the saved order.
- Check `GET http://localhost:3000/api/products`.
- Run production build: `npm run build`.

## 6. Push to GitHub
Create an empty GitHub repository named `shopsphere-ecommerce`, then run in the project root:
```bash
git init
git add .
git commit -m "Build ShopSphere e-commerce starter"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/shopsphere-ecommerce.git
git push -u origin main
```
Never commit `.env.local`. It is ignored by `.gitignore`.

## 7. Deploy to Vercel (recommended for Next.js)
1. Push project to GitHub.
2. Go to https://vercel.com/new and import the repository.
3. Framework should be detected as Next.js. Keep build command `next build` and output settings default.
4. In Project Settings > Environment Variables, add `MONGODB_URI` with your Atlas connection string and `NEXT_PUBLIC_STORE_NAME` as `ShopSphere`.
5. Deploy. After deployment, test `/`, `/api/products`, cart and checkout.
6. If you change environment variables, redeploy.
7. vercel live (https://shopsphere-ecommerce-chi-teal.vercel.app/)

## 8. Deploy to Render (optional)
1. Create a new Render Web Service and connect the GitHub repository.
2. Build command: `npm install && npm run build`
3. Start command: `npm run start`
4. Add `MONGODB_URI` and `NEXT_PUBLIC_STORE_NAME` under Environment.
5. Deploy. Do not set `npm run dev` as the Publish Directory. This is a Next.js server app, not a static Vite export.
6. Use a Node runtime compatible with your Next.js version.

## 9. Important before real customers
This is a learning project, not yet a production-ready store. Before launch, add:
- Authentication and role-based admin access (protect product creation)
- Server-side price and stock verification during checkout (never trust totals sent by browser)
- Payment gateway integration and webhook verification
- Input validation/rate limiting, CSRF/security review, privacy policy and refund flow
- Order status/admin dashboard, email notifications and proper image storage
