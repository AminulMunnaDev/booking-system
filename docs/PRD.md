# PRD: Bus Ticket Booking System (BusGo)

## 1. Overview
BusGo is a full-stack intercity bus ticket booking web application (inspired by Shohoz) built as a university web programming project. Customers can search trips across date ranges, filter and sort results, inspect seat maps, book up to 4 seats, complete a simulated mobile-wallet or card OTP payment flow, track or cancel bookings with full audit visibility, and view or print e-tickets. Admins control buses, routes, trips, bookings, cancellations, and user roles from a protected dashboard.

## 2. Goals
- Deliver a complete full-stack architecture: Next.js App Router frontend, Express REST API, MySQL relational database via Prisma, JWT authentication, and role-based access control.
- Give administrators full CRUD and operational control over buses, routes, trips, bookings, and user roles, including live visibility into customer-initiated cancellations.
- Guarantee seat integrity using database transactions and composite unique constraints so two users can never book the same seat.
- Support an end-to-end customer journey with responsive segment-wise UI, smooth animations, clear status/cancellation feedback, and a simulated local payment flow using only free tools.

## 3. Users and Roles
| Role | Description |
|---|---|
| Guest | Unauthenticated visitor. Can search trips, browse popular routes, and view seat maps. Redirected to login (preserving destination) before booking. |
| User | Registered customer (`USER`). Selects seats, submits passenger details, pays for pending bookings via OTP checkout, views/cancels own bookings with optional reason, sees admin cancellations, and prints tickets. |
| Admin | System administrator (`ADMIN`). Manages buses, routes, trips, bookings (confirm or cancel with reason), and user roles, and monitors dashboard analytics and recent cancellations. |

## 4. Features

### Core Features (Implemented)
1. **Authentication & Security:** Register, login, profile lookup (`/api/auth/me`), and logout with `bcryptjs` password hashing, JWT bearer tokens, `helmet` security headers, `CLIENT_URL` CORS allowlist, bounded JSON payloads (`32kb`), and rate limiting on `/api/auth` (`15` requests per 15 minutes).
2. **Role-Based Access Control:** Separate `USER` and `ADMIN` roles enforced by backend middleware (`verifyToken`, `requireRole`) and frontend guards (`useRequireAuth`, admin layout guard).
3. **Admin CRUD, Dialogs & Operations:**
   - Buses, Routes, and paginated Trips CRUD under `/api/admin/*` and `/admin/*` using spacious, user-friendly form dialogs (`BusFormDialog` with AC/Non-AC toggles and seat presets, `RouteFormDialog` with city swap, `TripFormDialog` with grouped schedule/fare controls).
   - Bookings management (`/admin/bookings`) with status and cancellation-source (`USER` / `ADMIN` / `SYSTEM`) filters, pagination, confirm, and reason-aware cancel actions.
   - User management (list users, promote/demote roles).
   - Redesigned dashboard analytics (`/admin`): grouped sidebar navigation with animated active pill and scroll-position preservation, emerald KPI cards, 7-day Bookings & Revenue charts (`Recharts`), total active bookings, customer-cancelled count, total cancelled count, confirmed revenue, bookings today, user count, total/upcoming trips, top 5 popular routes with progress bars, and a live `Recent cancellations` feed plus sidebar badge.
4. **Public Trip Search, Hero Schedule Pager & Filtering:**
   - Hero experience on `/` with a glassmorphic horizontal pager (`HeroJourneyVisual`) showing the **next 5 upcoming bus schedules** (`GET /api/trips/upcoming`, dot-only pager indicators, swipe + auto-advance, direct Book Seat links), `SearchForm` (city swap, date range), and popular route cards.
   - `/search` supports single-day or multi-day search (up to 14 days via `dateFrom`/`dateTo`), a `DateStrip` day selector, filters (AC/Non-AC, departure/arrival time buckets, bus operator), and sorting (earliest, latest, price low-to-high, price high-to-low).
5. **Seat Selection (`/trips/[id]`):**
   - Toggleable **2D Seat Map** (`SeatGrid`) and **3D Top-Down Coach View** (`SeatCabin3D` / Three.js with smooth click-drag pan and zoom controls) displaying available, booked, and selected seats (max 4 seats per booking) with live `TripSummary` and `FareSummary`.
   - Displays departure/bookability status and redirects unauthenticated users through `/login?next=...`.
6. **Passenger Details & Atomic Booking (`/booking/[tripId]/confirm`):**
   - Prefills Passenger 1 with the logged-in user's name and phone; optional phone and gender per seat.
   - Creates `Booking` (`PENDING` when `requirePayment: true`) and `BookingSeat` rows inside `prisma.$transaction`, returning `409 Conflict` if any selected seat was booked concurrently.
