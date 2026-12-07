# RANIVE — Premium Fashion & Lifestyle E-Commerce Catalogue

Full-stack, production-ready fashion and lifestyle shopping catalogue for **RANIVE**, built with React, Vite, TypeScript, Tailwind CSS, Node.js, Express, MongoDB Atlas, Cloudinary, and WhatsApp concierge ordering.

---

## Key Features

- **Customer Storefront**: Editorial RANIVE design system (`#7E5736` Primary Brown, `#493323` Dark Brown, `#FAF7F2` Ivory, `#F2EBE2` Cream), dynamic categories & subcategories, New Arrivals, Best Sellers, Featured Collections, Promotional & Hero sliders, Customer Reviews (moderated), Instagram Gallery, and Newsletter/Concierge contact.
- **Product Discovery**: Multi-filter Shop (category, subcategory, price range, colour, availability, sort, search, pagination), Quick View modal, Product Details with zoom & mobile swipe gallery, Related/Similar/Recently Viewed products.
- **WhatsApp Concierge Shopping**: Product-level, Wishlist-level, Contact, and Floating WhatsApp inquiries using dynamically configured WhatsApp business number and templates in Admin Settings (`wa.me` encoded links + click analytics). No online payment gateway or forced customer registration.
- **Guest Wishlist**: Persistent `localStorage` wishlist with sharing and bulk WhatsApp inquiry.
- **Secure Admin Studio (`/admin`)**:
  - JWT + HTTP-only cookie authentication, bcrypt password hashing, rate limiting.
  - Real-time DB Overview & WhatsApp Click Analytics.
  - Full Product CRUD (auto SKU/slug, auto discount %, multi-image ordering & main image selection, colour/size variants, bulk status updates, duplication).
  - Dynamic Category & Subcategory management with dependency checks.
  - Centralized Cloudinary Media Library (file upload + external URL input + reference protection on delete).
  - Homepage layout visibility/limits, Hero & Promo Banners, Collections, Moderated Reviews, SEO defaults, and Website Settings.

---

## Project Structure

```text
RANIVE_WEBSITE/
├── client/          # React + Vite + TypeScript + Tailwind CSS storefront & admin UI
├── server/          # Express + TypeScript + Mongoose + Cloudinary REST API
├── .env.example
├── .gitignore
└── package.json
```

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Configure Environment Variables

Copy `.env.example` to `server/.env` and `client/.env`:

**`server/.env`**:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/ranive?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_64_char_secret_key
JWT_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

ADMIN_NAME=RANIVE Admin
ADMIN_EMAIL=admin@ranive.com
ADMIN_PASSWORD=SET_A_UNIQUE_STRONG_PASSWORD

CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:5000
```

**`client/.env`**:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SITE_URL=http://localhost:5173
```

> **Note**: Never commit `.env` files to GitHub.

### 3. Seed Initial Admin, Categories & Draft Products

Ensure `MONGODB_URI`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set in `server/.env`, then run:

```bash
npm run seed
```

This creates:
- Your secure Admin account
- Default categories & subcategories (Jewellery, Watches, Bags, Purses & Wallets, Other Fashion Accessories)
- Default `WebsiteSettings`
- The 5 initial **draft** products (`Heart Necklace`, `Gold Crystal Bracelet`, `Black & Tan Handbag`, `Gold Cuff Bracelet`, `Gold Flower Earrings`) ready for you to add pricing, descriptions, stock, and publish in `/admin/products`.

#### Optional: Bulk-Upload Your Official RANIVE Logo & Product Photos via Seed

If you place your official RANIVE logo (filename containing `logo`) and product reference photos in a folder outside the source directory (for example `C:\ranive-assets`), set `SEED_ASSETS_DIR` when seeding with Cloudinary credentials configured:

```powershell
$env:SEED_ASSETS_DIR="C:\ranive-assets"; npm run seed
```

Alternatively, sign in at `/admin/login` and upload your logo under **Website Settings** and product images under **Media Library** or **Products**.

---

## Development & Verification Commands

Run backend and frontend dev servers in separate terminals:

```bash
npm run dev:server
npm run dev:client
```

Run backend integration tests (uses an in-memory MongoDB instance):

```bash
npm run test:server
```

Run production build for both server and client:

```bash
npm run build
```

---

## Deployment Guide

### Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster and database user.
2. Allow network access (or Render outbound IPs) and copy the connection string into `MONGODB_URI`.

### Image Storage (Cloudinary)
1. Create a Cloudinary account and copy Cloud Name, API Key, and API Secret into `server/.env` / Render environment variables.

### Backend (Render)
- Root Directory: `server`
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Add all backend environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `CLIENT_URL`, etc.).
- Run `npm run seed` once via Render Shell or locally against your Atlas URI.

### Frontend (Vercel)
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
- Add a `vercel.json` SPA rewrite if needed for client-side routing.
