"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Bus, Calendar, Clock } from "lucide-react";
import useApi from "@/hooks/useApi";
import { formatDate, formatPrice, formatTime, todayDhaka } from "@/lib/format";
import { durationMinutes, formatDuration } from "@/lib/trips";

const FALLBACK_SCHEDULES = [
  {
    id: null,
    travelDate: todayDhaka(),
    departureTime: "22:30",
    arrivalTime: "04:00",
    price: 950,
    seatsLeft: 24,
    route: { fromCity: "Dhaka", toCity: "Chattogram" },
    bus: { name: "BusGo Express", type: "AC" },
  },
  {
    id: null,
    travelDate: todayDhaka(),
    departureTime: "23:00",
    arrivalTime: "05:30",
    price: 850,
    seatsLeft: 18,
    route: { fromCity: "Dhaka", toCity: "Sylhet" },
    bus: { name: "Green Line Coach", type: "AC" },
  },
  {
    id: null,
    travelDate: todayDhaka(),
    departureTime: "23:30",
    arrivalTime: "08:00",
    price: 1350,
    seatsLeft: 12,
    route: { fromCity: "Dhaka", toCity: "Cox's Bazar" },
    bus: { name: "Shohag Elite", type: "AC" },
  },
  {
    id: null,
    travelDate: todayDhaka(),
    departureTime: "07:00",
    arrivalTime: "12:30",
    price: 750,
    seatsLeft: 31,
    route: { fromCity: "Dhaka", toCity: "Rajshahi" },
    bus: { name: "Hanif Enterprise", type: "NON_AC" },
  },
  {
    id: null,
    travelDate: todayDhaka(),
    departureTime: "08:15",
    arrivalTime: "14:00",
    price: 800,
    seatsLeft: 20,
    route: { fromCity: "Dhaka", toCity: "Khulna" },
    bus: { name: "Ena Transport", type: "AC" },
  },
];

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 70 : -70, opacity: 0, scale: 0.98 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir) => ({ x: dir > 0 ? -70 : 70, opacity: 0, scale: 0.98 }),
};

function UpcomingScheduleCard({ trip, slotIndex }) {
  const mins = durationMinutes(trip.departureTime, trip.arrivalTime);
  const lowSeats = trip.seatsLeft > 0 && trip.seatsLeft < 10;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/20">
            <Bus className="h-4 w-4 text-white" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-heading text-xs font-bold tracking-tight">{trip.bus.name}</p>
            <p className="text-[11px] text-emerald-100/90">
              Next Departure #{slotIndex + 1} · {trip.bus.type === "AC" ? "AC" : "Non-AC"}
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ring-1 ring-white/20 ${
            lowSeats ? "bg-amber-300/25 text-amber-100" : "bg-emerald-300/20 text-emerald-50"
          }`}
        >
          {trip.seatsLeft} seats left
        </span>
      </div>

      {/* Route & Time Corridor */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100/80">From</p>
          <p className="truncate font-heading text-lg font-bold leading-tight">{trip.route.fromCity}</p>
          <p className="text-[11px] font-semibold text-emerald-100">{formatTime(trip.departureTime)}</p>
        </div>

        <div className="relative flex flex-1 flex-col items-center px-1">
          <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-50">
            <Clock className="h-2.5 w-2.5" />
            {mins ? formatDuration(mins) : "Direct"}
          </span>
          <div className="relative flex w-full items-center">
            <span className="h-2 w-2 rounded-full bg-white" />
            <div className="relative mx-1 h-[2px] flex-1 overflow-hidden rounded-full bg-white/25">
              <motion.span
                animate={{ x: ["-100%", "220%"] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-transparent via-emerald-200 to-white"
              />
            </div>
            <span className="h-2 w-2 rounded-full border-2 border-white bg-[#00875A]" />
          </div>
        </div>

        <div className="min-w-0 text-right">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100/80">To</p>
          <p className="truncate font-heading text-lg font-bold leading-tight">{trip.route.toCity}</p>
          <p className="text-[11px] font-semibold text-emerald-100">
            {trip.arrivalTime ? formatTime(trip.arrivalTime) : "TBA"}
          </p>
        </div>
      </div>

      {/* Perforated Footer: Date, Fare & Quick Book */}
      <div className="border-t border-dashed border-white/25 pt-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1 text-[11px] text-emerald-100/90">
              <Calendar className="h-3 w-3 shrink-0 text-emerald-200" />
              {formatDate(trip.travelDate)}
            </p>
            <p className="font-heading text-base font-extrabold tabular-nums text-white">
              {formatPrice(trip.price)}
              <span className="ml-1 text-[10px] font-medium text-emerald-100">/ seat</span>
            </p>
          </div>

          {trip.id ? (
            <Link
              href={`/trips/${trip.id}`}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#00875A] shadow-sm transition hover:bg-emerald-50"
            >
              Book Seat
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link
              href={`/search?${new URLSearchParams({
                from: trip.route.fromCity,
                to: trip.route.toCity,
                date: trip.travelDate,
              }).toString()}`}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#00875A] shadow-sm transition hover:bg-emerald-50"
            >
              View Trips
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Android HorizontalPager-style glassmorphic carousel showing the next 5 upcoming bus schedules
 * with dot-only pager indicators and horizontal swipe support.
 */
export default function HeroJourneyVisual() {
  const { data } = useApi("/trips/upcoming", false);
  const liveTrips = data?.data ?? [];
  const slides = liveTrips.length > 0 ? liveTrips.slice(0, 5) : FALLBACK_SCHEDULES;

  const [[rawIndex, direction], setPager] = useState([0, 1]);
  const [paused, setPaused] = useState(false);

  const index = slides.length > 0 ? rawIndex % slides.length : 0;

  const paginate = (nextDelta) => {
    setPager(([curr]) => {
      const len = Math.max(1, slides.length);
      return [(curr + nextDelta + len) % len, nextDelta];
    });
  };

  const goTo = (target) => {
    setPager(([curr]) => [target, target >= curr ? 1 : -1]);
  };

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setPager(([curr]) => [(curr + 1) % slides.length, 1]);
    }, 4200);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const currentTrip = slides[index];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative mx-auto w-full max-w-sm select-none"
    >
      {/* Glass HorizontalPager Viewport */}
      <div className="relative overflow-hidden rounded-2xl border border-white/25 bg-white/12 p-5 text-white shadow-2xl shadow-emerald-950/25 backdrop-blur-xl">
        <div className="relative min-h-[222px]">
          <AnimatePresence mode="wait" custom={direction} initial={false}>
            <motion.div
              key={`${currentTrip.id ?? "fallback"}-${index}`}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              drag={slides.length > 1 ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -45) paginate(1);
                else if (info.offset.x > 45) paginate(-1);
              }}
              className={slides.length > 1 ? "cursor-grab active:cursor-grabbing" : ""}
            >
              <UpcomingScheduleCard trip={currentTrip} slotIndex={index} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Dot-only HorizontalPager Indicator */}
      {slides.length > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Next 5 upcoming bus schedules"
        >
          {slides.map((t, i) => {
            const active = i === index;
            return (
              <button
                key={`${t.id ?? "fallback"}-${i}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Schedule ${i + 1}: ${t.route.fromCity} to ${t.route.toCity}`}
                onClick={() => goTo(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
