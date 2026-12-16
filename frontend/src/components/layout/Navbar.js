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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 transition"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00875A] to-[#047857] text-white shadow-sm shadow-emerald-700/20 transition-transform duration-200 group-hover:scale-105">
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
                  " rounded-xl font-medium text-slate-700 hover:text-emerald-700"
                }
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className={
                  buttonVariants() +
                  " rounded-xl bg-[#00875A] px-4 font-semibold text-white shadow-xs shadow-emerald-700/20 transition hover:bg-[#006F4A]"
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
                  ` rounded-xl font-medium transition ${
                    isActive("/my-bookings")
                      ? "bg-emerald-50 text-[#00875A] hover:bg-emerald-100/70"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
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
                    ` rounded-xl font-medium transition ${
                      isActive("/admin")
                        ? "bg-emerald-50 text-[#00875A] hover:bg-emerald-100/70"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  <LayoutDashboard className="mr-1.5 h-4 w-4" />
                  Admin
                </Link>
              )}

              <div className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50/80 py-1 pl-1.5 pr-3 md:flex">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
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
                className="rounded-xl border-slate-200 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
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
