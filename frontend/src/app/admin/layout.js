"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Bus,
  CalendarClock,
  LayoutDashboard,
  Map,
  MapPin,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";

const NAV_GROUPS = [
  {
    label: "Overview",
    items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Fleet & Network",
    items: [
      { href: "/admin/buses", label: "Buses", icon: Bus },
      { href: "/admin/counters", label: "Counters", icon: MapPin },
      { href: "/admin/routes", label: "Routes", icon: Map },
      { href: "/admin/trips", label: "Trips", icon: CalendarClock },
    ],
  },
  {
    label: "Customers & Orders",
    items: [
      { href: "/admin/bookings", label: "Bookings", icon: Ticket },
      { href: "/admin/users", label: "Users", icon: Users },
    ],
  },
];

// Protects every page under /admin and renders the command-center sidebar
export default function AdminLayout({ children }) {
  const { ready } = useRequireAuth("ADMIN");
  const pathname = usePathname();
  const { data: statsData } = useApi(ready ? "/admin/stats" : null, true, {
    pollMs: 15000,
    refreshOnFocus: true,
  });
  const userCancelledCount = statsData?.data?.userCancelledBookings ?? 0;

  if (!ready) {
    return (
      <div className="flex flex-col gap-6 animate-pulse md:flex-row">
        <div className="h-80 rounded-2xl border border-slate-200 bg-white md:w-64" />
        <div className="h-96 flex-1 rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up flex flex-col gap-6 md:flex-row md:items-start">
      <aside className="md:w-64 md:shrink-0">
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm md:sticky md:top-24">
          {/* Branded Admin Header */}
          <div className="hidden bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] p-4 text-white md:block">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-xs">
                <ShieldCheck className="h-4.5 w-4.5 text-white" />
              </span>
              <div>
                <p className="font-heading text-sm font-bold leading-tight">BusGo Admin</p>
                <p className="flex items-center gap-1.5 text-[11px] text-emerald-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Operations Console
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Groups */}
          <nav className="flex gap-1.5 overflow-x-auto p-2.5 md:flex-col md:gap-4 md:p-3">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="flex gap-1.5 md:flex-col md:gap-1">
                <p className="hidden px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 md:block">
                  {group.label}
                </p>
                {group.items.map((l) => {
                  const Icon = l.icon;
                  const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
                  const showCancelBadge = l.href === "/admin/bookings" && userCancelledCount > 0;

                  return (
                    <Link
                      key={l.href}
                      href={l.href}
                      scroll={false}
                      className={`relative inline-flex items-center justify-between gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        active ? "text-white" : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="admin-nav-active"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-[#00875A] shadow-xs shadow-emerald-700/20"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-2.5">
                        <Icon className={`h-4 w-4 shrink-0 ${active ? "text-emerald-100" : "text-slate-400"}`} />
                        <span>{l.label}</span>
                      </span>
                      {showCancelBadge && (
                        <span
                          title={`${userCancelledCount} booking(s) cancelled by customers`}
                          className={`relative z-10 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            active ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {userCancelledCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* Footer quick link */}
          <div className="hidden border-t border-slate-100 p-2.5 md:block">
            <Link
              href="/"
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-500 transition hover:bg-emerald-50/70 hover:text-[#00875A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Passenger Site
            </Link>
          </div>
        </div>
      </aside>

      <section className="min-w-0 flex-1 space-y-5">{children}</section>
    </div>
  );
}
