# TGstore — Frontend Client

Mobile-first React storefront and admin fulfillment panel for **TGstore** (handmade paper flowers, origami planes, Valentine's gift sets, birthday cards, and custom campus gifts). Built with **React 18**, **Vite**, and **pure CSS** (no CSS frameworks) featuring Light & Dark mode.

---

## Tech Stack

- **Framework:** React 18 + React Router v6
- **Build Tool:** Vite 5
- **Styling:** Pure CSS with CSS custom properties (`[data-theme="light"]` / `[data-theme="dark"]`)
- **HTTP Client:** Axios (`src/services/api.js`)
- **Typography & Icons:** Playfair Display, Plus Jakarta Sans, Material Symbols Outlined

---

## Folder Structure

```
client/
├── public/
│   ├── favicon.png
│   └── brand/
│       ├── logo-light.png
│       └── logo-dark.png
├── src/
│   ├── components/         # CustomerLayout, AdminLayout, BrandLogo, Modal, ProductCard, RouteGuards
│   ├── config/
│   │   └── storeConfig.js  # Brand name, contact handles (phone/Telegram/WhatsApp), hero & API base URL
│   ├── context/            # AuthContext, CartContext (server-synced), ThemeContext, ToastContext
│   ├── pages/              # Home, ProductList, ProductDetail, Cart, Checkout, Orders, Profile, Auth
│   │   └── admin/          # AdminLogin, Dashboard, Products, ProductForm, Orders, Promos, Customers, Categories
│   ├── services/
│   │   └── api.js          # Axios client + JWT interceptor
│   ├── styles/             # tokens.css, global.css, layout.css, pages.css, admin.css
│   ├── utils/
│   │   └── format.js       # Currency, date formatting & order status metadata
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Description | Local Dev Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend server base URL (without `/api`). Leave empty locally to use Vite's dev proxy to `http://localhost:5000`. | *(empty)* |

### 3. Run Locally

Ensure the backend API server is running on `http://localhost:5000` (see `server/README.md`), then start Vite:

```bash
npm run dev
```

App runs at `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server with `/api` and `/uploads` proxy to `localhost:5000` |
| `npm run build` | Build optimized production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Routes Overview

### Customer Storefront
| Route | Access | Description |
|---|---|---|
| `/` | Public | Homepage with hero banner, category chips, featured crafts, occasion countdown, and campus contact |
| `/products` | Public | Full product catalog with search, category filter, and price/date sorting |
| `/products/:id` | Public | Product detail gallery (photos & autoplay videos), custom message option, and quantity selector |
| `/cart` | Public | Server-persisted shopping cart with promo code validation |
| `/login`, `/register` | Public | Phone-number authentication (delivery address optional at registration) |
| `/checkout` | Customer | Auto-filled read-only Name & Phone, mandatory Dorm/Block/Room, special note, Cash on Delivery |
| `/orders`, `/orders/:id` | Customer | Order history and live 5-step status timeline |
| `/profile` | Customer | Update profile/dorm address, change password, and toggle Light/Dark mode |

### Admin Panel
| Route | Access | Description |
|---|---|---|
| `/admin/login` | Public | Dedicated admin login (accessible by URL; requires `role = 'admin'`) |
| `/admin/dashboard` | Admin | Store overview metrics, low-stock alerts, quick actions, and recent orders |
| `/admin/orders`, `/admin/orders/:id` | Admin | Fulfillment queue, two-call workflow actions, internal delivery notes, and status updates |
| `/admin/products`, `/admin/products/new`, `/admin/products/:id/edit` | Admin | Product CRUD, stock stepper, active toggle, and multi-photo/video uploads |
| `/admin/promos` | Admin | Create/edit/enable/delete promo codes and track redemptions |
| `/admin/customers` | Admin | Customer directory, account status toggle, and order history modal |
| `/admin/categories` | Admin | Category CRUD with custom Material icon & accent color |

---

## Store Customization

Edit [src/config/storeConfig.js](src/config/storeConfig.js) to update:
- Brand name & campus tagline
- Phone number, Telegram handle/link, and WhatsApp link
- Hero banner copy/pricing & seasonal occasion countdown banner

---

## Deploying to Vercel

1. Push the `client/` directory to its own repository and import it into Vercel.
2. Set the environment variable in Vercel Project Settings:
   ```
   VITE_API_BASE_URL=https://api.your-server-domain.com
   ```
3. Build command: `npm run build` · Output directory: `dist`
4. Add a `vercel.json` rewrite rule if needed so direct links (e.g. `/products/1`, `/admin/login`) serve `index.html`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
