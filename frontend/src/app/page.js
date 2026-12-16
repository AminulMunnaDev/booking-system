"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Sparkles, Ticket, Zap } from "lucide-react";
import useApi from "@/hooks/useApi";
import SearchForm from "@/components/search/SearchForm";
import { formatPrice, todayDhaka } from "@/lib/format";

const HeroCoach3D = dynamic(() => import("@/components/home/HeroCoach3D"), {
  ssr: false,
  loading: () => <div className="h-[210px] w-full" />,
});

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "2D & 3D Seat Selection",
    desc: "Pick your exact window or aisle seat on our interactive 2D map or 3D coach view.",
  },
  {
    icon: Ticket,
    title: "QR E-Tickets & Counter Map",
    desc: "Verify boarding counters on the map, pay via wallet or card, and get a scannable QR pass.",
  },
  {
    icon: ShieldCheck,
    title: "Free Cancellation",
    desc: "Plans changed? Cancel before departure and release seats with full tracking.",
  },
];

export default function HomePage() {
  const { data } = useApi("/trips/popular-routes", false);
  const popular = data?.data ?? [];

  return (
    <div className="space-y-10 pb-6">
      {/* Hero + Overlapping Search Card */}
      <section className="animate-fade-up relative">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] px-6 pb-20 pt-10 text-white shadow-xl shadow-emerald-950/10 sm:px-10 sm:pb-24 sm:pt-12">
          <div className="animate-float-slow pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-emerald-950/25 blur-3xl" />

          <div className="relative z-10 mx-auto grid max-w-5xl items-center gap-6 lg:grid-cols-12">
            <div className="space-y-4 text-center lg:col-span-7 lg:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
                <Sparkles className="h-3.5 w-3.5 text-emerald-200" />
                Fast & Trusted Intercity Bus Booking
              </span>

              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                Travel smarter across every route.
              </h1>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-emerald-50/90 sm:text-base lg:mx-0">
                Compare AC and Non-AC coaches, inspect live boarding counters on the map, pick seats in 2D or 3D, and check out in under a minute.
              </p>
            </div>

            <div className="hidden rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-xs lg:col-span-5 lg:block">
              <HeroCoach3D />
            </div>
          </div>
        </div>

        <div className="relative z-20 mx-auto -mt-14 max-w-5xl px-2 sm:px-4">
          <SearchForm />
        </div>
      </section>

      {/* Popular Routes */}
      {popular.length > 0 && (
        <section className="animate-fade-up stagger-1 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#00875A]">
                Trending Corridors
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                Popular routes today
              </h2>
            </div>
            <p className="text-xs text-slate-500">Tap any route to view today&apos;s schedules</p>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((r) => (
              <Link
                key={r.routeId}
                href={`/search?${new URLSearchParams({ from: r.fromCity, to: r.toCity, date: todayDhaka() }).toString()}`}
                className="group relative flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                    <MapPin className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{r.fromCity}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                    <span>{r.toCity}</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Starting from{" "}
                    <span className="font-bold text-[#00875A]">{formatPrice(r.startingPrice)}</span>
                  </p>
                </div>

                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-[#00875A] group-hover:text-white">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Why BusGo */}
      <section className="animate-fade-up stagger-2 grid gap-4 sm:grid-cols-3">
        {HIGHLIGHTS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-emerald-200 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#00875A]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">{item.desc}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
