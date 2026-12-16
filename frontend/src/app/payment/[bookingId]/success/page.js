"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Hash,
  Home,
  ReceiptText,
  Ticket,
  User,
} from "lucide-react";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";
import TripSummary from "@/components/trips/TripSummary";
import StatusBadge from "@/components/common/StatusBadge";
import TicketQrCode from "@/components/common/TicketQrCode";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { formatDateTime, methodLabel } from "@/lib/payment";

function ReceiptRow({ label, value, mono = false, highlight = false }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
      <span className="text-slate-500">{label}</span>
      <span
        className={`text-right ${mono ? "font-mono" : ""} ${
          highlight ? "text-base font-extrabold text-[#00875A]" : "font-semibold text-slate-900"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function PaymentSuccessPage() {
  const { bookingId } = useParams();
  const router = useRouter();
  const { ready } = useRequireAuth();
  const { data, loading } = useApi(ready ? `/bookings/${bookingId}` : null);
  const b = data?.data;

  // Not paid yet: send the user back to the payment page
  useEffect(() => {
    if (b && b.status === "PENDING") router.replace(`/payment/${bookingId}`);
  }, [b, bookingId, router]);

  if (!ready || loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-5 animate-pulse">
        <div className="h-44 rounded-2xl border border-slate-200 bg-white p-6" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white p-6" />
      </div>
    );
  }

  if (!b) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="font-semibold text-slate-900">Booking not found.</p>
        <Link href="/my-bookings" className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline">
          Go to my bookings
        </Link>
      </div>
    );
  }

  if (b.status !== "CONFIRMED") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-slate-600">
          This booking is not confirmed.{" "}
          <Link href="/my-bookings" className="font-semibold text-emerald-700 hover:underline">
            Go to my bookings
          </Link>
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto max-w-2xl space-y-5"
    >
      {/* Segment 1: Celebration Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] p-6 text-center text-white shadow-md sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-emerald-950/20 blur-2xl" />

        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.08 }}
          className="relative z-10 mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/25 bg-white/15 shadow-sm backdrop-blur-xs"
        >
          <CheckCircle2 className="h-9 w-9 text-white" />
        </motion.div>

        <div className="relative z-10 mt-4 space-y-1.5">
          <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-emerald-50">
            E-Ticket Confirmed
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Payment successful</h1>
          <p className="text-sm text-emerald-100">
            Your seats are locked and your digital boarding pass is ready.
          </p>
        </div>
      </section>

      {/* Segment 2: Payment Receipt + Scannable QR */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Transaction Receipt
            </h2>
          </div>
          <StatusBadge status={b.status} />
        </div>

        <div className="divide-y divide-slate-100">
          <ReceiptRow label="Amount paid" value={formatPrice(b.totalAmount)} highlight />
          <ReceiptRow
            label="Payment method"
            value={
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                {methodLabel(b.paymentMethod)}
              </span>
            }
          />
          <ReceiptRow label="Transaction ID" value={b.paymentRef || "-"} mono />
          <ReceiptRow label="Paid on" value={formatDateTime(b.paidAt)} />
          <ReceiptRow
            label="Booking reference"
            value={
              <span className="inline-flex items-center gap-1">
                <Hash className="h-3.5 w-3.5 text-slate-400" />
                {b.id}
              </span>
            }
            mono
          />
        </div>

        <TicketQrCode booking={b} />
      </section>

      {/* Segment 3: Trip & Passenger Details */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
        <TripSummary trip={b.trip} />

        <div className="mt-4 border-t border-dashed border-slate-200 pt-4">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
            Passengers & Assigned Seats
          </p>
          <ul className="space-y-2">
            {b.seats.map((s) => (
              <li
                key={s.seatNumber}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-sm"
              >
                <span className="flex items-center gap-2 font-medium text-slate-700">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {s.passengerName}
                </span>
                <span className="rounded-md bg-emerald-100/80 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                  Seat {s.seatNumber}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Segment 4: Primary Next Actions */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Link
          href={`/tickets/${b.id}`}
          className={
            buttonVariants() +
            " h-11 flex-1 rounded-xl bg-[#00875A] font-semibold text-white shadow-sm hover:bg-[#006F4A]"
          }
        >
          <Ticket className="mr-1.5 h-4 w-4" />
          View E-Ticket
          <ArrowRight className="ml-1.5 h-4 w-4" />
        </Link>
        <Link
          href="/my-bookings"
          className={buttonVariants({ variant: "outline" }) + " h-11 flex-1 rounded-xl font-semibold"}
        >
          My Bookings
        </Link>
        <Link
          href="/"
          className={buttonVariants({ variant: "ghost" }) + " h-11 flex-1 rounded-xl font-medium text-slate-600"}
        >
          <Home className="mr-1.5 h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </motion.div>
  );
}
