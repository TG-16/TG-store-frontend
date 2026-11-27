<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/logo-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/logo-light.png" />
    <img alt="TGstore Logo" src="./public/brand/logo-light.png" width="130" />
  </picture>

  <h1>TGstore — Handmade Paper Art &amp; Campus Gifts</h1>

  <p>
    A warm, editorial, mobile-first e-commerce storefront and admin fulfillment panel built for selling handcrafted paper flowers, origami planes, pop-up cards, and personalized couple gifts on campus.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=111" alt="React 18" />
    <img src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 5" />
    <img src="https://img.shields.io/badge/Styling-Pure%20CSS-99453A?style=flat-square" alt="Pure CSS" />
    <img src="https://img.shields.io/badge/Themes-Light%20%26%20Dark-526259?style=flat-square" alt="Light and Dark Mode" />
  </p>
</div>

---

## Screenshots

### Storefront — Desktop &amp; Mobile
| Desktop (Warm Alabaster Light Mode) | Mobile (`390px` Tab Navigation) |
| :---: | :---: |
| <img src="./docs/screenshots/home-desktop.png" alt="TGstore Desktop Homepage" width="560" /> | <img src="./docs/screenshots/home-mobile.png" alt="TGstore Mobile Homepage" width="220" /> |

### Product Gallery (Dark Mode) &amp; Admin Operations
| Product Detail — Espresso Dark Mode | Admin Dashboard — Store Overview |
| :---: | :---: |
| <img src="./docs/screenshots/product-dark.png" alt="TGstore Product Detail Dark Mode" width="440" /> | <img src="./docs/screenshots/admin-dashboard.png" alt="TGstore Admin Dashboard" width="440" /> |

---

## Highlights

- **Pure CSS Warm Editorial Design System** — Built from scratch without CSS frameworks (`tokens.css`, `global.css`, `layout.css`, `pages.css`, `admin.css`), pairing *Playfair Display* and *Plus Jakarta Sans*.
- **Light &amp; Dark Modes** — Theme-aware brand logo (`logo-light.png` / `logo-dark.png`) and CSS variable palettes persisted in `localStorage`.
- **Rich Product Media** — Photo carousels plus autoplay muted product videos (`MP4`, `WEBM`, `MOV`) when customers view a video slide.
- **Custom Gift Personalization** — Optional custom message/name input on customizable paper crafts before adding to cart.
- **Server-Synced Cart &amp; Two-Call Campus Checkout** — Cart items persist in MySQL across sessions/devices; checkout auto-fills student Name &amp; Phone (read-only), requires campus Dorm/Block/Room, applies promo codes, and confirms Cash on Delivery.
- **Complete Admin Fulfillment Suite** — Live order queue with two-call workflow prompts, one-tap status progression, internal delivery notes, product CRUD with photo/video uploads, promo code manager, customer directory, and category manager.

---

## Folder Structure

```
client/
├── docs/
│   └── screenshots/        # Storefront & admin screenshots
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

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Description | Local Dev Default |
|---|---|---|
| `VITE_API_BASE_URL` | Backend server base URL (without `/api`). Leave empty locally to use Vite's dev proxy to `http://localhost:5000`. | *(empty)* |

### 3. Run Locally

Make sure the backend API server is running on `http://localhost:5000`, then start Vite:

```bash
npm run dev
```

Visit `http://localhost:5173`.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with `/api` and `/uploads` proxy to `localhost:5000` |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Routes Overview

### Customer Storefront
| Route | Access | Description |
|---|---|---|
| `/` | Public | Homepage with hero banner, category chips, featured crafts, occasion countdown, and campus contact |
| `/products` | Public | Full product catalog with search, category filter, and price/date sorting |
| `/products/:id` | Public | Product detail gallery (photos &amp; autoplay videos), custom message option, and quantity selector |
| `/cart` | Public | Server-persisted shopping cart with promo code validation |
| `/login`, `/register` | Public | Phone-number authentication (delivery address optional at registration) |
| `/checkout` | Customer | Auto-filled read-only Name &amp; Phone, mandatory Dorm/Block/Room, special note, Cash on Delivery |
| `/orders`, `/orders/:id` | Customer | Order history and live 5-step status timeline |
| `/profile` | Customer | Update profile/dorm address, change password, and toggle Light/Dark mode |

### Admin Panel
| Route | Access | Description |
|---|---|---|
| `/admin/login` | Public | Dedicated admin login (accessible directly by URL; requires `role = 'admin'`) |
| `/admin/dashboard` | Admin | Store overview metrics, low-stock alerts, quick actions, and recent orders |
| `/admin/orders`, `/admin/orders/:id` | Admin | Fulfillment queue, two-call workflow actions, internal delivery notes, and status updates |
| `/admin/products`, `/admin/products/new`, `/admin/products/:id/edit` | Admin | Product CRUD, stock stepper, active toggle, and multi-photo/video uploads |
| `/admin/promos` | Admin | Create/edit/enable/delete promo codes and track redemptions |
| `/admin/customers` | Admin | Customer directory, account status toggle, and order history modal |
| `/admin/categories` | Admin | Category CRUD with custom Material icon &amp; accent color |

---

## Customization

Edit [src/config/storeConfig.js](./src/config/storeConfig.js) to update:
- Brand name &amp; campus tagline
- Phone number, Telegram handle/link, and WhatsApp link
- Hero banner copy/pricing &amp; seasonal occasion countdown banner

---

## Deploying to Vercel

1. Push the `client/` directory to its own repository and import it into Vercel.
2. Add the environment variable in Vercel Project Settings:
   ```
   VITE_API_BASE_URL=https://api.your-server-domain.com
   ```
3. Build command: `npm run build` · Output directory: `dist`
4. Add a `vercel.json` rewrite so React Router subpaths (e.g. `/products/1`, `/admin/login`) resolve cleanly on refresh:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
   }
   ```
