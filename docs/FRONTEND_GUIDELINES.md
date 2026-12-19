# FRONTEND GUIDELINES

## 1. Setup
```bash
npx create-next-app@latest frontend
# Choose: App Router = Yes, Tailwind = Yes, src/ directory = Yes
cd frontend
npx shadcn@latest init
npx shadcn@latest add button input label card table dialog badge separator sonner alert-dialog
npm install lucide-react leaflet motion qrcode.react recharts three gsap lenis
```

## 2. Folder Structure
```
frontend/src/
├── app/
│   ├── globals.css                     # Tailwind v4 theme + keyframe animations
│   ├── layout.js                       # root layout, Navbar, Stepper, Toaster
│   ├── page.js                         # home hero, SearchForm, popular routes
│   ├── search/page.js                  # date-range search, filters, sorting, skeletons
│   ├── trips/[id]/page.js              # trip overview & interactive seat selection
│   ├── booking/[tripId]/confirm/page.js# passenger details + boarding-pass summary
│   ├── payment/[bookingId]/
│   │   ├── page.js                     # segment-wise checkout & 6-box OTP flow
│   │   └── success/page.js             # payment confirmation receipt
│   ├── my-bookings/page.js             # booking history, live sync, reason-aware cancel
│   ├── tickets/[bookingId]/page.js     # printable boarding-pass e-ticket
│   ├── login/page.js                   # split-card sign in
│   ├── register/page.js                # split-card passenger registration
│   └── admin/
│       ├── layout.js                   # admin sidebar + live cancellation badge + guard
│       ├── page.js                     # stats, popular routes, recent cancellations feed
│       ├── buses/page.js
│       ├── counters/page.js            # company counters + click-on-map picker
│       ├── routes/page.js
│       ├── trips/page.js
│       ├── bookings/page.js            # bookings table, source/status filters, cancel modal
│       └── users/page.js
├── components/
│   ├── ui/                             # shadcn/ui primitives (resized Dialog / AlertDialog)
│   ├── layout/                         # Navbar (floating glassmorphism), SmoothScrollProvider (Lenis + GSAP)
│   ├── home/                           # HeroJourneyVisual (horizontal pager for next 5 upcoming bus schedules)
│   ├── search/                         # SearchForm, DateStrip, SearchFilters, TripCard
│   ├── seats/                          # SeatGrid, SeatCabin3D, SeatCabin3DCanvas (top-down Three.js coach)
│   ├── map/                            # LeafletMapCanvas (OSM + OSRM), RouteMap, RouteMapExplorer
│   ├── trips/                          # TripSummary, FareSummary
│   ├── payment/                        # PaymentStepHeader, PaymentHoldTimer, PaymentMethodSelector,
│   │                                   # PaymentOtpSection, PaymentOrderSummary, PaymentSkeleton
│   ├── admin/                          # DataTable, FormField, Pagination, StatCard, AdminTrendCharts,
│   │                                   # BusFormDialog, CounterFormDialog, RouteFormDialog, TripFormDialog
│   └── common/                         # Stepper, PageHeader, ConfirmDialog, CancelBookingDialog,
│                                       # StatusBadge, TicketQrCode, ScrollReveal
├── lib/
│   ├── api.js                          # fetch wrapper (adds token, handles 401/errors)
│   ├── auth.js                         # token storage helpers
│   ├── cancellation.js                 # USER/ADMIN reason presets, source meta, released seats helper
│   ├── format.js                       # Dhaka date/time/BDT price formatting
│   ├── payment.js                      # wallet/card metadata, formatting, masking, DEMO_OTP, countdown
│   ├── trips.js                        # duration, time buckets, filters, sorting, grouping
│   └── utils.js                        # cn() helper
├── context/
│   └── AuthContext.js                  # user, login(), register(), logout()
└── hooks/
    ├── useApi.js                       # data fetching + silent polling & focus refresh
    └── useRequireAuth.js               # route & role guard
```

