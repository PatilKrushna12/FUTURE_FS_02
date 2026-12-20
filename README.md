# MobileStore CRM — Client Lead Management System

A full-stack **Client Lead Management System** built for a mobile shop and mobile accessories store as **Future Interns Full Stack Web Development Internship — Task 2 (`FUTURE_FS_02`)**.

## Overview

MobileStore CRM helps retail mobile stores capture website contact form enquiries, manage walk-in and social media leads, track follow-ups with overdue reminders, maintain a smartphone and accessories catalog, and analyze conversion performance using real database statistics.

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js (served locally from `/vendor/chart.umd.js`)
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose (automatically falls back to a persistent local JSON store when `MONGODB_URI` is not yet configured)
- **Security:** `bcryptjs` password hashing, signed HTTP-only session cookies, CSRF origin verification, `helmet`, `cors`, `express-rate-limit`, input sanitization, CSV formula neutralization

## Project Structure

```
MobileStore-CRM/
├── frontend/
│   ├── index.html          # Public landing page
│   ├── enquiry.html        # Public customer enquiry form
│   ├── login.html          # First-run admin setup & sign-in page
│   ├── dashboard.html      # Main CRM dashboard & charts
│   ├── leads.html          # Lead management, notes & follow-up drawer
│   ├── customers.html      # Unified customer directory
│   ├── products.html       # Smartphone & accessories catalog
│   ├── reports.html        # Analytics & CSV report export
│   ├── settings.html       # Admin profile, password & theme settings
│   ├── css/
│   │   ├── style.css
│   │   ├── dashboard.css
│   │   ├── responsive.css
│   │   └── animations.css
│   └── js/
│       ├── common.js
│       ├── auth.js
│       ├── dashboard.js
│       ├── leads.js
│       ├── customers.js
│       ├── products.js
│       ├── reports.js
│       ├── settings.js
│       └── enquiry.js
├── backend/
│   ├── config/db.js
│   ├── models/             # Admin, Lead, Note, FollowUp, Product (Mongoose)
│   ├── controllers/        # Auth, Lead, FollowUp, Product, Dashboard, Public
│   ├── routes/             # Express REST API routes
│   ├── middleware/         # Auth guard, CSRF check, error handler
│   ├── utils/              # Security helpers, storage adapter, build script
│   └── server.js           # Main Express application
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Quick Start (VS Code)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your MongoDB Atlas URI and session secret:
   ```bash
   cp .env.example .env
   ```
3. Start the application:
   ```bash
   npm start
   ```
4. Open `http://localhost:3000`:
   - Public site: `/`
   - Public Customer Enquiry Form: `/enquiry`
   - Admin Setup / Sign In: `/login`
   - CRM Dashboard: `/dashboard`

> On first launch with no admin account configured, `/login` displays a one-time **Create Admin Account** setup form that hashes your password with `bcryptjs` and locks itself after the first owner account is created. You can also set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` or your hosting provider's Secrets panel.

## MongoDB Atlas Configuration

1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access for your IP / host.
3. Copy your connection string into `.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/mobilestore_crm?retryWrites=true&w=majority
   SESSION_SECRET=replace-with-a-long-random-secret
   ```
4. Restart the server. The console will confirm `[DB] Connected to MongoDB Atlas: mobilestore_crm`.

## REST API Endpoints

### Authentication
- `GET /api/auth/setup-status` — Check whether first-run owner setup is needed
- `POST /api/auth/setup` — One-time admin account creation (locked after first admin)
- `POST /api/auth/login` — Sign in and set signed HTTP-only cookie
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Get current signed-in admin *(Protected)*
- `PUT /api/auth/profile` — Update admin profile *(Protected)*
- `PUT /api/auth/password` — Change admin password *(Protected)*

### Leads & Notes *(Protected)*
- `GET /api/leads` — List leads with `search`, `status`, `source`, `product`, `sort`, `page`, `limit`
- `POST /api/leads` — Create lead
- `GET /api/leads/:id` — Lead details with notes & follow-ups
- `PUT /api/leads/:id` — Update lead
- `DELETE /api/leads/:id` — Delete lead and linked notes/follow-ups
- `PATCH /api/leads/:id/status` — Quick status update (`New`, `Contacted`, `Converted`)
- `GET /api/leads/:id/notes` & `POST /api/leads/:id/notes` — List/add notes
- `PUT /api/leads/:id/notes/:noteId` & `DELETE /api/leads/:id/notes/:noteId` — Edit/delete notes
- `GET /api/leads/export/csv` — Export leads to CSV

### Follow-ups *(Protected)*
- `GET /api/followups` — List follow-ups with overdue indicator
- `POST /api/followups` — Schedule follow-up
- `PUT /api/followups/:id` — Update or mark completed
- `DELETE /api/followups/:id` — Remove follow-up

### Products *(Protected)*
- `GET /api/products`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`

### Dashboard & Analytics *(Protected)*
- `GET /api/dashboard/stats` — KPI counts, revenue, recent leads, upcoming follow-ups, activity
- `GET /api/dashboard/analytics` — Monthly trends, product demand, source attribution

### Public Endpoints
- `GET /api/public/products` — Read-only store catalog for enquiry dropdown
- `POST /api/public/enquiries` — Submit public customer enquiry (`Website Contact Form`, status `New`)

## Testing Checklist

- Create the first admin account on `/login` and confirm unauthorized requests to `/api/leads` return `401`.
- Submit an enquiry on `/enquiry`, then confirm it appears immediately in `/dashboard` and `/leads` with source `Website Contact Form` and status `New`.
- Search, filter by status/source/product, sort, paginate, and change status inline.
- Open a lead's **View** drawer, add a note, schedule a follow-up, toggle completion, and delete a test record.
- Add/edit/delete a product on `/products`.
- Export CSV from `/leads` and `/reports`.
- Toggle Light Mode / Dark Mode and verify layout on desktop, tablet, and mobile viewports.

## GitHub Submission (`FUTURE_FS_02`)

```bash
git init
git add .
git commit -m "Initial commit: MobileStore CRM full-stack application"
git branch -M main
git remote add origin https://github.com/<your-username>/FUTURE_FS_02.git
git push -u origin main
```

## Deployment (Render + MongoDB Atlas)

- Push the repository to GitHub (`FUTURE_FS_02`).
- Create a new **Web Service** on Render linked to the repository.
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** `MONGODB_URI`, `SESSION_SECRET`, `NODE_ENV=production`, `CORS_ORIGIN=https://<your-app-url>`.
