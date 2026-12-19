# BACKEND STRUCTURE

## 1. Setup
```bash
mkdir backend && cd backend
npm init -y
npm install express cors helmet morgan dotenv jsonwebtoken bcryptjs zod @prisma/client express-rate-limit
npm install -D nodemon prisma
npx prisma init --datasource-provider mysql
```
Scripts in `package.json`: `"dev": "nodemon src/server.js"`, `"start": "node src/server.js"`, `"seed": "node prisma/seed.js"`.

## 2. Folder Structure
```
backend/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   │   ├── 20261107181624_init/
│   │   ├── 20261126174500_add_payment_fields/
│   │   ├── 20261216172000_add_cancellation_details/
│   │   └── 20261216193000_add_bus_counters_and_stops/
│   ├── seed.js                 # creates admin + test user accounts
│   └── seedCounters.js         # seeds company bus counters with lat/lng coordinates
├── src/
│   ├── server.js               # starts the server
│   ├── app.js                  # express app, security middleware, expireUnpaid, routes
│   ├── config/
│   │   └── prisma.js           # single PrismaClient instance
│   ├── middleware/
│   │   ├── auth.js             # verifyToken, requireRole("ADMIN")
│   │   ├── expireUnpaid.js     # auto-cancels expired PENDING holds before routes
│   │   ├── validate.js         # zod validation middleware
│   │   └── errorHandler.js     # central error handler (Prisma + Zod + AppError)
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── public.routes.js    # cities, search, trip details, popular routes
│   │   ├── bookings.routes.js  # user bookings, payment, cancellation
│   │   └── admin.routes.js     # all admin endpoints
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── trips.controller.js
│   │   ├── bookings.controller.js
│   │   ├── bus.controller.js
│   │   ├── counter.controller.js
│   │   ├── route.controller.js
│   │   ├── adminTrip.controller.js
│   │   ├── adminBooking.controller.js
│   │   ├── user.controller.js
│   │   └── stats.controller.js
│   ├── validators/             # zod schemas (auth, trip, booking, admin)
│   └── utils/
│       ├── AppError.js         # custom error class with status code
│       ├── cancelBooking.js    # atomic cancel + seat release + metadata snapshot
│       ├── dhakaTime.js        # Asia/Dhaka (UTC+6) date/time comparisons
│       ├── formatBooking.js    # standard booking serializer + countdown/flags
│       ├── generateSeats.js    # builds 2+2 seat labels for a bus
│       ├── parseId.js          # positive integer route param parser
│       └── payment.js          # PAYMENT_METHODS, PAYMENT_WINDOW_MINUTES, makePaymentRef
├── .env
└── package.json
```

## 3. Database Schema (`prisma/schema.prisma`)
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum Role {
  USER
  ADMIN
}

enum BusType {
  AC
  NON_AC
}

enum BookingStatus {
  PENDING
  CONFIRMED
  CANCELLED
}

enum StopType {
  BOARDING
  REST
  DROPPING
}

model User {
  id        Int       @id @default(autoincrement())
  name      String
  email     String    @unique
  phone     String
  password  String
  role      Role      @default(USER)
  createdAt DateTime  @default(now())
  bookings  Booking[]
}

model Bus {
  id         Int          @id @default(autoincrement())
  name       String
  plateNo    String       @unique
  type       BusType
  totalSeats Int          @default(40)
  createdAt  DateTime     @default(now())
  trips      Trip[]
  counters   BusCounter[]
}

model BusCounter {
  id               Int        @id @default(autoincrement())
  busId            Int?
  city             String
  name             String
  address          String
  landmark         String?
  phone            String?
  latitude         Float
  longitude        Float
  createdAt        DateTime   @default(now())
  bus              Bus?       @relation(fields: [busId], references: [id], onDelete: SetNull)
  tripStops        TripStop[]
  boardingBookings Booking[]  @relation("BoardingCounter")
  droppingBookings Booking[]  @relation("DroppingCounter")

  @@index([city, busId])
}

model TripStop {
  id        Int        @id @default(autoincrement())
  tripId    Int
  counterId Int
  type      StopType
  stopTime  String?
  sortOrder Int        @default(0)
  trip      Trip       @relation(fields: [tripId], references: [id], onDelete: Cascade)
  counter   BusCounter @relation(fields: [counterId], references: [id], onDelete: Cascade)

  @@index([tripId, sortOrder])
}

model Route {
  id         Int      @id @default(autoincrement())
  fromCity   String
  toCity     String
  distanceKm Int?
  createdAt  DateTime @default(now())
  trips      Trip[]

  @@unique([fromCity, toCity])
}

