# CheckInn: Hotel Management System

A full-stack MERN hotel management system with separate views for guests, front-desk staff and managers. Guests search and book rooms, staff run check-in, check-out and billing, and admins manage rooms, users, payments, reports and hotel settings.

**Live demo:** https://check-inn-a-hotel-management-system.vercel.app

You can try it without making an account. Open **Login** and pick **Guest**, **Staff** or **Admin** under "Explore the live demo".

![Home page](docs/screenshots/home.jpg)

> Started as a CSE470 team project ([shimla50/CheckInn-A-Hotel-Management-System](https://github.com/shimla50/CheckInn-A-Hotel-Management-System)). This fork adds a full UI redesign, bug fixes, the missing features listed below, one-click demo logins and free hosting on Vercel + MongoDB Atlas.

## Screenshots

| Guest dashboard | Room search |
|---|---|
| ![Guest dashboard](docs/screenshots/guest-dashboard.jpg) | ![Room search](docs/screenshots/rooms.jpg) |
| **My bookings** | **Front desk (staff)** |
| ![My bookings](docs/screenshots/guest-bookings.jpg) | ![Front desk](docs/screenshots/front-desk.jpg) |
| **Billing & invoices (staff)** | **Admin dashboard** |
| ![Billing](docs/screenshots/billing.jpg) | ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) |
| **Reports & analytics** | **Room management** |
| ![Reports](docs/screenshots/admin-reports.jpg) | ![Room management](docs/screenshots/admin-rooms.jpg) |

## Features

**Guests**
- Search rooms by date, type, price and amenities, with a live price estimate including tax
- Book, change (goes back to pending for approval) or cancel a booking, with guest count
- Stay card for the current booking, payment history, invoices and feedback with staff replies
- Profile page with name, phone and password change

**Staff (front desk)**
- Today's arrivals, in-house guests and departures, with one-click check-in and check-out
- Walk-in bookings for new or existing guests (an account is created for new guests)
- Approve bookings, add services (spa, laundry, dining) to a stay, record payments, print invoices

**Admins**
- Dashboard, revenue and occupancy reports with charts
- Manage rooms, services, users and staff (edit, deactivate, delete when there are no bookings)
- All bookings, payments and feedback, with paging
- Hotel settings (name, currency, tax rate, check-in/out times), used across the whole app
- Promotions sent to customers and newsletter subscribers

**Demo mode**
- Guest, Staff and Admin buttons on the login page sign in to fixed demo accounts
- The demo guest's bookings are rebuilt once a day (one past stay with feedback, one current stay, one arriving today, one pending), so the demo always has something to show
- Demo accounts can't be edited, deleted or have their password changed. Set `DEMO_MODE=false` to turn the buttons off

## Tech stack

- **Frontend:** React 18, React Router 6, Vite, Tailwind CSS 3, Axios, Recharts
- **Backend:** Node.js, Express, MongoDB with Mongoose, JWT access tokens plus HTTP-only refresh cookie, bcrypt, rate limiting
- **Hosting:** Vercel (static client + Express as one serverless function), MongoDB Atlas free tier
- **Optional:** Nodemailer (SMTP email), SSLCommerz payment gateway

## Project structure

```
api/index.js        Express app as a Vercel serverless function
client/             React + Vite frontend
  src/components/   Shared layout (PageShell, AuthLayout, modals, pager)
  src/pages/        One page per screen (guest, staff, admin)
  public/images/    Hotel photos
scripts/            Seed and backup scripts
src/                Express API (MVC)
  controllers/  models/  routes/  middleware/  services/  utils/
vercel.json         Build and routing for Vercel
```

## Run it locally

You need Node.js 18+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

1. Install packages:
   ```bash
   npm install
   cd client && npm install && cd ..
   ```
2. Create `.env` in the project root:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/checkinn
   JWT_SECRET=any-long-random-string
   JWT_REFRESH_SECRET=another-long-random-string
   FRONTEND_URL=http://localhost:3000
   ```
   For Atlas, use the connection string from **Connect > Drivers**, with the database name (for example `/checkinn`) before the `?`.
3. Add sample rooms and services:
   ```bash
   npm run seed:rooms
   npm run seed:services
   ```
4. Start the API and the client in two terminals:
   ```bash
   npm run dev              # API on http://localhost:5000
   cd client && npm run dev # app on http://localhost:3000
   ```

New sign-ups are always customers. To get your own admin, register and then change that user's `role` to `admin` in the database, or just use the demo Admin button.

### Optional settings

| Variable | What it does |
|---|---|
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | Sends booking, reset and promotion emails. Without them the app still works and reset tokens are printed in the API terminal in development. With Gmail, use an [App Password](https://myaccount.google.com/apppasswords) as `EMAIL_PASS`. |
| `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD` | Online payments through SSLCommerz. Without them, staff record payments by hand. |
| `DEMO_MODE=false` | Hides the demo login buttons. |
| `CORS_ORIGIN` | Allowed client origin, if it differs from `FRONTEND_URL`. |

## Deploy on Vercel (free)

The repo is set up to deploy as a single Vercel project, so the site and API share one domain.

1. Create a free MongoDB Atlas cluster. Under **Network Access** allow `0.0.0.0/0`, because Vercel has no fixed IP.
2. On Vercel, import the repository as one project with the framework preset **Other**. `vercel.json` already sets the install, build and output folder.
3. Add these environment variables: `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV=production`.
4. Deploy. If the deployment doesn't go live by itself, open it and click **Promote to Production**. Use the project's main domain to share the site, because the per-deployment URLs are protected by Vercel login.

In production the client calls `/api` on the same domain, so `VITE_API_URL` isn't needed.

## API overview

| Area | Main routes |
|---|---|
| Auth | `POST /api/auth/register`, `login`, `demo-login`, `logout`, `refresh-token`, `request-password-reset`, `reset-password` |
| Profile | `GET/PATCH /api/users/me`, `PATCH /api/users/me/password` |
| Public | `GET /api/health`, `GET /api/settings/public`, `POST /api/newsletter` |
| Rooms & services | `/api/rooms`, `/api/services`, `/api/service-usage`, `/api/customer/rooms` (search) |
| Bookings | `/api/bookings` (create, change, cancel, approve, check-in, check-out, walk-in) |
| Billing | `/api/billing` (invoices, payments, SSLCommerz callbacks) |
| Feedback | `/api/feedback` |
| Staff | `/api/staff/...` today's tasks |
| Admin | `/api/admin/...` summary, users, settings, promotions; `/api/admin/reports/...` |

More detail is in [docs/api-overview.md](docs/api-overview.md) and [docs/architecture.md](docs/architecture.md).

## Database backup

```bash
npm run backup
```

This writes JSON copies of every collection to `backups/`.
