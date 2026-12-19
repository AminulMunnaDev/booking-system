"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import useApi from "@/hooks/useApi";
import PageHeader from "@/components/common/PageHeader";
import CancelBookingDialog from "@/components/common/CancelBookingDialog";
import StatusBadge from "@/components/common/StatusBadge";
import DataTable from "@/components/admin/DataTable";
import Pagination from "@/components/admin/Pagination";
import { selectClass } from "@/components/admin/FormField";
import { Button } from "@/components/ui/button";
import { getCancellationMeta, getDisplaySeats } from "@/lib/cancellation";
import { formatDateTime } from "@/lib/payment";

function AdminBookingsContent() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") || "";
  const initialCancelledBy = searchParams.get("cancelledBy") || "";

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState(initialCancelledBy ? "CANCELLED" : initialStatus);
  const [cancelledBy, setCancelledBy] = useState(initialCancelledBy);

  const params = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) params.set("status", status);
  if (cancelledBy) params.set("cancelledBy", cancelledBy);

  const query = `/admin/bookings?${params.toString()}`;
  const { data, loading, reload } = useApi(query, true, {
    pollMs: 15000,
    refreshOnFocus: true,
  });
  const [cancelling, setCancelling] = useState(null);
  const [busy, setBusy] = useState(false);

  async function setBookingStatus(id, newStatus, reason) {
    const body = { status: newStatus };
    if (reason) body.reason = reason;
    await api(`/admin/bookings/${id}/status`, { method: "PATCH", body });
  }

  async function confirmBooking(b) {
    try {
      await setBookingStatus(b.id, "CONFIRMED");
      toast.success("Booking confirmed");
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function confirmCancel(reason) {
    if (!cancelling) return;
    setBusy(true);
    try {
      await setBookingStatus(cancelling.id, "CANCELLED", reason);
      toast.success("Booking cancelled and seats released");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setCancelling(null);
      setBusy(false);
    }
  }

  const columns = [
    { header: "ID", cell: (b) => <span className="font-mono text-xs font-bold text-slate-600">#{b.id}</span> },
    {
      header: "Customer",
      cell: (b) => (
        <div>
          <p className="font-medium text-slate-900">{b.user?.name}</p>
          <p className="text-xs text-slate-500">{b.user?.email}</p>
        </div>
      ),
    },
    {
      header: "Trip",
      cell: (b) => (
        <div>
          <p className="font-medium text-slate-900">
            {b.trip.route.fromCity} → {b.trip.route.toCity}
          </p>
          <p className="text-xs text-slate-500">
            {b.trip.travelDate} at {b.trip.departureTime}
          </p>
        </div>
      ),
    },
    {
      header: "Seats",
      cell: (b) => {
        const seats = getDisplaySeats(b);
        if (seats.length === 0) return "-";
        return (
          <div>
            <span className={b.status === "CANCELLED" ? "text-slate-400 line-through" : "font-medium text-slate-800"}>
              {seats.join(", ")}
            </span>
            {b.status === "CANCELLED" && (
              <span className="block text-[10px] font-medium text-slate-400">Released</span>
            )}
          </div>
        );
      },
    },
    { header: "Amount", cell: (b) => <span className="font-semibold">BDT {b.totalAmount}</span> },
    {
      header: "Status & Details",
      cell: (b) => {
        const meta = b.status === "CANCELLED" ? getCancellationMeta(b) : null;
        return (
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge status={b.status} />
              {meta && (
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}>
                  {meta.adminTag}
                </span>
              )}
            </div>
            {b.status === "CANCELLED" && (b.cancelReason || b.cancelledAt) && (
              <p className="max-w-[220px] text-[11px] leading-snug text-slate-500">
                {b.cancelReason && <span className="font-medium text-slate-700">{b.cancelReason}</span>}
                {b.cancelReason && b.cancelledAt && " · "}
                {b.cancelledAt && formatDateTime(b.cancelledAt)}
              </p>
            )}
          </div>
        );
      },
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (b) => (
        <div className="flex justify-end gap-2">
          {b.status === "PENDING" && (
            <Button size="sm" className="rounded-lg bg-[#00875A] hover:bg-[#006F4A]" onClick={() => confirmBooking(b)}>
              Confirm
            </Button>
          )}
          {b.status !== "CANCELLED" && (
            <Button variant="destructive" size="sm" className="rounded-lg" onClick={() => setCancelling(b)}>
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Bookings" subtitle="Review passenger reservations, confirm holds, and monitor cancellations.">
        <select
          className={`${selectClass} w-40`}
          value={status}
          onChange={(e) => {
            const nextStatus = e.target.value;
            setStatus(nextStatus);
            if (nextStatus !== "CANCELLED") setCancelledBy("");
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <select
          className={`${selectClass} w-44`}
          value={cancelledBy}
          onChange={(e) => {
            const source = e.target.value;
            setCancelledBy(source);
            if (source) setStatus("CANCELLED");
            setPage(1);
          }}
        >
          <option value="">All cancel sources</option>
          <option value="USER">Cancelled by Customer</option>
          <option value="ADMIN">Cancelled by Admin</option>
          <option value="SYSTEM">Auto-Expired</option>
        </select>
      </PageHeader>

      <DataTable columns={columns} rows={data?.data ?? []} loading={loading} emptyText="No bookings found." />
      <Pagination page={page} totalPages={data?.totalPages} onPage={setPage} />

      <CancelBookingDialog
        booking={cancelling}
        mode="admin"
        onOpenChange={(o) => !o && setCancelling(null)}
        onConfirm={confirmCancel}
        loading={busy}
      />
    </div>
  );
}

export default function AdminBookingsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />}>
      <AdminBookingsContent />
    </Suspense>
  );
}