model Trip {
  id            Int           @id @default(autoincrement())
  routeId       Int
  busId         Int
  travelDate    DateTime      @db.Date
  departureTime String        // "22:30"
  arrivalTime   String?       // "05:00"
  price         Int           // price per seat in BDT
  isActive      Boolean       @default(true)
  createdAt     DateTime      @default(now())
  route         Route         @relation(fields: [routeId], references: [id])
  bus           Bus           @relation(fields: [busId], references: [id])
  bookings      Booking[]
  seats         BookingSeat[]
  stops         TripStop[]

  @@index([routeId, travelDate])
}

model Booking {
  id                Int           @id @default(autoincrement())
  userId            Int
  tripId            Int
  boardingCounterId Int?
  droppingCounterId Int?
  totalAmount       Int
  status            BookingStatus @default(CONFIRMED)
  paymentMethod     String?
  paymentRef        String?
  paidAt            DateTime?
  cancelledAt       DateTime?
  cancelledBy       String?       // "USER" | "ADMIN" | "SYSTEM"
  cancelReason      String?
  cancelledSeats    String?       // snapshot of released seats (e.g. "A1, A2")
  createdAt         DateTime      @default(now())
  user              User          @relation(fields: [userId], references: [id])
  trip              Trip          @relation(fields: [tripId], references: [id])
  boardingCounter   BusCounter?   @relation("BoardingCounter", fields: [boardingCounterId], references: [id], onDelete: SetNull)
  droppingCounter   BusCounter?   @relation("DroppingCounter", fields: [droppingCounterId], references: [id], onDelete: SetNull)
  seats             BookingSeat[]
}

model BookingSeat {
  id             Int     @id @default(autoincrement())
  bookingId      Int
  tripId         Int
  seatNumber     String  // "A1"
  passengerName  String
  passengerPhone String?
  gender         String?
  booking        Booking @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  trip           Trip    @relation(fields: [tripId], references: [id])

  @@unique([tripId, seatNumber]) // prevents double booking
}
```
`tripId` is repeated in `BookingSeat` on purpose so the unique constraint `(tripId, seatNumber)` prevents two concurrent requests from booking the same seat. When a booking is cancelled, `BookingSeat` rows are deleted to free the seats while `Booking.cancelledSeats` preserves the released seat labels for user and admin history.

## 4. API Endpoints
Base: `/api`. All responses are JSON (`{ data, ... }` or `{ message, data }`). List endpoints return `{ data: [...] }`, and paginated lists (`trips`, `admin/bookings`, `admin/users`) also return `page`, `limit`, `total`, `totalPages`. Errors return `{ message }` (plus optional `errors` array) with the appropriate HTTP status.

### Auth
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create user (`role: USER`). Returns created user only (no token); user then logs in. |
| POST | `/auth/login` | Public | Returns `{ token, user }` |
| GET | `/auth/me` | Logged in | Current authenticated user |

### Public trips
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/cities` | Public | Distinct city names for the search dropdowns |
| GET | `/counters?city=&busId=` | Public | Bus company counters with lat/lng coordinates |
| GET | `/trips/search?from=&to=&date=&dateFrom=&dateTo=&type=&sort=` | Public | Matching trips with `seatsLeft` |
| GET | `/trips/upcoming` | Public | Next 5 active upcoming trips in Dhaka time with live `seatsLeft` (for home hero pager) |
| GET | `/trips/:id` | Public | Trip details, bus, route, `seatLayout[]`, `bookedSeats[]`, `stops[]`, and `isBookable` |
| GET | `/trips/popular-routes` | Public | Top routes for the home page |

