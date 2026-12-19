"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Bus,
  CalendarCheck,
  CalendarClock,
  MapPin,
  Ticket,
  TrendingUp,
  Users,
  UserX,
  XCircle,
} from "lucide-react";
import useApi from "@/hooks/useApi";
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
      {/* Executive Command Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] p-6 text-white shadow-md shadow-emerald-950/10 sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-emerald-950/20 blur-2xl" />

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-block rounded-full border border-white/25 bg-white/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider">
              Live Operations Overview
            </span>
            <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">
              BusGo Command Center
            </h1>
            <p className="text-xs text-emerald-100 sm:text-sm">
              Monitor live ticket revenue, fleet schedules, counter locations, and customer cancellations in real time.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/trips"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#00875A] shadow-xs transition hover:bg-emerald-50"
            >
              <CalendarClock className="h-3.5 w-3.5" />
              Manage Trips
            </Link>
            <Link
              href="/admin/counters"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/25"
            >
              <MapPin className="h-3.5 w-3.5" />
              Bus Counters
            </Link>
          </div>
        </div>
      </section>

      {loading && (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-28 rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
            <div className="h-64 rounded-2xl border border-slate-200 bg-white" />
          </div>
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

          {/* KPI Metric Grid */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="Confirmed Revenue"
              value={`BDT ${s.totalRevenue.toLocaleString()}`}
              hint="Total paid tickets"
              icon={Banknote}
              accent="emerald"
            />
            <StatCard
              title="Active Bookings"
              value={s.totalBookings}
              hint={`${s.bookingsToday} booked today`}
              icon={Ticket}
              accent="emerald"
            />
            <StatCard
              title="Customer Cancelled"
              value={s.userCancelledBookings ?? 0}
              hint="User-initiated"
              icon={UserX}
              accent="amber"
            />
            <StatCard
              title="All Cancelled"
              value={s.cancelledBookings}
              hint="User, admin & expired"
              icon={XCircle}
              accent="rose"
            />
            <StatCard
              title="Bookings Today"
              value={s.bookingsToday}
              icon={CalendarCheck}
              accent="emerald"
            />
            <StatCard
              title="Upcoming Trips"
              value={s.upcomingTrips}
              hint={`Out of ${s.totalTrips} total`}
              icon={CalendarClock}
              accent="slate"
            />
            <StatCard
              title="Total Trips"
              value={s.totalTrips}
              icon={Bus}
              accent="slate"
            />
            <StatCard
              title="Registered Users"
              value={s.totalUsers}
              icon={Users}
              accent="slate"
            />
          </div>

          {/* 7-Day Recharts Analytics */}
          <AdminTrendCharts dailyTrend={s.dailyTrend} />

          {/* Popular Routes & Recent Cancellations */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="rounded-2xl border-slate-200/80 shadow-xs">
              <CardHeader className="border-b border-slate-100 pb-3">
                <CardTitle className="flex items-center gap-2 font-heading text-base font-bold text-slate-900">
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
                              <ArrowRight className="h-3.5 w-3.5 text-[#00875A]" />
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

            <Card className="rounded-2xl border-slate-200/80 shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
                <CardTitle className="flex items-center gap-2 font-heading text-base font-bold text-slate-900">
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
