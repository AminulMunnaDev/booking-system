const prisma = require("../config/prisma");
const AppError = require("./AppError");

// Marks the booking CANCELLED, snapshots released seats + cancellation metadata,
// and deletes its seat rows so the seats become free again atomically.
async function cancelBookingById(bookingId, { cancelledBy = null, cancelReason = null } = {}) {
  const cleanReason = cancelReason ? String(cancelReason).trim().slice(0, 191) : null;

  return prisma.$transaction(async (tx) => {
    const seats = await tx.bookingSeat.findMany({
      where: { bookingId },
      select: { seatNumber: true },
    });
    const cancelledSeats = seats.length > 0 ? seats.map((s) => s.seatNumber).join(", ") : null;

    const updated = await tx.booking.updateMany({
      where: {
        id: bookingId,
        status: { not: "CANCELLED" },
      },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelledBy,
        cancelReason: cleanReason || null,
        cancelledSeats,
      },
    });

    if (updated.count === 0) {
      throw new AppError("This booking is already cancelled", 400);
    }

    await tx.bookingSeat.deleteMany({ where: { bookingId } });
  });
}

module.exports = cancelBookingById;
