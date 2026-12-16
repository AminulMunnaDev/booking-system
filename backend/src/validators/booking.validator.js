const { z } = require("zod");
const { PAYMENT_METHODS } = require("../utils/payment");

const passengerSchema = z.object({
  seatNumber: z.string().trim().regex(/^[A-Z]\d{1,2}$/, "Invalid seat number"),
  name: z.string().trim().min(2, "Passenger name is required"),
  phone: z.string().trim().regex(/^[0-9+\-\s]{7,15}$/, "Enter a valid phone number").optional(),
  gender: z.enum(["M", "F", "O"]).optional(),
});

// requirePayment: true  -> booking starts as PENDING and must be paid within the payment window
// requirePayment: false -> booking is CONFIRMED immediately (default, the mobile app still works)
const createBookingSchema = z
  .object({
    tripId: z.coerce.number().int().positive("Trip is required"),
    boardingCounterId: z.coerce.number().int().positive().optional().nullable(),
    droppingCounterId: z.coerce.number().int().positive().optional().nullable(),
    passengers: z
      .array(passengerSchema)
      .min(1, "Select at least one seat")
      .max(4, "You can book at most 4 seats at a time"),
    requirePayment: z.boolean().optional(),
  })
  .refine((v) => new Set(v.passengers.map((p) => p.seatNumber)).size === v.passengers.length, {
    message: "The same seat was selected twice",
    path: ["passengers"],
  });

const paymentSchema = z.object({
  method: z.enum(PAYMENT_METHODS, { error: "Choose a valid payment method" }),
});

const cancelBookingSchema = z.object({
  reason: z.string().trim().max(191, "Reason must be at most 191 characters").optional().or(z.literal("")),
});

const bookingStatusSchema = z.object({
  status: z.enum(["CONFIRMED", "CANCELLED"], { error: "Status must be CONFIRMED or CANCELLED" }),
  reason: z.string().trim().max(191, "Reason must be at most 191 characters").optional().or(z.literal("")),
});

const roleSchema = z.object({
  role: z.enum(["USER", "ADMIN"], { error: "Role must be USER or ADMIN" }),
});

const adminBookingQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).optional(),
  cancelledBy: z.enum(["USER", "ADMIN", "SYSTEM"]).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional(),
});

module.exports = {
  createBookingSchema,
  paymentSchema,
  cancelBookingSchema,
  bookingStatusSchema,
  roleSchema,
  adminBookingQuerySchema,
};