## 3. Naming & Component Rules
- Components: `PascalCase.js` (`TripCard.js`, `CancelBookingDialog.js`).
- Hooks: `useSomething.js`.
- Utilities in `lib`: `camelCase.js`.
- Route folders: lowercase and kebab-case.
- Keep components focused and modular; share domain formatting/helpers through `src/lib/*`.

## 4. Design System

### Colors & Surfaces
- Primary Brand Emerald: `#00875A` (hover `#006F4A`), gradients `from-[#00875A] via-[#059669] to-[#047857]`.
- Status accents: Emerald (`CONFIRMED`), Amber (`PENDING` / customer cancel), Rose (`CANCELLED` / admin cancel / destructive).
- Background canvas: `bg-slate-50/90`. Cards: `rounded-2xl border border-slate-200/80 bg-white shadow-xs`.

### Typography & Motion
- Fonts: **Poppins** (`600`–`800`) for headings (`h1`, `h2`, `h3`, `.font-heading`) and **Open Sans** (`400`–`700`) for body text (`next/font/google`).
- Smooth scrolling via **Lenis** synced with **GSAP ScrollTrigger** (`SmoothScrollProvider`, `ScrollReveal`) plus GPU-friendly animations in `globals.css` (`animate-fade-up`, `animate-scale-in`, `animate-float-slow`) honoring `prefers-reduced-motion: reduce`.
- Navigation uses a floating glassmorphism `Navbar` (`bg-white/75 backdrop-blur-xl`) and matching translucent emerald `Stepper`.
- Interactive map and 3D canvas containers carry `data-lenis-prevent` so wheel zoom works cleanly without hijacking page scroll; `/admin/*` sidebar navigation uses `scroll={false}` and preserves scroll position across admin tab switches.

### Spacing, Layout & Dialog Sizing
- Page container: `max-w-6xl mx-auto px-4 py-6 sm:py-8`.
- Auth screens (`/login`, `/register`): `flex flex-col px-4 py-4` with `mx-auto my-auto` card centering (no viewport-overflowing `min-h` classes).
- Dialogs: `DialogContent` defaults to `sm:max-w-lg` (`TripFormDialog` uses `sm:max-w-xl`), `AlertDialogContent` defaults to `sm:max-w-md`, both with `p-6`, `rounded-2xl`, `bg-slate-900/45 backdrop-blur-xs` overlay, and `max-h-[90vh] overflow-y-auto`.

### Seat Colors (`SeatGrid.js`)
| State | Style |
|---|---|
| Available | `bg-white border-slate-300 text-slate-700 hover:border-[#00875A] hover:bg-emerald-50/70` |
| Selected | `bg-[#00875A] border-[#00875A] text-white shadow-sm` |
| Booked | `bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed` |

Seat layout is `2 + 2` columns with an aisle in the middle (default 40 seats: rows `A` to `J`, seats `1` to `4`).

## 5. Component & State Conventions
- Forms use React `useState` + `Field` (`FormField.js`) with inline API field errors (`fieldErrors(err)`).
- Every async page handles **loading** (skeleton loaders), **empty**, and **error** (`sonner` toast or alert card) states.
- Live views (`/my-bookings`, `/payment/[bookingId]`, `/admin`, `/admin/bookings`) use `useApi(..., { pollMs: 15000, refreshOnFocus: true })` so changes sync silently without flashing skeletons.
- Destructive deletions use `ConfirmDialog`; booking cancellations (user or admin) use `CancelBookingDialog` with optional reason presets.

## 6. API Client (`lib/api.js`)
- Base URL from `NEXT_PUBLIC_API_URL` (default `http://localhost:5000/api`).
- Automatically adds `Authorization: Bearer <token>` when `auth: true`.
- On `401`: clears token and redirects to `/login`.
- Throws `ApiError(message, status, errors)` so forms can display structured field errors.

## 7. Auth & Ticket Print
- `AuthContext` loads the current user via `GET /api/auth/me` on app start.
- `useRequireAuth(role?)` redirects to `/login` if unauthenticated, or `/` if the role does not match.
- `tickets/[bookingId]/page.js` supports `window.print()` with `print:hidden` navigation/action bars.
