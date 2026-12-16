"use client";

import { QRCodeSVG } from "qrcode.react";
import { getDisplaySeats } from "@/lib/cancellation";

/**
 * Renders a scannable boarding-pass QR code for confirmed tickets.
 */
export default function TicketQrCode({ booking }) {
  if (!booking || booking.status !== "CONFIRMED") return null;

  const seats = getDisplaySeats(booking).join(",");
  const payload = `BUSGO|BOOKING:${booking.id}|TRIP:${booking.trip?.id || ""}|SEATS:${seats}|REF:${booking.paymentRef || "CONFIRMED"}`;

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-emerald-100 bg-slate-50/80 p-3.5">
      <div className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 shadow-2xs">
        <QRCodeSVG value={payload} size={76} level="M" fgColor="#0F172A" bgColor="#FFFFFF" />
      </div>
      <div className="min-w-0 space-y-1 text-xs">
        <p className="font-bold uppercase tracking-wider text-[#00875A]">Digital Boarding Pass</p>
        <p className="text-slate-600">Present this QR code to the bus supervisor before boarding.</p>
        <p className="truncate font-mono text-[11px] font-semibold text-slate-500">
          Pass ID: BG-{String(booking.id).padStart(5, "0")}
        </p>
      </div>
    </div>
  );
}
