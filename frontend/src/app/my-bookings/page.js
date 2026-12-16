"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Bus,
  Calendar,
  Clock,
  CreditCard,
  Info,
  MapPin,
  Search,
  Ticket,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";
import CancelBookingDialog from "@/components/common/CancelBookingDialog";
import StatusBadge from "@/components/common/StatusBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import { getCancellationMeta, getDisplaySeats } from "@/lib/cancellation";
import { formatDate, formatTime, formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/payment";

const TABS = [
  { key: "ALL", label: "All" },
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PENDING", label: "Pending" },
  { key: "CANCELLED", label: "Cancelled" },
];

export default function MyBookingsPage() {
  const { ready } = useRequireAuth();
  const { data, loading, reload } = useApi(ready ? "/bookings/my" : null, true, {
    pollMs: 15000,
    refreshOnFocus: true,
  });
  const [cancelling, setCancelling] = useState(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("ALL");

  async function confirmCancel(reason) {
    if (!cancelling) return;
    setBusy(true);
    try {
      await api(`/bookings/${cancelling.id}/cancel`, {
        method: "PATCH",
        body: reason ? { reason } : {},
      });
      toast.success("Booking cancelled and seats released");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(null);
      setBusy(false);
    }
  }

  if (!ready || loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 rounded-2xl border border-slate-200 bg-white p-5" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl border border-slate-200 bg-white p-5" />
        ))}
      </div>
    );
  }

  const bookings = data?.data ?? [];
  const filtered = tab === "ALL" ? bookings : bookings.filter((b) => b.status === tab);
  const adminCancelledCount = bookings.filter(
    (b) => b.status === "CANCELLED" && b.cancelledBy === "ADMIN"
  ).length;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header + Filter Tabs */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:px-6">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">My bookings</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Track upcoming journeys, complete pending payments, or view e-tickets.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1">
          {TABS.map((t) => {
            const count = t.key === "ALL" ? bookings.length : bookings.filter((b) => b.status === t.key).length;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="my-bookings-tab-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active ? "bg-emerald-100 text-[#00875A]" : "bg-slate-200/80 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Admin Cancellation Notice Banner */}
      {adminCancelledCount > 0 && tab !== "CONFIRMED" && tab !== "PENDING" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 px-5 py-3.5 text-sm text-rose-900 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            <span>
              <strong>{adminCancelledCount}</strong>{" "}
              {adminCancelledCount === 1 ? "booking was cancelled by BusGo Admin." : "bookings were cancelled by BusGo Admin."} Check the cancellation details below.
            </span>
          </div>
          {tab !== "CANCELLED" && (
            <button
              type="button"
              onClick={() => setTab("CANCELLED")}
              className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-rose-700 shadow-2xs ring-1 ring-rose-200 transition hover:bg-rose-100"
            >
              View cancelled
            </button>
          )}
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#00875A]">
            <Ticket className="h-6 w-6" />
          </div>
          <p className="mt-4 text-base font-bold text-slate-900">You have no bookings yet</p>
          <p className="mt-1 text-sm text-slate-500">Search routes across the country and reserve your first seat.</p>
          <Link href="/" className={buttonVariants() + " mt-5 rounded-xl bg-[#00875A] hover:bg-[#006F4A]"}>
            <Search className="mr-1.5 h-4 w-4" />
            Search for a trip
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 shadow-xs">
          No {tab.toLowerCase()} bookings found.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((b) => {
            const seatList = getDisplaySeats(b);
            const cancelMeta = b.status === "CANCELLED" ? getCancellationMeta(b) : null;

            return (
              <article
                key={b.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs transition-all duration-200 hover:shadow-md ${
                  b.status === "CANCELLED" && b.cancelledBy === "ADMIN"
                    ? "border-rose-200/90 hover:border-rose-300"
                    : "border-slate-200/90 hover:border-emerald-200"
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-slate-400">#{b.id}</span>
                      <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-900 sm:text-lg">
                        <span>{b.trip.route.fromCity}</span>
                        <ArrowRight className="h-4 w-4 text-[#00875A]" />
                        <span>{b.trip.route.toCity}</span>
                      </h2>
                      <StatusBadge status={b.status} />
                      {cancelMeta && (
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cancelMeta.badgeClass}`}
                        >
                          {cancelMeta.userTitle}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-600 sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {formatDate(b.trip.travelDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {formatTime(b.trip.departureTime)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Bus className="h-3.5 w-3.5 text-slate-400" />
                        {b.trip.bus.name}
                      </span>
                    </div>

                    {(b.boardingCounter || b.droppingCounter) && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        {b.boardingCounter && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#00875A]" />
                            Board: <strong className="text-slate-700">{b.boardingCounter.name}</strong>
                          </span>
                        )}
                        {b.droppingCounter && (
                          <span className="inline-flex items-center gap-1">
                            Drop: <strong className="text-slate-700">{b.droppingCounter.name}</strong>
                          </span>
                        )}
                      </div>
                    )}

                    {seatList.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-xs text-slate-400">
                          {b.status === "CANCELLED" ? "Released seats:" : "Seats:"}
                        </span>
                        {seatList.map((seat) => (
                          <span
                            key={seat}
                            className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${
                              b.status === "CANCELLED"
                                ? "border-slate-200 bg-slate-100 text-slate-500 line-through"
                                : "border-emerald-200/80 bg-emerald-50/70 text-emerald-800"
                            }`}
                          >
                            {seat}
                          </span>
                        ))}
                      </div>
                    )}

                    {b.status === "PENDING" && (
                      <p className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1 text-xs font-medium text-amber-800">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        Payment pending — unpaid holds expire automatically.
                      </p>
                    )}

                    {cancelMeta && (
                      <div className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${cancelMeta.bannerClass}`}>
                        <p className="flex flex-wrap items-center gap-1.5 font-semibold">
                          <Info className="h-3.5 w-3.5 shrink-0" />
                          <span>{cancelMeta.sourceLabel}</span>
                          {b.cancelledAt && (
                            <span className="font-normal opacity-80">on {formatDateTime(b.cancelledAt)}</span>
                          )}
                        </p>
                        {b.cancelReason && (
                          <p className="mt-0.5 opacity-90">
                            Reason: <span className="font-medium">{b.cancelReason}</span>
                          </p>
                        )}
                        {b.paymentRef && (
                          <p className="mt-0.5 font-medium text-amber-800">
                            Paid ({b.paymentRef}) — eligible for refund per cancellation policy.
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                    <div className="sm:text-right">
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Total
                      </span>
                      <p className="text-lg font-extrabold tabular-nums text-slate-900">
                        {formatPrice(b.totalAmount)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {b.canPay && (
                        <Link
                          href={`/payment/${b.id}`}
                          className={
                            buttonVariants({ size: "sm" }) +
                            " rounded-xl bg-[#00875A] font-semibold text-white shadow-xs hover:bg-[#006F4A]"
                          }
                        >
                          <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                          Pay now
                        </Link>
                      )}
                      {b.status !== "PENDING" && (
                        <Link
                          href={`/tickets/${b.id}`}
                          className={buttonVariants({ variant: "outline", size: "sm" }) + " rounded-xl font-semibold"}
                        >
                          <Ticket className="mr-1.5 h-3.5 w-3.5" />
                          {b.status === "CANCELLED" ? "Details" : "E-Ticket"}
                        </Link>
                      )}
                      {b.canCancel && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCancelling(b)}
                          className="rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <XCircle className="mr-1.5 h-3.5 w-3.5" />
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <CancelBookingDialog
        booking={cancelling}
        mode="user"
        onOpenChange={(o) => !o && setCancelling(null)}
        onConfirm={confirmCancel}
        loading={busy}
      />
    </div>
  );
}