7. **Simulated Payment Checkout & Receipt (`/payment/[bookingId]`, `/payment/[bookingId]/success`):**
   - Segment-wise checkout supporting `BKASH`, `NAGAD`, `ROCKET`, `UPAY`, and `CARD` methods.
   - Live 10-minute seat hold countdown (`PAYMENT_WINDOW_MINUTES = 10`), mobile wallet / card validation, 6-box segmented demo OTP verification (`DEMO_OTP = 123456`) with auto-fill helper, and sticky boarding-pass order summary.
   - Atomic `POST /api/bookings/:id/pay` generates a transaction reference (`TXN-...`), confirms the booking, and redirects to `/payment/[bookingId]/success`.
   - `expireUnpaid` middleware runs before API routes to cancel expired `PENDING` bookings (`cancelledBy: "SYSTEM"`) and release held seats.
   - 5-step booking progress `Stepper` (`Choose Trip` -> `Select Seats` -> `Passenger Details` -> `Payment` -> `Ticket`).
8. **Bidirectional Cancellation & Printable E-Ticket (`/my-bookings`, `/tickets/[bookingId]`):**
   - Users and admins cancel via `CancelBookingDialog` with optional reason presets/notes; cancellations preserve `cancelledAt`, `cancelledBy` (`USER` | `ADMIN` | `SYSTEM`), `cancelReason`, and a `cancelledSeats` snapshot while deleting `BookingSeat` rows atomically.
   - Silent polling and window-focus refresh keep `/my-bookings`, `/admin`, and `/admin/bookings` synchronized without skeleton flashing.
   - `/my-bookings` filters by status (`All`, `Confirmed`, `Pending`, `Cancelled`), highlights admin-cancelled bookings, displays cancellation source/reason/timestamp and refund eligibility, and links to boarding-pass style printable `/tickets/[bookingId]` with a scannable QR code (`TicketQrCode`) and `print:hidden` controls.
9. **Validation & Error Handling:** Zod 4 request validation with structured field errors (`{ field, message }`), Prisma error mapping (`P2002`, `P2003`, `P2025`), and clean API error responses without internal leaks.
10. **Interactive Route & Company Counter Map:**
    - Free **Leaflet + OpenStreetMap tiles** (with soft-light CSS filter) and OSRM/fallback emerald route polylines.
    - Displays where each bus company's boarding, rest, and dropping counters are situated (`/search` corridor overview and `/trips/[id]` trip-specific counter map with click-to-focus & Google Maps/OSM directions).
    - Allows passengers to pick their exact **Boarding & Dropping counter** during `/booking/[tripId]/confirm` and prints it on `/tickets/[bookingId]`.
    - Admin `/admin/counters` management with a click-on-map coordinate picker (`CounterFormDialog`).

### Nice to Have (Post-Core / Optional)
- Date filter on the admin trips table.
- Custom 404 page and site footer.
- Mobile client (Kotlin + Jetpack Compose) consuming the same REST API (backward-compatible `?date=` search and `requirePayment: false` booking default).

## 5. Out of Scope
- Real payment gateway integrations or live financial transactions.
- Distributed or WebSocket-based real-time seat locking beyond database transactions and unique constraints.
- Multi-language localization.

## 6. Business Rules

### Booking, Seats, Payment & Cancellation
- A seat on a trip can belong to at most one active booking (enforced by `@@unique([tripId, seatNumber])` on `BookingSeat`).
- A booking contains `1` to `4` distinct seats. Seats use 2+2 row labels (`A1`–`A4`, `B1`–`B4`, ...; a 40-seat bus spans `A1`–`J4`).
- Booking creation is atomic: if any requested seat is already booked, the transaction rolls back with `409 Conflict` and returns the user to seat selection.
- When `requirePayment: true`, bookings start as `PENDING` and hold seats for `10` minutes (`secondsLeft` countdown). Unpaid expired bookings are cancelled (`cancelledBy: "SYSTEM"`) and their seats are released. When `requirePayment` is `false` or omitted, bookings are `CONFIRMED` immediately.
- Paying a `PENDING` booking uses an atomic status-guarded update (`where: { id, status: "PENDING" }`) so double submissions cannot pay twice.
- Cancelling a booking inside a transaction snapshots seat numbers into `cancelledSeats`, records `cancelledAt`, `cancelledBy` (`USER`, `ADMIN`, or `SYSTEM`), and optional `cancelReason`, sets `status = "CANCELLED"`, and deletes its `BookingSeat` rows so seats become available immediately.
- Cancelled bookings cannot be re-confirmed; users must create a new booking.
- Past or already-departed trips cannot be booked, and search hides today's already-departed trips.
- Normal users cannot cancel a booking after the trip has departed; admins can cancel any non-cancelled booking.
- All date/time comparisons use Bangladesh time (`UTC+6`, `Asia/Dhaka`).

### Customer Flow
- Guests can browse and inspect seat availability, then return to `/trips/[id]` after logging in via `?next=`.
- Passenger 1 defaults to the logged-in user's name and phone on the confirmation form.
- Ticket printing hides navigation and interactive controls.

