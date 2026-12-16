"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Bus, Clock, ExternalLink, Loader2, MapPin, ShieldCheck, TicketX, User } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";
import FareSummary from "@/components/trips/FareSummary";
import Field, { selectClass } from "@/components/admin/FormField";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import { directionsUrl } from "@/lib/map";
import { arrivalDateOf, durationMinutes, formatDuration } from "@/lib/trips";

const GENDERS = [
  ["M", "Male"],
  ["F", "Female"],
  ["O", "Other"],
];

function ConfirmSkeleton() {
  return (
    <div className="grid gap-6 animate-pulse lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="h-24 rounded-2xl border border-slate-200 bg-white p-5" />
        <div className="h-56 rounded-2xl border border-slate-200 bg-white p-5" />
      </div>
      <div className="lg:col-span-5">
        <div className="h-96 rounded-2xl border border-slate-200 bg-white p-5" />
      </div>
    </div>
  );
}

// Three buttons. Click the selected one again to clear it.
function GenderPick({ value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {GENDERS.map(([v, label]) => {
        const active = value === v;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(active ? "" : v)}
            aria-pressed={active}
            className={`h-10 rounded-xl border text-xs font-semibold transition sm:text-sm ${
              active
                ? "border-[#00875A] bg-emerald-50 text-[#00875A] ring-2 ring-emerald-600/15"
                : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-white"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

function ConfirmContent() {
  const { tripId } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, ready } = useRequireAuth();
  const { data, loading } = useApi(ready ? `/trips/${tripId}` : null, false);
  const trip = data?.data;

  const [passengers, setPassengers] = useState({}); // { A1: { name, phone, gender } }
  const [boardingCounterId, setBoardingCounterId] = useState("");
  const [droppingCounterId, setDroppingCounterId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!ready || loading) return <ConfirmSkeleton />;
  if (!trip) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <TicketX className="mx-auto h-10 w-10 text-slate-400" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">Trip not found</h1>
        <p className="mt-1 text-sm text-slate-500">This trip could not be found or is no longer available.</p>
        <Link href="/" className={buttonVariants() + " mt-5 bg-[#00875A] hover:bg-[#006F4A]"}>
          Back to Home
        </Link>
      </div>
    );
  }

  const requested = (searchParams.get("seats") || "").split(",").filter(Boolean);
  const seats = requested.filter((s) => trip.seatLayout.includes(s) && !trip.bookedSeats.includes(s));

  if (seats.length === 0 || seats.length !== requested.length) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <TicketX className="mx-auto h-10 w-10 text-amber-500" />
        <h1 className="mt-3 text-lg font-bold text-slate-900">Seats unavailable</h1>
        <p className="mt-1 text-sm text-slate-500">
          Some of the selected seats are no longer available. Please choose your seats again.
        </p>
        <Link
          href={`/trips/${tripId}`}
          className={buttonVariants() + " mt-5 bg-[#00875A] hover:bg-[#006F4A]"}
        >
          Back to seat selection
        </Link>
      </div>
    );
  }

  const boardingStops = (trip.stops || []).filter((s) => s.type === "BOARDING" && s.counter);
  const droppingStops = (trip.stops || []).filter((s) => s.type === "DROPPING" && s.counter);
  const activeBoardingId = boardingCounterId || (boardingStops[0]?.counter?.id ? String(boardingStops[0].counter.id) : "");
  const activeDroppingId = droppingCounterId || (droppingStops[0]?.counter?.id ? String(droppingStops[0].counter.id) : "");
  const selectedBoarding = boardingStops.find((s) => String(s.counter.id) === activeBoardingId)?.counter;
  const selectedDropping = droppingStops.find((s) => String(s.counter.id) === activeDroppingId)?.counter;

  // The first passenger is prefilled with the logged-in user
  const get = (seat, i) =>
    passengers[seat] ?? (i === 0 ? { name: user.name, phone: user.phone, gender: "" } : { name: "", phone: "", gender: "" });

  const update = (seat, i, key, value) => setPassengers({ ...passengers, [seat]: { ...get(seat, i), [key]: value } });

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const body = {
        tripId: Number(tripId),
        requirePayment: true,
        ...(activeBoardingId ? { boardingCounterId: Number(activeBoardingId) } : {}),
        ...(activeDroppingId ? { droppingCounterId: Number(activeDroppingId) } : {}),
        passengers: seats.map((seat, i) => {
          const p = get(seat, i);
          const out = { seatNumber: seat, name: p.name };
          if (p.phone) out.phone = p.phone;
          if (p.gender) out.gender = p.gender;
          return out;
        }),
      };
      const res = await api("/bookings", { method: "POST", body });
      toast.success("Seats held. Complete payment to confirm.");
      router.replace(`/payment/${res.data.id}`);
    } catch (err) {
      toast.error(err.errors?.length ? `${err.message}: ${err.errors[0].message}` : err.message);
      if (err.status === 409) router.push(`/trips/${tripId}`);
    } finally {
      setSubmitting(false);
    }
  }

  const mins = durationMinutes(trip.departureTime, trip.arrivalTime);
  const arrDate = arrivalDateOf(trip);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header Segment */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              href={`/trips/${tripId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50/60 hover:text-emerald-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change seats
            </Link>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#00875A]">
              {seats.length} {seats.length === 1 ? "passenger" : "passengers"}
            </span>
          </div>
          <h1 className="pt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Passenger details
          </h1>
          <p className="text-sm text-slate-500">
            Passenger 1 is prefilled with your account details. Edit anytime if someone else is travelling.
          </p>
        </div>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Passenger forms */}
        <form id="passenger-form" onSubmit={onSubmit} className="space-y-4 lg:col-span-7">
          {seats.map((seat, i) => {
            const p = get(seat, i);
            return (
              <div
                key={seat}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:border-slate-300/90"
              >
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold text-[#00875A]">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-bold text-slate-900">
                        Passenger {i + 1}
                        {i === 0 && <span className="ml-1.5 text-xs font-medium text-slate-400">(you)</span>}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1 font-mono text-xs font-bold text-[#00875A]">
                    Seat {seat}
                  </span>
                </div>

                <div className="space-y-3.5">
                  <Field label="Full name" htmlFor={`name-${seat}`}>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <Input
                        id={`name-${seat}`}
                        value={p.name}
                        onChange={(e) => update(seat, i, "name", e.target.value)}
                        placeholder="Passenger full name"
                        className="h-11 rounded-xl border-slate-200 bg-slate-50/60 pl-10 focus-visible:bg-white focus-visible:ring-emerald-600"
                        required
                      />
                    </div>
                  </Field>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <Field label="Phone (optional)" htmlFor={`phone-${seat}`}>
                      <div className="relative flex">
                        <span className="inline-flex select-none items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3 text-xs font-semibold text-slate-600">
                          +88
                        </span>
                        <Input
                          id={`phone-${seat}`}
                          value={p.phone}
                          onChange={(e) => update(seat, i, "phone", e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="h-10 rounded-l-none rounded-r-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
                        />
                      </div>
                    </Field>
                    <Field label="Gender (optional)">
                      <GenderPick value={p.gender} onChange={(v) => update(seat, i, "gender", v)} />
                    </Field>
                  </div>
                </div>
              </div>
            );
          })}

          {(boardingStops.length > 0 || droppingStops.length > 0) && (
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3">
                <MapPin className="h-4 w-4 text-[#00875A]" />
                <h2 className="font-bold text-slate-900">Boarding & Dropping Counters</h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {boardingStops.length > 0 && (
                  <div className="space-y-2">
                    <Field label={`Boarding in ${trip.route.fromCity}`} htmlFor="boarding-counter">
                      <select
                        id="boarding-counter"
                        className={selectClass}
                        value={activeBoardingId}
                        onChange={(e) => setBoardingCounterId(e.target.value)}
                      >
                        {boardingStops.map((s) => (
                          <option key={s.counter.id} value={s.counter.id}>
                            {s.counter.name} {s.stopTime ? `(${s.stopTime})` : ""}
                          </option>
                        ))}
                      </select>
                    </Field>
                    {selectedBoarding && (
                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-2.5 text-xs text-slate-600">
                        <p>{selectedBoarding.address}</p>
                        <a
                          href={directionsUrl(selectedBoarding.latitude, selectedBoarding.longitude, selectedBoarding.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-[#00875A] hover:underline"
                        >
                          View counter on map
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {droppingStops.length > 0 && (
                  <div className="space-y-2">
                    <Field label={`Dropping in ${trip.route.toCity}`} htmlFor="dropping-counter">
                      <select
                        id="dropping-counter"
                        className={selectClass}
                        value={activeDroppingId}
                        onChange={(e) => setDroppingCounterId(e.target.value)}
                      >
                        {droppingStops.map((s) => (
                          <option key={s.counter.id} value={s.counter.id}>
                            {s.counter.name} {s.stopTime ? `(${s.stopTime})` : ""}
                          </option>
                        ))}
                      </select>
                    </Field>
                    {selectedDropping && (
                      <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-2.5 text-xs text-slate-600">
                        <p>{selectedDropping.address}</p>
                        <a
                          href={directionsUrl(selectedDropping.latitude, selectedDropping.longitude, selectedDropping.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 font-semibold text-[#00875A] hover:underline"
                        >
                          View counter on map
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </form>

        {/* Boarding-pass Style Summary */}
        <aside className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm lg:sticky lg:top-24">
            <div className="bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] p-5 text-white">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-100">
                  <Bus className="h-3.5 w-3.5" />
                  {trip.bus.name}
                </span>
                <Badge className="border-white/25 bg-white/15 text-white">
                  {trip.bus.type === "AC" ? "AC Coach" : "Non-AC"}
                </Badge>
              </div>
              <h2 className="mt-2 text-lg font-bold tracking-tight">
                {trip.route.fromCity} → {trip.route.toCity}
              </h2>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3.5 py-2.5">
                <div>
                  <p className="text-lg font-bold leading-none">{formatTime(trip.departureTime)}</p>
                  <p className="mt-1 text-[11px] text-emerald-100">{formatDate(trip.travelDate)}</p>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1 px-2">
                  <span className="text-[11px] font-medium text-emerald-100">
                    {mins ? formatDuration(mins) : "Direct"}
                  </span>
                  <div className="h-px w-full border-t border-dashed border-white/40" />
                </div>
                <div className="text-right">
                  {trip.arrivalTime ? (
                    <>
                      <p className="text-lg font-bold leading-none">{formatTime(trip.arrivalTime)}</p>
                      <p className="mt-1 text-[11px] text-emerald-100">{formatDate(arrDate)}</p>
                    </>
                  ) : (
                    <p className="text-xs text-emerald-100">Arrival TBA</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <FareSummary seats={seats} price={trip.price} />
              </div>

              <Button
                type="submit"
                form="passenger-form"
                disabled={submitting}
                className="group h-12 w-full rounded-xl bg-[#00875A] font-bold text-white shadow-md shadow-emerald-700/20 transition-all hover:bg-[#006F4A] hover:shadow-lg hover:shadow-emerald-700/25"
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Holding seats...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Continue to payment · {formatPrice(trip.price * seats.length)}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                )}
              </Button>

              <ul className="space-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <li className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>Seats are held for 10 minutes while you complete payment.</span>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Free cancellation any time before departure.</span>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function ConfirmBookingPage() {
  return (
    <Suspense fallback={<ConfirmSkeleton />}>
      <ConfirmContent />
    </Suspense>
  );
}
