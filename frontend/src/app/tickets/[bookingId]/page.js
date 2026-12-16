"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle, ArrowLeft, Bus, Clock, CreditCard, ExternalLink, MapPin, Printer, TicketX, User } from "lucide-react";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";
import StatusBadge from "@/components/common/StatusBadge";
import TicketQrCode from "@/components/common/TicketQrCode";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCancellationMeta, getDisplaySeats } from "@/lib/cancellation";
import { formatDate, formatTime, formatPrice } from "@/lib/format";
import { directionsUrl } from "@/lib/map";
import { formatDateTime, methodLabel } from "@/lib/payment";
import { arrivalDateOf, durationMinutes, formatDuration } from "@/lib/trips";

export default function TicketPage() {
  const { bookingId } = useParams();
  const { ready } = useRequireAuth();
  const { data, loading } = useApi(ready ? `/bookings/${bookingId}` : null, true, {
    refreshOnFocus: true,
  });
  const b = data?.data;

  if (!ready || loading) {
    return (
      <div className="mx-auto max-w-lg space-y-4 animate-pulse">
        <div className="h-10 rounded-xl bg-white" />
        <div className="h-[460px] rounded-2xl border border-slate-200 bg-white p-6" />
      </div>
    );
  }

  if (!b) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <TicketX className="mx-auto h-10 w-10 text-slate-400" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">Ticket not found</h1>
        <Link
          href="/my-bookings"
          className="mt-3 inline-flex text-sm font-semibold text-[#00875A] hover:underline"
        >
          Back to my bookings
        </Link>
      </div>
    );
  }

  const mins = durationMinutes(b.trip.departureTime, b.trip.arrivalTime);
  const arrDate = arrivalDateOf(b.trip);
  const cancelMeta = b.status === "CANCELLED" ? getCancellationMeta(b) : null;
  const releasedSeats = getDisplaySeats(b);

  return (
    <div className="animate-fade-up mx-auto max-w-lg space-y-4 px-1 py-2 sm:px-0">
      {/* Top Bar Actions */}
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/my-bookings"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to my bookings</span>
        </Link>

        {b.status === "CONFIRMED" && (
          <Button
            onClick={() => window.print()}
            className="h-9 rounded-xl bg-[#00875A] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#006F4A]"
          >
            <Printer className="mr-1.5 h-3.5 w-3.5" />
            Print ticket
          </Button>
        )}
      </div>

      {/* Pending Payment Alert */}
      {b.status === "PENDING" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 sm:text-sm print:hidden">
          <span className="inline-flex items-center gap-2 font-medium">
            <Clock className="h-4 w-4 text-amber-700" />
            Payment pending. Pay to confirm your seats.
          </span>
          {b.canPay && (
            <Link
              href={`/payment/${b.id}`}
              className="inline-flex h-8 items-center justify-center rounded-xl bg-[#00875A] px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#006F4A]"
            >
              Pay now
            </Link>
          )}
        </div>
      )}

      {/* Boarding-Pass E-Ticket Card */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/5 print:border-slate-300 print:shadow-none">
        {/* Header */}
        <div
          className={`relative overflow-hidden p-6 text-white ${
            b.status === "CANCELLED"
              ? "bg-gradient-to-br from-slate-700 via-slate-800 to-slate-900"
              : "bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857]"
          }`}
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10 blur-xl" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/20 bg-white/15">
                <Bus className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight">BusGo E-Ticket</p>
                <p className="font-mono text-[11px] text-white/80">Booking #{b.id}</p>
              </div>
            </div>
            <StatusBadge status={b.status} />
          </div>

          <div className="relative z-10 mt-5 flex items-center justify-between gap-2">
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              {b.trip.route.fromCity} → {b.trip.route.toCity}
            </h1>
            <Badge className="border-white/25 bg-white/15 text-white">
              {b.trip.bus.type === "AC" ? "AC" : "Non-AC"}
            </Badge>
          </div>
          <p className="relative z-10 mt-1 text-xs font-medium text-white/80">{b.trip.bus.name}</p>

          <div className="relative z-10 mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur-xs">
            <div>
              <p className="text-lg font-bold leading-none">{formatTime(b.trip.departureTime)}</p>
              <p className="mt-1 text-[11px] text-white/80">{formatDate(b.trip.travelDate)}</p>
            </div>
            <div className="flex flex-1 flex-col items-center gap-1 px-2">
              <span className="text-[11px] font-medium text-white/80">
                {mins ? formatDuration(mins) : "Direct"}
              </span>
              <div className="h-px w-full border-t border-dashed border-white/40" />
            </div>
            <div className="text-right">
              {b.trip.arrivalTime ? (
                <>
                  <p className="text-lg font-bold leading-none">{formatTime(b.trip.arrivalTime)}</p>
                  <p className="mt-1 text-[11px] text-white/80">{formatDate(arrDate)}</p>
                </>
              ) : (
                <p className="text-xs text-white/80">Arrival TBA</p>
              )}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6 text-sm">
          {b.status === "CANCELLED" ? (
            <div className="space-y-3">
              <div className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${cancelMeta.bannerClass}`}>
                <p className="flex items-center gap-2 font-bold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{cancelMeta.sourceLabel}</span>
                </p>
                {b.cancelledAt && (
                  <p className="mt-1 text-xs opacity-85">Cancelled on {formatDateTime(b.cancelledAt)}</p>
                )}
                {b.cancelReason && (
                  <p className="mt-1 text-xs">
                    Reason: <strong className="font-semibold">{b.cancelReason}</strong>
                  </p>
                )}
                <p className="mt-2 text-xs opacity-85">
                  This ticket is no longer valid for boarding and its seats have been released.
                </p>
                {b.paymentRef && (
                  <p className="mt-2 rounded-lg bg-amber-100/80 px-2.5 py-1.5 text-xs font-semibold text-amber-900">
                    Paid transaction ({b.paymentRef}) is eligible for refund.
                  </p>
                )}
              </div>

              {releasedSeats.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-slate-500">Released seats:</span>
                  {releasedSeats.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono font-bold text-slate-500 line-through"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Passengers & Seats
                </p>
                <span className="text-xs font-semibold text-slate-500">
                  {b.seats.length} {b.seats.length === 1 ? "seat" : "seats"}
                </span>
              </div>
              <ul className="space-y-2">
                {b.seats.map((s) => (
                  <li
                    key={s.seatNumber}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5"
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {s.passengerName}
                    </span>
                    <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-[#00875A]">
                      Seat {s.seatNumber}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Perforated Ticket Divider */}
          {(b.boardingCounter || b.droppingCounter) && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {b.boardingCounter && (
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-xs">
                  <p className="font-bold uppercase tracking-wider text-[#00875A]">Boarding Counter</p>
                  <p className="mt-1 font-bold text-slate-900">{b.boardingCounter.name}</p>
                  <p className="mt-0.5 text-slate-600">{b.boardingCounter.address}</p>
                  <a
                    href={directionsUrl(b.boardingCounter.latitude, b.boardingCounter.longitude, b.boardingCounter.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#00875A] hover:underline print:hidden"
                  >
                    <MapPin className="h-3 w-3" />
                    Directions
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
              {b.droppingCounter && (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs">
                  <p className="font-bold uppercase tracking-wider text-slate-500">Dropping Point</p>
                  <p className="mt-1 font-bold text-slate-900">{b.droppingCounter.name}</p>
                  <p className="mt-0.5 text-slate-600">{b.droppingCounter.address}</p>
                  <a
                    href={directionsUrl(b.droppingCounter.latitude, b.droppingCounter.longitude, b.droppingCounter.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-semibold text-[#00875A] hover:underline print:hidden"
                  >
                    <MapPin className="h-3 w-3" />
                    Directions
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          <div className="relative border-t border-dashed border-slate-200 pt-4">
            <span className="absolute -left-9 -top-3 h-6 w-6 rounded-full border border-slate-200 bg-slate-50 print:hidden" />
            <span className="absolute -right-9 -top-3 h-6 w-6 rounded-full border border-slate-200 bg-slate-50 print:hidden" />

            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {b.status === "CONFIRMED" ? "Total paid" : "Total fare"}
              </span>
              <span
                className={`text-2xl font-extrabold tabular-nums ${
                  b.status === "CANCELLED" ? "text-slate-500 line-through" : "text-[#00875A]"
                }`}
              >
                {formatPrice(b.totalAmount)}
              </span>
            </div>

            {b.paymentRef && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-500">
                <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>
                  Paid via <strong className="font-semibold text-slate-800">{methodLabel(b.paymentMethod)}</strong> on{" "}
                  {formatDateTime(b.paidAt)} · Txn ID:{" "}
                  <span className="font-mono font-semibold text-slate-800">{b.paymentRef}</span>
                </span>
              </div>
            )}

            <div className="pt-2">
              <TicketQrCode booking={b} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
