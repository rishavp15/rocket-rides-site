# SCOTTY RENT

**Tagline:** *Your Ride. Your Work. Your Earnings.*

A production-ready, full-stack vehicle rental web application built for delivery partners and gig workers riding with Swiggy, Zomato, Blinkit, Zepto, Amazon, Flipkart, and other delivery platforms.

## Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS v4 + Lucide Icons
- **Database:** SQLite via Prisma ORM (`prisma/schema.prisma`)
- **Validation & Security:** Zod schema validation, `bcryptjs` password hashing, `jose` HTTP-only JWT admin session cookies, and Next.js route middleware.

## Quick Start

1. **Configure Environment Variables**
   Copy `.env.example` to `.env` and fill in strong secrets:
   ```bash
   DATABASE_URL="file:./dev.db"
   ADMIN_JWT_SECRET="your-64-character-random-secret"
   ADMIN_INITIAL_EMAIL="owner@scottyrent.com"
   ADMIN_INITIAL_PASSWORD="your-strong-admin-password"
   ```

2. **Install Dependencies & Initialize Database**
   ```bash
   npm install
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

3. **Run Development or Production Build**
   ```bash
   npm run dev
   # or
   npm run build && npm run start
   ```

## Admin Dashboard
- Visit `/admin/login` and sign in using the admin credentials configured in `.env`.
- From `/admin`, you can:
  - Add, edit, and delete fleet vehicles
  - Update daily, weekly, and monthly vehicle and plan prices (or clear prices to show editable placeholders)
  - Update vehicle availability (`AVAILABLE`, `LIMITED`, `MAINTENANCE`, `BOOKED_OUT`)
  - Filter bookings by Daily, Weekly, or Monthly rental plans, search riders, update statuses, and manage customer details
  - Manage customer testimonials (toggle sample vs verified rider badges)
  - Edit WhatsApp number, click-to-call phone number, business email, hub address, and Google Maps settings
  - Rotate your admin password securely
