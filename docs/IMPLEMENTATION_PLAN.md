# IMPLEMENTATION PLAN

Work step by step, verify each change against running servers, and commit clean milestones to Git.

## Current Status
- **Steps 1–9 are complete**, including backend API, security hardening (`helmet`, CORS allowlist, auth rate limiter, Zod 4 validation), Prisma payment fields & migration (`20261126174500_add_payment_fields`), `expireUnpaid` middleware before API routes, segment-wise payment checkout with 6-box OTP verification (`DEMO_OTP = 123456`), and `/payment/[bookingId]/success`.
- **Full-App UX Redesign, Resized Admin Dialogs & Pro Cancellation Flow are complete:**
  - Upgraded `globals.css` animations (`animate-fade-up`, `animate-scale-in`, `animate-float-slow` with reduced-motion support) and unified emerald `#00875A` design language across `Navbar`, `Stepper`, `/login`, `/register`, `/`, `/search`, `/trips/[id]`, `/booking/[tripId]/confirm`, `/payment/[bookingId]`, `/payment/[bookingId]/success`, `/my-bookings`, `/tickets/[bookingId]`, and `/admin/*`.
  - Resized and improved `Dialog`, `AlertDialog`, `ConfirmDialog`, `FormField`, `BusFormDialog`, `RouteFormDialog`, and `TripFormDialog`.
  - Added Prisma migration `20261216172000_add_cancellation_details` (`cancelledAt`, `cancelledBy`, `cancelReason`, `cancelledSeats`), bidirectional reason-aware cancellation (`CancelBookingDialog`), `useApi` silent polling/focus sync, customer-cancellation banners/feeds/badges in `/admin` and `/admin/bookings`, and clear admin/user/system cancellation notices in `/my-bookings`, `/tickets/[bookingId]`, and `/payment/[bookingId]`.
- **Remaining:** Optional nice-to-haves (`README.md`, ER diagram, date filter on `/admin/trips`, custom 404 page).

## Completed Steps

### Before You Start (DONE)
- [x] Node.js LTS, MySQL (XAMPP), Git installed; database `bus_booking` created.
- [x] Monorepo folders: `docs/`, `backend/`, `frontend/`.

### Step 1: Backend Setup & Database (DONE)
- [x] Express 5 + Prisma 6 (pinned) + MySQL setup (`backend/prisma/schema.prisma`, initial migration).
- [x] `app.js`, `server.js`, `config/prisma.js`, `middleware/errorHandler.js`, `GET /api/health`.

