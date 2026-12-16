"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, TrendingUp, UserX } from "lucide-react";
import useApi from "@/hooks/useApi";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/admin/StatCard";
import AdminTrendCharts from "@/components/admin/AdminTrendCharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCancellationMeta, getDisplaySeats } from "@/lib/cancellation";
import { formatPrice } from "@/lib/format";
import { formatDateTime } from "@/lib/payment";

export default function AdminDashboardPage() {
  const { data, loading } = useApi("/admin/stats", true, {
    pollMs: 15000,
    refreshOnFocus: true,
  });
  const s = data?.data;
  const maxBookings = s?.popularRoutes?.length
    ? Math.max(...s.popularRoutes.map((r) => r.bookingCount), 1)
    : 1;

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" />

      {loading && (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-28 rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
          <div className="h-56 rounded-2xl border border-slate-200 bg-white" />
        </div>
      )}

      {s && (
        <div className="animate-fade-up space-y-6">
          {/* Customer Cancellation Alert Banner */}
          {s.userCancelledBookings > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3.5 text-sm text-amber-950 shadow-2xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-5 w-5 shrink-0 text-amber-700" />
                <span>
                  <strong>{s.userCancelledBookings}</strong>{" "}
                  {s.userCancelledBookings === 1
                    ? "booking was cancelled by a customer."
                    : "bookings were cancelled by customers."}{" "}
                  Released seats are automatically available again.
                </span>
              </div>
              <Link
                href="/admin/bookings?cancelledBy=USER"
                className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 shadow-2xs ring-1 ring-amber-200 transition hover:bg-amber-100"
              >
                Inspect customer cancellations
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard title="Total bookings" value={s.totalBookings} />
            <StatCard title="Revenue" value={`BDT ${s.totalRevenue.toLocaleString()}`} />
            <StatCard title="Bookings today" value={s.bookingsToday} />
            <StatCard title="Customer cancelled" value={s.userCancelledBookings ?? 0} />
            <StatCard title="All cancelled" value={s.cancelledBookings} />
            <StatCard title="Users" value={s.totalUsers} />
            <StatCard title="Total trips" value={s.totalTrips} />
            <StatCard title="Upcoming trips" value={s.upcomingTrips} />
          </div>

          <AdminTrendCharts dailyTrend={s.dailyTrend} />

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-slate-200/80 shadow-xs">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <TrendingUp className="h-4 w-4 text-[#00875A]" />
                  Popular routes
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {s.popularRoutes.length === 0 ? (
                  <p className="text-sm text-slate-500">No bookings yet.</p>
                ) : (
                  <ul className="space-y-3.5 text-sm">
                    {s.popularRoutes.map((r) => {
                      const widthPct = Math.max(8, Math.round((r.bookingCount / maxBookings) * 100));
                      return (
                        <li key={r.routeId} className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                              <span>{r.fromCity}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
                              <span>{r.toCity}</span>
                            </span>
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#00875A]">
                              {r.bookingCount} bookings
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#00875A] to-emerald-400 transition-all duration-500"
                              style={{ width: `${widthPct}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* Recent Cancellations Feed */}
            <Card className="rounded-2xl border-slate-200/80 shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <UserX className="h-4 w-4 text-rose-600" />
                  Recent cancellations
                </CardTitle>
                <Link
                  href="/admin/bookings?status=CANCELLED"
                  className="text-xs font-semibold text-[#00875A] hover:underline"
                >
                  View all
                </Link>
              </CardHeader>
              <CardContent className="pt-4">
                {!s.recentCancellations?.length ? (
                  <p className="text-sm text-slate-500">No cancelled bookings recorded yet.</p>
                ) : (
                  <ul className="space-y-3 text-xs sm:text-sm">
                    {s.recentCancellations.map((b) => {
                      const meta = getCancellationMeta(b);
                      const seats = getDisplaySeats(b);
                      return (
                        <li
                          key={b.id}
                          className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-slate-200"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold text-slate-400">#{b.id}</span>
                              <span className="font-bold text-slate-900">
                                {b.trip?.route?.fromCity} → {b.trip?.route?.toCity}
                              </span>
                            </div>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                            >
                              {meta.adminTag}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                            <span>
                              {b.user?.name || "Passenger"}
                              {seats.length > 0 && ` · Seats: ${seats.join(", ")}`}
                            </span>
                            <span className="font-semibold text-slate-800">{formatPrice(b.totalAmount)}</span>
                          </div>
                          {(b.cancelReason || b.cancelledAt) && (
                            <p className="mt-1 text-[11px] text-slate-500">
                              {b.cancelReason ? `“${b.cancelReason}”` : "No reason provided"}
                              {b.cancelledAt && ` · ${formatDateTime(b.cancelledAt)}`}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