### Access and Accounts
- Users can view, pay for, and cancel only their own bookings; admins can view and manage any booking.
- `/admin` UI routes and `/api/admin/*` endpoints require `ADMIN` role.
- Public registration always creates `USER` accounts; admin accounts are seeded. Admins cannot change their own role.
- Email is normalized to lowercase and must be unique; password minimum is 6 characters.

### Product Data & Statistics
- Routes (`fromCity` + `toCity`) must be unique and `fromCity !== toCity`.
- Bus `plateNo` must be unique.
- Buses or routes linked to trips cannot be deleted.
- Trips cannot be created in the past, cannot share the same bus at the same `travelDate` and `departureTime`, cannot change bus once seats are booked, and cannot be deleted once bookings exist (set `isActive = false` instead).
- Times use 24-hour `HH:MM` format; prices are integer BDT values.
- Revenue counts only `CONFIRMED` bookings; booking counts and popular routes exclude `CANCELLED` bookings.

## 7. Tech Stack & Constraints
- **Frontend (`/frontend`):** Next.js 16 (App Router, JavaScript, `src/`), React 19, Tailwind CSS v4 (`@tailwindcss/turbopack`), shadcn/ui (Radix UI), `lucide-react`, `sonner`, `motion`, `gsap`, `lenis`, `three`, `leaflet`, `recharts`, `qrcode.react`, Poppins + Open Sans (`next/font/google`), `fetch` wrapper (`src/lib/api.js` + `useApi`).
- **Backend (`/backend`):** Node.js, Express 5, MySQL, Prisma 6 (pinned, do not upgrade), Zod 4, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `morgan`.
- **UI Architecture:** Domain logic lives in `src/lib/*`, `src/hooks/*`, and `src/context/*`; shared UI lives in modular components (`Navbar`, `Stepper`, `SearchForm`, `DateStrip`, `SearchFilters`, `TripCard`, `SeatGrid`, `TripSummary`, `FareSummary`, `components/payment/*`, `DataTable`, `ConfirmDialog`, `CancelBookingDialog`, `Pagination`, `StatusBadge`, `PageHeader`, `Field`).

## 8. Success Criteria
- Admin can create buses, routes, and trips that immediately appear in public search.
- Users can search trips, select seats, complete booking/payment, view/print tickets, and cancel bookings (releasing seats).
- Concurrent attempts to book the same seat allow only one booking to succeed (`409 Conflict` for the second).
- Unpaid `PENDING` bookings expire after 10 minutes and release held seats.
- Both users and admins clearly see who cancelled a booking, when, why, and which seats were released.
- Dashboard statistics accurately reflect active bookings, customer/admin cancellations, revenue, and popular routes.

## 9. Progress
- [x] Step 1: Backend setup, MySQL, Prisma 6 schema and initial migration
- [x] Step 2: Authentication (`register`, `login`, `me`, JWT/role middleware, seed)
- [x] Step 3: Admin CRUD API (buses, routes, trips)
- [x] Step 4: Public search & trip details API (cities, date-range search, trip details, popular routes)
- [x] Step 5: Transactional booking API, cancellation, admin bookings, users, dashboard stats, security hardening
- [x] Step 6: Frontend setup, layout, navbar, auth context, route guards, `/login` & `/register`
- [x] Step 7: Admin dashboard UI (stats, buses, routes, trips, bookings, users)
- [x] Step 8: Customer UI + Search/Seat/Booking redesign (`SearchForm`, `DateStrip`, `SearchFilters`, `TripCard`, `SeatGrid`, `Stepper`, `TripSummary`, `FareSummary`, `my-bookings`, `tickets`)
- [x] Step 9: Complete Demo Payment flow (Prisma payment fields, checkout page with OTP, booking handoff, expiry middleware order)
- [x] Step 10 (Part A): Full frontend premium redesign, animations, resized admin dialogs, and bidirectional pro cancellation tracking (`cancelledAt`, `cancelledBy`, `cancelReason`, `cancelledSeats`, live sync, and alerts)
- [x] Step 11: Interactive Route & Company Bus Counter Map (`BusCounter` & `TripStop` schema, boarding/dropping point selection, Leaflet route map across `/search`, `/trips/[id]`, `/booking/[tripId]/confirm`, `/tickets/[bookingId]`, and `/admin/counters`)
- [x] Step 12: Modern UI Polish — Optimized 3D Top-Down Coach (`SeatCabin3DCanvas`), QR Boarding Passes (`TicketQrCode`), Glassmorphism Navbar, Lenis + GSAP Smooth Scroll, Poppins/Open Sans Typography, Redesigned Admin Panel with Recharts & Scroll Preservation, and Live Upcoming Bus Hero Pager (`GET /api/trips/upcoming`)
- [ ] Step 10 (Part B): Optional polish, `README.md`, and ER diagram
