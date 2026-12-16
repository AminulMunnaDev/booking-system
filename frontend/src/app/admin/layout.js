"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bus, CalendarClock, LayoutDashboard, Map, MapPin, Ticket, Users } from "lucide-react";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/buses", label: "Buses", icon: Bus },
  { href: "/admin/counters", label: "Counters", icon: MapPin },
  { href: "/admin/routes", label: "Routes", icon: Map },
  { href: "/admin/trips", label: "Trips", icon: CalendarClock },
  { href: "/admin/bookings", label: "Bookings", icon: Ticket },
  { href: "/admin/users", label: "Users", icon: Users },
];

// Protects every page under /admin and adds the sidebar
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
        <div className="h-64 rounded-2xl border border-slate-200 bg-white md:w-56" />
        <div className="h-96 flex-1 rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  return (
    <div className="animate-fade-up flex flex-col gap-6 md:flex-row">
      <aside className="md:w-56 md:shrink-0">
        <nav className="flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs md:sticky md:top-24 md:flex-col">
          {links.map((l) => {
            const Icon = l.icon;
            const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
            const showCancelBadge = l.href === "/admin/bookings" && userCancelledCount > 0;
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`inline-flex items-center justify-between gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-[#00875A] text-white shadow-xs shadow-emerald-700/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 shrink-0 ${active ? "text-emerald-100" : "text-slate-400"}`} />
                  <span>{l.label}</span>
                </span>
                {showCancelBadge && (
                  <span
                    title={`${userCancelledCount} booking(s) cancelled by customers`}
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {userCancelledCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="min-w-0 flex-1">{children}</section>
    </div>
  );
}
