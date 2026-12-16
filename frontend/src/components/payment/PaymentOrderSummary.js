import Link from "next/link";
import { Bus, Loader2, Lock, ShieldCheck, Ticket, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import { methodLabel } from "@/lib/payment";
import { arrivalDateOf, durationMinutes, formatDuration } from "@/lib/trips";

/**
 * Sticky boarding-pass style order summary sidebar with journey timeline,
 * passenger seat pills, fare breakdown, and primary pay action.
 */
export default function PaymentOrderSummary({ booking, method, otpSent, paying, secondsLeft }) {
  const trip = booking.trip;
  const mins = durationMinutes(trip.departureTime, trip.arrivalTime);
  const arrDate = arrivalDateOf(trip);
  const seats = booking.seats || [];

  return (
    <aside className="lg:col-span-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:sticky lg:top-24">
        {/* Emerald boarding-pass header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] p-5 text-white">
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-xl" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100">
              <Bus className="h-3.5 w-3.5" />
              {trip.bus.name}
            </span>
            <Badge className="border-white/25 bg-white/15 text-white hover:bg-white/20">
              {trip.bus.type === "AC" ? "AC Coach" : "Non-AC"}
            </Badge>
          </div>

          <h3 className="relative z-10 mt-2 text-lg font-bold tracking-tight">
            {trip.route.fromCity} → {trip.route.toCity}
          </h3>

          <div className="relative z-10 mt-4 flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
            <div>
              <p className="text-lg font-bold leading-none">{formatTime(trip.departureTime)}</p>
              <p className="mt-1 text-[11px] text-emerald-100">{formatDate(trip.travelDate)}</p>
            </div>

            <div className="flex flex-1 flex-col items-center gap-1 px-2">
              <span className="text-[11px] font-medium text-emerald-100">
                {mins ? formatDuration(mins) : "Direct"}
              </span>
              <div className="h-px w-full border-t border-dashed border-white/40" />
            </div>

            <div className="text-right">
              {trip.arrivalTime ? (
                <>
                  <p className="text-lg font-bold leading-none">{formatTime(trip.arrivalTime)}</p>
                  <p className="mt-1 text-[11px] text-emerald-100">{formatDate(arrDate)}</p>
                </>
              ) : (
                <p className="text-xs text-emerald-100">Arrival TBA</p>
              )}
            </div>
          </div>
        </div>

        {/* Passengers & Seats */}
        <div className="space-y-5 p-5">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Passengers & Seats
              </p>
              <span className="text-xs font-medium text-slate-500">
                {seats.length} {seats.length === 1 ? "seat" : "seats"}
              </span>
            </div>
            <ul className="space-y-2">
              {seats.map((s) => (
                <li
                  key={s.seatNumber}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-sm"
                >
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {s.passengerName}
                  </span>
                  <span className="rounded-md bg-emerald-100/80 px-2 py-0.5 font-mono text-xs font-bold text-emerald-800">
                    Seat {s.seatNumber}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Ticket perforation divider */}
          <div className="relative border-t border-dashed border-slate-200 pt-4">
            <span className="absolute -left-7 -top-2.5 h-5 w-5 rounded-full border border-slate-200 bg-slate-50" />
            <span className="absolute -right-7 -top-2.5 h-5 w-5 rounded-full border border-slate-200 bg-slate-50" />

            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
              Fare Summary
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>
                  Base fare ({seats.length} × {formatPrice(trip.price)})
                </span>
                <span className="font-medium text-slate-900">
                  {formatPrice(trip.price * seats.length)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Convenience & Gateway fee</span>
                <span className="font-semibold text-emerald-600">Free</span>
              </div>
              <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                <span className="font-bold text-slate-900">Total Payable</span>
                <span className="text-xl font-extrabold tabular-nums text-[#00875A]">
                  {formatPrice(booking.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Primary Checkout CTA */}
          <div className="space-y-3 pt-1">
            <Button
              type="submit"
              form="payment-form"
              disabled={paying || secondsLeft <= 0}
              className="h-12 w-full rounded-xl bg-[#00875A] text-sm font-bold text-white shadow-md shadow-emerald-700/20 transition-all hover:bg-[#006F4A] hover:shadow-lg hover:shadow-emerald-700/25 disabled:opacity-60"
            >
              {paying ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Confirming payment...
                </span>
              ) : otpSent ? (
                `Verify OTP & Pay ${formatPrice(booking.totalAmount)}`
              ) : (
                `Continue with ${methodLabel(method)}`
              )}
            </Button>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500">
              <div className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-1.5">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                <span>256-bit SSL</span>
              </div>
              <div className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 py-1.5">
                <Ticket className="h-3.5 w-3.5 text-emerald-600" />
                <span>Instant e-Ticket</span>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
              <span className="inline-flex items-center gap-1 text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Verified checkout
              </span>
              <Link
                href="/my-bookings"
                className="font-medium text-slate-600 underline-offset-4 hover:text-emerald-700 hover:underline"
              >
                Pay later from My Bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
