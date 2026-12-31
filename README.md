# PixelMart: Digital Product Marketplace

PixelMart is a multi-vendor marketplace where independent creators publish and sell digital products (website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates), and customers discover, buy and securely download them. Admins review products and sellers, and monitor the whole platform.

|                          |                                                       |
| ------------------------ | ----------------------------------------------------- |
| 🌐 **Live site**         | [https://pixelmart-client-six-taupe.vercel.app ](https://pixelmart-client-six-taupe.vercel.app)                |
| 🔌 **Live API**          | [https://pixelmart-server-ecru.vercel.app ](https://pixelmart-server-ecru.vercel.app)                |
| 💻 **Client repository** | https://github.com/akashonline24hour/pixelmart-client |
| ⚙️ **Server repository** | https://github.com/akashonline24hour/pixelmart-server |

> The admin email and password are provided in the assignment submission form.

---

## ✨ Key Features

**Everyone**

- A home page with an animated hero and reusable search, featured products, trending products (ranked by sales), featured creators, customer reviews, recently added products, how it works and an AI product finder (Framer Motion).
- **Explore Products** with **server-side** search (name, description, tags, creator, file type), filters (category, price range, rating, file type), sorting (price, newest, best selling) and pagination. Everything works together through the page address.
- A public **Product Details** page with a gallery, price and discount, seller profile link, file type and size, tags, last-updated date and verified reviews.
- Public **seller profile** pages, plus About, Contact, Privacy Policy and Terms & Conditions pages.
- **AI product finder:** describe what you need and the AI recommends real products from the catalog.
- Responsive layout, a **light and dark theme toggle** (the choice is saved in the browser, and the first visit follows the device setting), and custom loading, error, 404 and unauthorized pages.

**Authentication and security**

- Better Auth with the MongoDB adapter: email and password registration (name, email, photo link or upload, password rules) and **Google** login. Every new account is a **Buyer**.
- **JWT** authentication with **role-based access control** for exactly three roles: Admin, Seller and Buyer. Users cannot give themselves a role through registration or profile updates.
- Private routes are protected in `proxy.ts`, and a logged-in user stays on a private page after a reload. Blocked accounts lose access everywhere.

**Buyers**

- Cart, order summary (subtotal, discount, final amount) and **Stripe Checkout** payment, verified by the Express server.
- Success, failed and cancelled payment pages.
- **Secure downloads** with short-lived links, available only after a verified payment.
- Verified reviews: one review per purchased product, which the buyer can edit or delete.
- Dashboard: overview with a spending chart, My Purchases (order details and transactions), My Reviews and Profile.

**Sellers**

- A **Become a Seller** application with a status page (Pending, Approved or Rejected). An admin approval turns the buyer into a seller.
- Add products with images and a **privately stored** product file. New and significantly changed products wait for admin approval, and rejection reasons are shown to the seller.
- Dashboard: overview with sales and earnings charts and best sellers, Sales table, Earnings (10% platform commission and 90% net), reviews of their products, and a profile with their public listing.

**Admins**

- Overview with platform statistics and charts (revenue, orders, new users, category distribution), calculated by MongoDB aggregation.
- Management of users (change role, block and unblock, with protection for the only active admin), seller applications, products (approve, reject with a reason, archive, delete), orders, payments and reviews (removal with a reason).

---

## 🧰 Tech Stack and npm Packages

| Package                        | Purpose                                                               |
| ------------------------------ | --------------------------------------------------------------------- |
| `next` (16, App Router)        | Framework, routing, server components, `proxy.ts` route protection    |
| `react`, `react-dom`           | UI library                                                            |
| `typescript`                   | Type safety                                                           |
| `tailwindcss`                  | Styling                                                               |
| `daisyui`                      | UI component library, custom light and dark themes                    |
| `better-auth`                  | Authentication: email and password, Google, sessions, JWT plugin      |
| `mongodb`                      | MongoDB driver used by Better Auth's database adapter                 |
| `framer-motion`                | Animations                                                            |
| `recharts`                     | Dashboard charts                                                      |
| `lucide-react`, `react-icons`  | Icons (including the X logo)                                          |
| `react-toastify`               | Success and error toasts                                              |
| `@supabase/supabase-js`        | Uploading product files straight to private storage with signed links |
| `eslint`, `eslint-config-next` | Linting                                                               |

**Services:** MongoDB Atlas (database), Stripe (payments, test mode), Supabase Storage (private product files), imgbb (images), Google (login and the Gemini AI model, used through the server) and Vercel (hosting).

---

## 🗺️ Pages

| Route                                                               | Access                                        |
| ------------------------------------------------------------------- | --------------------------------------------- |
| `/`, `/explore`, `/products/[id]`, `/sellers/[id]`, `/ai-assistant` | Public                                        |
| `/about`, `/contact`, `/privacy-policy`, `/terms`                   | Public                                        |
| `/login`, `/register`                                               | Logged-out users only                         |
| `/become-a-seller`, `/cart`, `/checkout`, `/payment/*`, `/profile`  | Logged-in users                               |
| `/dashboard/buyer/*`                                                | Buyers                                        |
| `/dashboard/seller/*`                                               | Sellers                                       |
| `/dashboard/admin/*`                                                | Admins                                        |
| `/unauthorized`                                                     | Shown when a role opens a page it may not use |

---

## 🚀 Run It Locally

**Requirements:** Node.js 20.9 or newer, a MongoDB database, and the [server](https://github.com/akashonline24hour/pixelmart-server) running.

```bash
git clone https://github.com/akashonline24hour/pixelmart-client.git
cd pixelmart-client
npm install
```

Create a `.env.local` file (never commit it):

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Database and Better Auth (the same database as the server)
MONGODB_URI=
DB_NAME=pixelmart
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000

# Google login
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Image upload (imgbb)
IMGBB_API_KEY=

# Private file upload (Supabase, public keys only)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

```bash
npm run dev      # development at http://localhost:3000
npm run build    # production build
npm run start    # run the production build
```

**Google callback:** `http://localhost:3000/api/auth/callback/google`

### Try a payment

Payments run in Stripe **test mode**. Use the card `4242 4242 4242 4242`, any future expiry date, any 3-digit CVC and any ZIP.

### Sample data

For demonstration, the marketplace contains sample sellers, buyers, products, orders and reviews created by the server's seed script (see the server README). They are stored in the database like any other data, and they can be removed with one command.

---

## 📁 Project Structure

```
src/
├── app/            # Pages (App Router) and API routes
├── components/     # Layout, home, products, checkout, reviews, dashboard and UI components
├── hooks/          # Data loading and cart count hooks
├── lib/            # Auth setup, API helper, formatters, validators and constants
├── types/          # TypeScript types
└── proxy.ts        # Route protection by login, role and account status
```

---

## ☁️ Deployment

Deployed on **Vercel**. Set the same environment variables with production values:

- `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` are the live client address (no trailing slash).
- `NEXT_PUBLIC_API_URL` is the live server address followed by `/api`.
- Add the live callback address to the Google OAuth client.

The server's `AUTH_URL` must be exactly the same address as `BETTER_AUTH_URL`.

---

## 👨‍💻 Author

Built by [akashonline24hour](https://github.com/akashonline24hour).
