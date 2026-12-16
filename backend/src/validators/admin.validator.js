const { z } = require("zod");

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be HH:MM (24 hour)");

const busSchema = z.object({
  name: z.string().trim().min(2, "Bus name is required"),
  plateNo: z.string().trim().min(3, "Plate number is required"),
  type: z.enum(["AC", "NON_AC"], { error: "Type must be AC or NON_AC" }),
  totalSeats: z.coerce.number().int().min(1).max(60).default(40),
});

const routeSchema = z
  .object({
    fromCity: z.string().trim().min(2, "From city is required"),
    toCity: z.string().trim().min(2, "To city is required"),
    distanceKm: z.coerce.number().int().positive().optional().nullable(),
  })
  .refine((v) => v.fromCity.toLowerCase() !== v.toCity.toLowerCase(), {
    message: "From and To cities must be different",
    path: ["toCity"],
  });

const tripSchema = z.object({
  routeId: z.coerce.number().int().positive("Route is required"),
  busId: z.coerce.number().int().positive("Bus is required"),
  travelDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .refine((v) => !isNaN(Date.parse(v)), "Invalid date"),
  departureTime: time,
  arrivalTime: time.optional().nullable(),
  price: z.coerce.number().int().positive("Price must be greater than 0"),
  isActive: z.boolean().default(true),
});

const counterSchema = z.object({
  busId: z.coerce.number().int().positive().optional().nullable(),
  city: z.string().trim().min(2, "City is required"),
  name: z.string().trim().min(2, "Counter name is required"),
  address: z.string().trim().min(3, "Address is required"),
  landmark: z.string().trim().max(191).optional().nullable(),
  phone: z.string().trim().max(30).optional().nullable(),
  latitude: z.coerce.number().min(-90, "Latitude must be >= -90").max(90, "Latitude must be <= 90"),
  longitude: z.coerce.number().min(-180, "Longitude must be >= -180").max(180, "Longitude must be <= 180"),
});

const tripStopsSchema = z.object({
  stops: z.array(
    z.object({
      counterId: z.coerce.number().int().positive("Counter is required"),
      type: z.enum(["BOARDING", "REST", "DROPPING"]),
      stopTime: z.string().trim().max(10).optional().nullable(),
    })
  ),
});

module.exports = { busSchema, routeSchema, tripSchema, counterSchema, tripStopsSchema };
