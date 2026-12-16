const prisma = require("../config/prisma");
const { dhakaNow } = require("../utils/dhakaTime");
const { bookingInclude, formatBooking } = require("../utils/formatBooking");

function toDhakaDateKey(date) {
  return new Date(new Date(date).getTime() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function formatDayShort(dateKey) {
  return new Date(`${dateKey}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

// GET /api/admin/stats
async function getStats(req, res, next) {
  try {
    const today = dhakaNow().date;
    const startOfToday = new Date(`${today}T00:00:00+06:00`); // midnight in Dhaka
    const sevenDaysStart = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);

    const [
      totalBookings,
      confirmedBookings,
      pendingBookings,
      cancelledBookings,
      userCancelledBookings,
      revenue,
      bookingsToday,
      totalUsers,
      totalTrips,
      upcomingTrips,
      routes,
      recentCancellations,
      recentWeekBookings,
    ] = await Promise.all([
      prisma.booking.count({ where: { status: { not: "CANCELLED" } } }),
      prisma.booking.count({ where: { status: "CONFIRMED" } }),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.count({ where: { status: "CANCELLED" } }),
      prisma.booking.count({ where: { status: "CANCELLED", cancelledBy: "USER" } }),
      prisma.booking.aggregate({ _sum: { totalAmount: true }, where: { status: "CONFIRMED" } }),
      prisma.booking.count({ where: { status: { not: "CANCELLED" }, createdAt: { gte: startOfToday } } }),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.trip.count(),
      prisma.trip.count({
        where: { isActive: true, travelDate: { gte: new Date(`${today}T00:00:00.000Z`) } },
      }),
      prisma.route.findMany({
        include: {
          trips: {
            select: {
              _count: { select: { bookings: { where: { status: { not: "CANCELLED" } } } } },
            },
          },
        },
      }),
      prisma.booking.findMany({
        where: { status: "CANCELLED" },
        orderBy: [{ cancelledAt: "desc" }, { createdAt: "desc" }],
        take: 6,
        include: { ...bookingInclude, user: true },
      }),
      prisma.booking.findMany({
        where: { createdAt: { gte: sevenDaysStart } },
        select: { createdAt: true, status: true, totalAmount: true },
      }),
    ]);

    const dayBuckets = new Map();
    for (let i = 6; i >= 0; i--) {
      const key = toDhakaDateKey(startOfToday.getTime() - i * 24 * 60 * 60 * 1000);
      dayBuckets.set(key, {
        date: key,
        label: formatDayShort(key),
        bookings: 0,
        confirmed: 0,
        cancelled: 0,
        revenue: 0,
      });
    }

    recentWeekBookings.forEach((b) => {
      const key = toDhakaDateKey(b.createdAt);
      const bucket = dayBuckets.get(key);
      if (!bucket) return;
      if (b.status === "CANCELLED") {
        bucket.cancelled += 1;
      } else {
        bucket.bookings += 1;
        if (b.status === "CONFIRMED") {
          bucket.confirmed += 1;
          bucket.revenue += b.totalAmount;
        }
      }
    });

    const popularRoutes = routes
      .map((r) => ({
        routeId: r.id,
        fromCity: r.fromCity,
        toCity: r.toCity,
        bookingCount: r.trips.reduce((sum, t) => sum + t._count.bookings, 0),
      }))
      .filter((r) => r.bookingCount > 0)
      .sort((a, b) => b.bookingCount - a.bookingCount)
      .slice(0, 5);

    res.json({
      data: {
        totalBookings,
        confirmedBookings,
        pendingBookings,
        cancelledBookings,
        userCancelledBookings,
        totalRevenue: revenue._sum.totalAmount || 0,
        bookingsToday,
        totalUsers,
        totalTrips,
        upcomingTrips,
        popularRoutes,
        recentCancellations: recentCancellations.map(formatBooking),
        dailyTrend: [...dayBuckets.values()],
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
