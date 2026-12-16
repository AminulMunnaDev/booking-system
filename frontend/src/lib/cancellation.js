export const USER_CANCEL_REASONS = [
  "Change of plans",
  "Booked wrong date or seats",
  "Found another trip",
  "Personal emergency",
];

export const ADMIN_CANCEL_REASONS = [
  "Schedule change / bus issue",
  "Requested by passenger",
  "Duplicate or unpaid hold",
  "Operational cancellation",
];

const SOURCE_META = {
  USER: {
    sourceLabel: "Cancelled by customer",
    userTitle: "Cancelled by you",
    adminTag: "By Customer",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    bannerClass: "border-slate-200 bg-slate-50/90 text-slate-800",
  },
  ADMIN: {
    sourceLabel: "Cancelled by BusGo Admin",
    userTitle: "Cancelled by Admin",
    adminTag: "By Admin",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
    bannerClass: "border-rose-200 bg-rose-50/80 text-rose-900",
  },
  SYSTEM: {
    sourceLabel: "Payment window expired",
    userTitle: "Expired (Unpaid hold)",
    adminTag: "Auto-Expired",
    badgeClass: "border-slate-200 bg-slate-100 text-slate-600",
    bannerClass: "border-amber-200 bg-amber-50/80 text-amber-900",
  },
};

export function getCancellationMeta(booking) {
  return (
    SOURCE_META[booking?.cancelledBy] || {
      sourceLabel: "Cancelled",
      userTitle: "Booking cancelled",
      adminTag: "Cancelled",
      badgeClass: "border-rose-200 bg-rose-50 text-rose-700",
      bannerClass: "border-rose-200 bg-rose-50/70 text-rose-900",
    }
  );
}

export function getDisplaySeats(booking) {
  if (booking?.seats?.length > 0) {
    return booking.seats.map((s) => s.seatNumber);
  }
  return booking?.cancelledSeats || [];
}
