# APP FLOW

## 1. Page Map

### Public pages
| Route | Page |
|---|---|
| `/` | Home hero with live **Next 5 Upcoming Bus Schedules** horizontal pager (dot-only indicators), `SearchForm`, and popular routes |
| `/search?from=&to=&dateFrom=&dateTo=` | Search results with `DateStrip`, filters, sorting, `TripCard` list, and toggleable Route & Counters map |
| `/trips/[id]` | Trip overview, interactive **2D Map / 3D Top-Down Coach** seat selection, and company counter map |
| `/login` | Sign in (preserves `?next=` return path) |
| `/register` | Passenger account registration |

### User pages (login required)
| Route | Page |
|---|---|
| `/booking/[tripId]/confirm` | Passenger details form + boarding-pass summary (`requirePayment: true`) |
| `/payment/[bookingId]` | Segment-wise payment checkout (method selector, account number, 6-box OTP, 10-min countdown) |
| `/payment/[bookingId]/success` | Payment confirmation receipt, transaction summary, and scannable QR boarding pass |
| `/my-bookings` | Booking history with status tabs, live sync, cancellation details, and cancel modal |
| `/tickets/[bookingId]` | Printable boarding-pass e-ticket with scannable QR code (or cancellation audit notice) |

### Admin pages (`ADMIN` role required)
| Route | Page |
|---|---|
| `/admin` | Redesigned command dashboard with KPI cards, 7-day Recharts trends, customer-cancellation alert, popular routes, and recent cancellations (sidebar preserves scroll position across tab switches) |
| `/admin/buses` | Bus list, add/edit (`BusFormDialog`), delete (`ConfirmDialog`) |
| `/admin/counters` | Bus company counters & boarding points with map pin picker |
| `/admin/routes` | Route list, add/edit (`RouteFormDialog`), delete (`ConfirmDialog`) |
| `/admin/trips` | Paginated trip list, add/edit (`TripFormDialog`), delete (`ConfirmDialog`) |
| `/admin/bookings` | All bookings, status & cancel-source filters, confirm, or cancel with reason (`CancelBookingDialog`) |
| `/admin/users` | User list, role change (`USER` <-> `ADMIN`) |

## 2. User Flows

### 2.1 Guest searches trips
1. Open `/`.
2. Choose From, To, Date (and optional end date), then click Search.
3. `/search` displays matching trips (with `DateStrip` for multi-day searches, `SearchFilters`, and sort controls) plus a toggleable **Route & Counters Map** showing the corridor and where each operator's counters are located.
4. Click **View Seats** to open `/trips/[id]`, where the interactive seat selector (toggleable between **2D Map** and **3D Top-Down Coach** with drag-pan and zoom) and the **Route & Company Counters** map show the exact boarding, rest, and dropping stops for that bus company.
5. Seat grid is visible. If a guest clicks **Login to continue**, redirect to `/login?next=/trips/[id]` and return after login.

### 2.2 Register and login
1. `/register`: name, email, phone, password, confirm password, then submit.
2. On success, redirect to `/login`.
3. `/login`: email and password, then submit.
4. On success, store the JWT and redirect to `next` (if safe local path), `/admin` for admins, or `/` for passengers.

### 2.3 Book & Pay for tickets (User)
1. On `/trips/[id]`, select up to 4 available seats. Total fare updates live.
2. Click **Continue to passenger details** -> `/booking/[tripId]/confirm?seats=...`.
3. Passenger 1 is prefilled from the logged-in user; select preferred **Boarding & Dropping counters** (if configured), adjust details if needed, and click **Continue to payment**.
4. Backend creates a `PENDING` booking inside a transaction (`10`-minute seat hold) and redirects to `/payment/[bookingId]`.
5. Choose a payment method (`bKash`, `Nagad`, `Rocket`, `Upay`, or `Card`), enter the wallet/card number, click **Send OTP**, and verify with the 6-box OTP (`123456` in demo mode).
6. `POST /api/bookings/:id/pay` confirms the booking (`CONFIRMED`, `TXN-...`) and redirects to `/payment/[bookingId]/success`, from which the user can open `/tickets/[bookingId]` and print.
7. If a seat was booked concurrently meanwhile, `409 Conflict` returns the user to `/trips/[id]` with refreshed availability.

### 2.4 Manage & Cancel bookings (User)
1. Open `/my-bookings` (auto-refreshes silently every 15s and on tab focus).
2. Filter across `All`, `Confirmed`, `Pending`, or `Cancelled`.
3. For `PENDING` holds, click **Pay now** to resume `/payment/[bookingId]`.
4. For eligible bookings, click **Cancel** -> `CancelBookingDialog` allows picking or typing an optional cancellation reason.
5. `PATCH /api/bookings/:id/cancel` sets `status = CANCELLED`, records `cancelledBy: "USER"`, `cancelledAt`, `cancelReason`, and `cancelledSeats`, and releases seats immediately.
6. If an admin cancelled a booking, the user sees an alert banner and `"Cancelled by BusGo Admin"` details (with reason, timestamp, and refund guidance if paid) in `/my-bookings`, `/tickets/[bookingId]`, and `/payment/[bookingId]`.

### 2.5 Admin manages operations & monitors cancellations
1. Login as admin -> redirect to `/admin`.
2. Manage buses (`/admin/buses`), routes (`/admin/routes`), and trips (`/admin/trips`) using spacious modal dialogs.
3. On `/admin` and sidebar: a live badge and alert banner highlight `userCancelledBookings`, and the **Recent cancellations** card lists who cancelled (`By Customer`, `By Admin`, `Auto-Expired`), released seats, and reasons.
4. On `/admin/bookings`: filter by status or cancellation source (`Cancelled by Customer` / `Cancelled by Admin` / `Auto-Expired`), confirm `PENDING` bookings, or cancel bookings via `CancelBookingDialog` (`mode="admin"`) with an optional reason visible to the customer.

## 3. Booking Status Flow
```
(create, requirePayment=true)  -> PENDING ---> CONFIRMED (via /pay or admin)
                                     \            \
                                      +------------+--> CANCELLED
                                                        (cancelledBy: USER | ADMIN | SYSTEM,
                                                         cancelledSeats preserved, BookingSeat rows freed)
```
- Bookings created without `requirePayment` (`false`/omitted) start directly as `CONFIRMED`.
- Unpaid `PENDING` bookings past the 10-minute window are automatically cancelled by `expireUnpaid` (`cancelledBy: "SYSTEM"`).
- Any cancellation deletes `BookingSeat` rows atomically so seats become available for other passengers while keeping `cancelledSeats`, `cancelledAt`, `cancelledBy`, and `cancelReason` on the `Booking` record.

## 4. Error and Edge Cases
- Not logged in on a protected page: redirect to `/login`.
- Logged in as `USER` on `/admin/*`: redirect to `/`.
- Seat taken concurrently: `409` on booking creation -> redirect back to seat selection.
- Payment window expired or cancelled by admin while on `/payment/[bookingId]`: displays explicit expiry or admin-cancellation card with reason and released-seats notice.
- Expired or invalid JWT: cleared and redirected to `/login`.