### User bookings
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/bookings` | USER | Create booking (`requirePayment: true` -> `PENDING`; omitted/`false` -> `CONFIRMED`) |
| GET | `/bookings/my` | USER | Authenticated user's bookings with countdown & cancellation metadata |
| GET | `/bookings/:id` | Owner or ADMIN | Single booking, ticket, payment, and cancellation details |
| POST | `/bookings/:id/pay` | Owner | Simulate payment (`CARD`, `BKASH`, `NAGAD`, `ROCKET`, `UPAY`), confirms `PENDING` booking |
| PATCH | `/bookings/:id/cancel` | Owner or ADMIN | Cancel with optional `{ reason }`, snapshot `cancelledSeats`, and free seats |

### Admin (all require `ADMIN` role)
| Method | Path | Description |
|---|---|---|
| GET/POST | `/admin/buses` | List / create bus |
| PUT/DELETE | `/admin/buses/:id` | Update / delete bus |
| GET/POST | `/admin/counters` | List / create bus company counter with map coordinates |
| PUT/DELETE | `/admin/counters/:id` | Update / delete bus company counter |
| GET/POST | `/admin/routes` | List / create route |
| PUT/DELETE | `/admin/routes/:id` | Update / delete route |
| GET/POST | `/admin/trips` | List (paginated) / create trip |
| PUT/DELETE | `/admin/trips/:id` | Update / delete trip |
| PUT | `/admin/trips/:id/stops` | Assign ordered boarding/rest/dropping stops to a trip |
| GET | `/admin/bookings?status=&cancelledBy=&date=&page=&limit=` | All bookings with status/source/date filters |
| PATCH | `/admin/bookings/:id/status` | Set `CONFIRMED` or `CANCELLED` (with optional `{ reason }`) |
| GET | `/admin/users` | List users (paginated) |
| PATCH | `/admin/users/:id/role` | Change user role (`USER` / `ADMIN`) |
| GET | `/admin/stats` | Dashboard metrics (`userCancelledBookings`, `recentCancellations`, `popularRoutes`, etc.) |

## 5. Booking, Payment & Cancellation Logic

`POST /api/bookings`
```json
{
  "tripId": 12,
  "requirePayment": true,
  "passengers": [
    { "seatNumber": "A1", "name": "Rahim", "phone": "01700000000", "gender": "M" },
    { "seatNumber": "A2", "name": "Karima", "gender": "F" }
  ]
}
```
Steps (inside one `prisma.$transaction`):
1. Validate with Zod (`1` to `4` passengers, valid seat labels, no duplicate seats).
2. Load the trip. Reject if not found, inactive, or already departed in Dhaka time.
3. Create the `Booking` (`PENDING` if `requirePayment: true`, else `CONFIRMED`) with `totalAmount = price * passengers.length`.
4. Create all `BookingSeat` rows. On Prisma `P2002`, roll back and return `409 Conflict`.
5. Return formatted booking with `expiresAt` and `secondsLeft`.

Payment (`POST /api/bookings/:id/pay`):
- Atomically updates `where: { id, status: "PENDING" }` to `CONFIRMED` with `paymentMethod`, generated `paymentRef` (`TXN-...`), and `paidAt`.

Cancellation (`cancelBookingById` inside `prisma.$transaction`):
1. Snapshot `BookingSeat.seatNumber` values into `Booking.cancelledSeats`.
2. Update `where: { id, status: { not: "CANCELLED" } }` with `status: "CANCELLED"`, `cancelledAt: new Date()`, `cancelledBy` (`"USER"` | `"ADMIN"` | `"SYSTEM"`), and `cancelReason`.
3. Delete `BookingSeat` rows for the booking so seats become immediately available again.
4. Reject if already `CANCELLED` (`400`) or if a non-admin attempts to cancel after departure (`400`).

Seats left = `bus.totalSeats - count(BookingSeat for the trip)`.

## 6. Middleware
- `expireUnpaid`: runs on `/api` before route handlers; cancels any `PENDING` booking older than `PAYMENT_WINDOW_MINUTES` (`10`) with `cancelledBy: "SYSTEM"` and `cancelReason: "Payment window expired"`.
- `verifyToken`: reads `Authorization: Bearer ...`, verifies JWT, and sets `req.user = { id, role }`. Responds `401` if missing or invalid.
- `requireRole("ADMIN")`: responds `403` if `req.user.role` does not match.
- `validate(schema)`: parses `req.body ?? {}` with Zod and forwards validation errors (`400`).
- `errorHandler`: catches all errors and returns `{ message }` (plus optional field `errors`) with the right HTTP status without leaking stack traces.

## 7. Security Checklist
- Passwords hashed with `bcryptjs` (`10` salt rounds); password field is never returned.
- JWT payload: `{ id, role }`; secret read from `.env`.
- Auth endpoints protected by `express-rate-limit` (`15` requests per 15 minutes).
- `helmet`, `32kb` JSON body limit, and `CLIENT_URL` CORS allowlist enabled.
- Register always creates role `USER`; admin accounts come from the seed script.
- Users can only read, pay for, or cancel their own bookings (`booking.userId === req.user.id` unless `ADMIN`).

## 8. Seed Data (`prisma/seed.js`)
- Admin: `admin@bus.com` / `Admin@123`
- Test user: `user@bus.com` / `User@123`
