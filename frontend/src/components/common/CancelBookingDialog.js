"use client";

import { useState } from "react";
import { AlertTriangle, CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import { ADMIN_CANCEL_REASONS, USER_CANCEL_REASONS, getDisplaySeats } from "@/lib/cancellation";

function CancelBookingBody({ booking, mode, onOpenChange, onConfirm, loading }) {
  const [reason, setReason] = useState("");
  const presets = mode === "admin" ? ADMIN_CANCEL_REASONS : USER_CANCEL_REASONS;
  const seats = getDisplaySeats(booking);
  const wasPaid = Boolean(booking.paymentRef);

  function handleSubmit(e) {
    e.preventDefault();
    onConfirm(reason.trim());
  }

  return (
    <>
      <DialogHeader>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle>
              {mode === "admin" ? `Cancel booking #${booking.id}?` : "Cancel your booking?"}
            </DialogTitle>
            <DialogDescription className="mt-0.5">
              {mode === "admin"
                ? "Seats will be released immediately and the customer will see this cancellation and reason."
                : "Your reserved seats will be released immediately. This action cannot be undone."}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Booking Context Summary */}
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3.5 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-bold text-slate-900">
              {booking.trip?.route?.fromCity} → {booking.trip?.route?.toCity}
            </p>
            <span className="font-mono text-xs font-bold text-slate-500">#{booking.id}</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {formatDate(booking.trip?.travelDate)} · {formatTime(booking.trip?.departureTime)}
            {seats.length > 0 && ` · Seats: ${seats.join(", ")}`}
          </p>
          {mode === "admin" && booking.user && (
            <p className="mt-1 text-xs text-slate-500">
              Passenger account: <strong className="text-slate-700">{booking.user.name}</strong> ({booking.user.email})
            </p>
          )}
          {wasPaid && (
            <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900">
              <CreditCard className="h-3.5 w-3.5 shrink-0 text-amber-700" />
              <span>
                Paid {formatPrice(booking.totalAmount)} ({booking.paymentRef}) — refund status will be shown to the{" "}
                {mode === "admin" ? "passenger" : "account"}.
              </span>
            </div>
          )}
        </div>

        {/* Reason Presets */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-700 sm:text-sm">
            {mode === "admin" ? "Reason shown to customer (optional)" : "Reason for cancellation (optional)"}
          </Label>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((item) => {
              const active = reason === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(active ? "" : item)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    active
                      ? "border-rose-300 bg-rose-50 text-rose-700"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <textarea
            rows={2}
            maxLength={191}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              mode === "admin"
                ? "Add a short note for the passenger (e.g. Coach rescheduled)..."
                : "Add a short note for our team (e.g. Need to travel next week)..."
            }
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-rose-400 focus:bg-white focus:ring-2 focus:ring-rose-500/15"
          />
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className="h-10 rounded-xl px-4"
          >
            Keep booking
          </Button>
          <Button
            type="submit"
            variant="destructive"
            disabled={loading}
            className="h-10 rounded-xl px-5 font-semibold"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Cancelling...
              </span>
            ) : (
              "Confirm cancellation"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

/**
 * Shared cancellation modal supporting reason presets and transparent cross-role feedback.
 */
export default function CancelBookingDialog({ booking, mode = "user", onOpenChange, onConfirm, loading = false }) {
  return (
    <Dialog open={Boolean(booking)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {booking && (
          <CancelBookingBody
            key={booking.id}
            booking={booking}
            mode={mode}
            onOpenChange={onOpenChange}
            onConfirm={onConfirm}
            loading={loading}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
