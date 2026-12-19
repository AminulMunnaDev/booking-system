"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bus, LayoutDashboard, LogOut, Ticket } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button, buttonVariants } from "@/components/ui/button";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl border border-white/70 bg-white/65 px-4 shadow-[0_8px_30px_rgb(15,23,42,0.07)] ring-1 ring-slate-900/5 backdrop-blur-xl backdrop-saturate-150 sm:px-5">
        <Link
          href="/"
          className="group flex items-center gap-2.5 font-heading text-lg font-extrabold tracking-tight text-slate-900 transition"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00875A] to-[#047857] text-white shadow-sm shadow-emerald-700/25 transition-transform duration-200 group-hover:scale-105">
            <Bus className="h-5 w-5" />
          </span>
          <span>
            Bus<span className="text-[#00875A]">Go</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          {!loading && !user && (
            <>
              <Link
                href="/login"
                className={
                  buttonVariants({ variant: isActive("/login") ? "secondary" : "ghost" }) +
                  " rounded-xl font-medium text-slate-700 hover:bg-white/70 hover:text-[#00875A]"
                }
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={
                  buttonVariants() +
                  " rounded-xl bg-[#00875A] px-4 font-semibold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-[#006F4A]"
                }
              >
                Register
              </Link>
            </>
          )}

          {!loading && user && (
            <>
              <Link
                href="/my-bookings"
                className={
                  buttonVariants({ variant: "ghost", size: "sm" }) +
                  ` rounded-xl font-semibold transition ${
                    isActive("/my-bookings")
                      ? "bg-emerald-50/90 text-[#00875A] ring-1 ring-emerald-200/80 hover:bg-emerald-100/80"
                      : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                  }`
                }
              >
                <Ticket className="mr-1.5 h-4 w-4" />
                My Bookings
              </Link>

              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className={
                    buttonVariants({ variant: "ghost", size: "sm" }) +
                    ` rounded-xl font-semibold transition ${
                      isActive("/admin")
                        ? "bg-emerald-50/90 text-[#00875A] ring-1 ring-emerald-200/80 hover:bg-emerald-100/80"
                        : "text-slate-700 hover:bg-white/80 hover:text-slate-900"
                    }`
                  }
                >
                  <LayoutDashboard className="mr-1.5 h-4 w-4" />
                  Admin
                </Link>
              )}

              <div className="hidden items-center gap-2 rounded-full border border-white/80 bg-white/60 py-1 pl-1.5 pr-3 shadow-2xs ring-1 ring-slate-900/5 backdrop-blur-md md:flex">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#00875A] text-[11px] font-bold text-white">
                  {initial}
                </span>
                <span className="max-w-[130px] truncate text-xs font-semibold text-slate-700">
                  {user.name}
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="rounded-xl border-white/80 bg-white/60 text-slate-700 ring-1 ring-slate-900/5 backdrop-blur-md transition hover:border-rose-200 hover:bg-rose-50/90 hover:text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5 sm:mr-1.5" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