### Step 2: Authentication & Security Hardening (DONE)
- [x] `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
- [x] `verifyToken` and `requireRole` middleware, `prisma/seed.js` (admin + test user).
- [x] `helmet`, `CLIENT_URL` CORS allowlist, `32kb` JSON limit, `express-rate-limit` on `/api/auth`.

### Step 3: Admin CRUD API (DONE)
- [x] Buses, routes, and paginated trips CRUD under `/api/admin/*` with Zod validation.
- [x] Referential guards (block deleting buses/routes with trips, or trips with bookings; block bus changes after bookings).

### Step 4: Public Search & Trip Details API (DONE)
- [x] `GET /api/cities`, `GET /api/trips/search` (single `date` or `dateFrom`–`dateTo` up to 14 days, `type`, `sort`), `GET /api/trips/:id`, `GET /api/trips/popular-routes`.
- [x] Computes `seatsLeft`, `bookedSeats[]`, `seatLayout[]`, and `isBookable` in Dhaka time (`UTC+6`).

### Step 5: Booking, Cancellation & Admin Management API (DONE)
- [x] `POST /api/bookings` inside `prisma.$transaction` with `(tripId, seatNumber)` unique constraint (`409` on conflict).
- [x] `GET /api/bookings/my`, `GET /api/bookings/:id`, `PATCH /api/bookings/:id/cancel` (snapshots `cancelledSeats`, sets `cancelledAt`, `cancelledBy`, `cancelReason`, and deletes `BookingSeat` rows atomically).
- [x] `GET /api/admin/bookings` (supports `status`, `cancelledBy`, `date`, pagination), `PATCH /api/admin/bookings/:id/status` (optional `reason`), `GET /api/admin/stats` (includes `userCancelledBookings` + `recentCancellations`), `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`.

### Step 6: Frontend Setup, Layout & Auth (DONE)
- [x] Next.js 16 (App Router, JavaScript, `src/`), React 19, Tailwind CSS v4, shadcn/ui (Radix UI).
- [x] `src/lib/api.js`, `src/lib/auth.js`, `src/hooks/useApi.js` (with silent polling/focus sync), `src/hooks/useRequireAuth.js`, `src/context/AuthContext.js`.
- [x] Root layout, frosted-glass `Navbar`, gradient `Stepper`, `Toaster` (`sonner`), `/login`, `/register` (safe `flex flex-col` + `mx-auto my-auto` centering).

### Step 7: Admin Dashboard UI & Dialog Redesign (DONE)
- [x] `/admin` layout with role guard, icon sidebar navigation, and live customer-cancellation badge on Bookings.
- [x] Reusable `DataTable`, `ConfirmDialog`, `CancelBookingDialog`, `Pagination`, `StatusBadge`, `PageHeader`, `Field`.
- [x] Resized and enhanced `Dialog`, `AlertDialog`, `BusFormDialog`, `RouteFormDialog`, and `TripFormDialog`.
- [x] Pages: `/admin` stats + popular routes + recent cancellations feed, `/admin/buses`, `/admin/routes`, `/admin/trips`, `/admin/bookings` (status + cancel-source filters + reason modal), `/admin/users`.

### Step 8: Customer Journey & Full UI Redesign (DONE)
- [x] Home page hero with overlapping `SearchForm` and popular routes cards.
- [x] `/search` with date-range query, `DateStrip`, `SearchFilters` (AC/Non-AC, time buckets, bus operator), sort buttons, skeleton loading, and `TripCard`.
- [x] `/trips/[id]` with `TripSummary`, `SeatGrid` (max 4 seats), `FareSummary`, and loading skeleton.
- [x] `/booking/[tripId]/confirm` with passenger 1 prefill, gender picker, boarding-pass summary, `requirePayment: true` handoff to `/payment/[bookingId]`.
- [x] `/my-bookings` with status tabs, live sync, admin-cancellation notice banner, and `CancelBookingDialog`.
- [x] Printable boarding-pass `/tickets/[bookingId]` with cancellation audit details and `print:hidden` controls.

### Step 9: Demo Payment Flow (DONE)
- [x] Prisma migration `20261126174500_add_payment_fields` (`paymentMethod`, `paymentRef`, `paidAt`).
- [x] `expireUnpaid` middleware mounted before API route handlers in `backend/src/app.js`, marking expired holds `cancelledBy: "SYSTEM"`.
- [x] Segment-wise checkout in `frontend/src/app/payment/[bookingId]/page.js` and `frontend/src/components/payment/*` (`PaymentStepHeader`, `PaymentHoldTimer`, `PaymentMethodSelector`, `PaymentOtpSection` with 6-box OTP input and `DEMO_OTP = 123456` helper, `PaymentOrderSummary`, `PaymentSkeleton`).
- [x] Confirmation receipt in `frontend/src/app/payment/[bookingId]/success/page.js`.
- [x] Verified end-to-end with `npm run lint`, `node -e "require('./src/app')"`, and live API checks against MySQL.

## Step 11: Interactive Route & Company Bus Counter Map (DONE)
1. **Database Schema & Migration (`backend/prisma/schema.prisma`):**
   - [x] Added `StopType` enum (`BOARDING`, `REST`, `DROPPING`), `BusCounter` model (linked to `Bus`, city, name, address, landmark, phone, `latitude`, `longitude`), and `TripStop` model (`20261216193000_add_bus_counters_and_stops`).
   - [x] Added optional `boardingCounterId` and `droppingCounterId` on `Booking` (backward-compatible for mobile/existing clients).
   - [x] Seeded 60 realistic bus company counters across existing buses and cities via `backend/prisma/seedCounters.js`.
2. **Backend Map & Counter API (`backend/src/`):**
   - [x] Public `GET /api/counters?city=&cities=&busId=&busIds=` and enriched `GET /api/trips/:id` (ordered `stops[]`, auto-synthesized company counters fallback, `routeCoordinates`).
   - [x] Updated `POST /api/bookings` and `formatBooking` to persist and return chosen `boardingCounter` and `droppingCounter`.
   - [x] Admin CRUD `/api/admin/counters` (`GET`, `POST`, `PUT`, `DELETE`) and `PUT /api/admin/trips/:id/stops`.
3. **Frontend Map & Booking Integration (`frontend/src/`):**
   - [x] Installed `leaflet` and built dynamic SSR-safe `RouteMap` + `RouteMapExplorer` components with OpenStreetMap tiles (soft-light CSS filter), OSRM/curved route polyline, and `#00875A` / `#F59E0B` / `#0F172A` custom markers.
   - [x] Added collapsible corridor & operator counter map to `/search`, trip-specific route & company counters map to `/trips/[id]`, boarding/dropping counter picker to `/booking/[tripId]/confirm`, and selected counter details to `/tickets/[bookingId]` and `/my-bookings`.
   - [x] Added `/admin/counters` + `CounterFormDialog` with click-on-map coordinate picker.

## Step 12: Modern UI Polish, 3D Top-Down Coach, QR Passes & Live Hero Pager (DONE)
- [x] **3D Top-Down Coach Seat Selector (`SeatCabin3D` / `SeatCabin3DCanvas`):** Optimized Three.js top-down cabin with click-drag pan, clamped bounds, `+`/`-`/`Fit Top View` zoom controls, cached seat label textures, zero shadow maps, and on-demand rendering.
- [x] **Scannable QR Boarding Passes (`TicketQrCode`):** Embedded on `/tickets/[bookingId]` and `/payment/[bookingId]/success`.
- [x] **Typography, Motion & Glassmorphism:** Switched to **Poppins** (headings) + **Open Sans** (body), added floating glassmorphism `Navbar` & translucent emerald `Stepper`, unified `#00875A` brand emerald across all screens, and integrated **Lenis** + **GSAP ScrollTrigger** (`SmoothScrollProvider`, `ScrollReveal`) with `data-lenis-prevent` on map/3D containers.
- [x] **Redesigned Admin Panel & Scroll Preservation:** Grouped sidebar with `motion` active pill, `scroll={false}` + `SmoothScrollProvider` guard so switching `/admin/*` tabs preserves scroll position, redesigned KPI `StatCard`s, 7-day Recharts `AdminTrendCharts`, and refined `DataTable` / `PageHeader`.
- [x] **Live Upcoming Bus Hero Pager:** Added `GET /api/trips/upcoming` returning the next 5 active trips in Dhaka time and updated `HeroJourneyVisual.js` to repeat the glassmorphic boarding-pass card across the next 5 buses with horizontal swipe, auto-advance, and dot-only indicators.

## Step 10: Optional Final Polish & Submission (NEXT)
1. **Optional Enhancements:**
   - [ ] Optional: add date filter to `/admin/trips`, custom 404 page, and site footer.
2. **Submission Artifacts:**
   - [ ] Expand `backend/prisma/seed.js` (or add a demo seed) with realistic buses, routes, and trips for the next 7 days.
   - [ ] Update `README.md` with full setup instructions, env variables, test accounts, feature list, and screenshots.
   - [ ] Export/draw an ER diagram from `backend/prisma/schema.prisma` (e.g., via dbdiagram.io).

## Optional Future Work: Mobile App (Kotlin + Jetpack Compose)
- Uses the same REST API (`http://10.0.2.2:5000/api/` on Android emulator, or LAN IP on a physical device).
- Backward-compatible endpoints (`GET /api/trips/search?date=...`, `POST /api/bookings` defaulting `requirePayment: false`).
- Recommended stack: Retrofit + OkHttp, Kotlin Serialization, DataStore (JWT), Navigation Compose, ViewModel + StateFlow.

## Running the Project Locally
1. Start **MySQL** (e.g., via XAMPP).
2. Backend (`backend/`):
   - `npm run dev` -> runs on `http://localhost:5000` (`/api/health` checks DB connectivity).
3. Frontend (`frontend/`):
   - `npm run dev` -> runs on `http://localhost:3000`.
4. Open `http://localhost:3000` (keep `CLIENT_URL` in `backend/.env` and `NEXT_PUBLIC_API_URL` in `frontend/.env.local` aligned if testing over LAN).

Seeded test accounts:
- **Admin:** `admin@bus.com` / `Admin@123`
- **User:** `user@bus.com` / `User@123`

## Notes for Future Sessions
- **Frontend conventions:** JavaScript (no TypeScript), `src/` App Router, Tailwind CSS v4, shadcn/ui (`radix-ui`), plain React `useState` forms (no `react-hook-form`), native `<select>` elements for dropdowns, `useApi` + `api()` in `src/lib/api.js`.
- **Backend conventions:** Express 5, Prisma 6 (pinned — do not upgrade), Zod 4, CommonJS modules, responses shaped as `{ data, ... }` or `{ message, data }`.
