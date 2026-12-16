"use client";

import { useEffect, useState } from "react";
import { CalendarClock, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api, fieldErrors } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Field, { selectClass } from "@/components/admin/FormField";

const empty = {
  routeId: "",
  busId: "",
  travelDate: "",
  departureTime: "",
  arrivalTime: "",
  price: "",
  isActive: true,
};

function initialForm(trip) {
  return trip
    ? {
        routeId: String(trip.routeId),
        busId: String(trip.busId),
        travelDate: trip.travelDate,
        departureTime: trip.departureTime,
        arrivalTime: trip.arrivalTime ?? "",
        price: trip.price,
        isActive: trip.isActive,
      }
    : empty;
}

function TripFormBody({ trip, routes, buses, optionsLoaded, onOpenChange, onSaved }) {
  const [form, setForm] = useState(() => initialForm(trip));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = !!trip;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const body = {
        routeId: Number(form.routeId),
        busId: Number(form.busId),
        travelDate: form.travelDate,
        departureTime: form.departureTime,
        arrivalTime: form.arrivalTime || null,
        price: Number(form.price),
        isActive: form.isActive,
      };
      if (editing) await api(`/admin/trips/${trip.id}`, { method: "PUT", body });
      else await api("/admin/trips", { method: "POST", body });
      toast.success(editing ? "Trip updated" : "Trip created");
      onOpenChange(false);
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#00875A]">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle>{editing ? "Edit trip" : "Schedule new trip"}</DialogTitle>
            <DialogDescription className="mt-0.5">
              Assign a route and coach, then set departure date, timings, and ticket fare.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Route" htmlFor="trip-route" error={errors.routeId}>
            <select
              id="trip-route"
              className={selectClass}
              value={form.routeId}
              onChange={set("routeId")}
              disabled={!optionsLoaded}
              required
            >
              <option value="">{optionsLoaded ? "Select a route" : "Loading routes..."}</option>
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.fromCity} → {r.toCity}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Coach / Bus" htmlFor="trip-bus" error={errors.busId}>
            <select
              id="trip-bus"
              className={selectClass}
              value={form.busId}
              onChange={set("busId")}
              disabled={!optionsLoaded}
              required
            >
              <option value="">{optionsLoaded ? "Select a bus" : "Loading buses..."}</option>
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.type === "AC" ? "AC" : "Non-AC"}, {b.totalSeats} seats)
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Travel date" htmlFor="trip-date" error={errors.travelDate}>
            <Input
              id="trip-date"
              type="date"
              value={form.travelDate}
              onChange={set("travelDate")}
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>

          <Field label="Departure" htmlFor="trip-dep" error={errors.departureTime}>
            <Input
              id="trip-dep"
              type="time"
              value={form.departureTime}
              onChange={set("departureTime")}
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>

          <Field label="Arrival (optional)" htmlFor="trip-arr" error={errors.arrivalTime}>
            <Input
              id="trip-arr"
              type="time"
              value={form.arrivalTime}
              onChange={set("arrivalTime")}
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
            />
          </Field>
        </div>

        <Field label="Fare per seat" htmlFor="trip-price" hint="Base ticket price" error={errors.price}>
          <div className="relative flex">
            <span className="inline-flex select-none items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3.5 text-xs font-bold text-slate-600">
              BDT
            </span>
            <Input
              id="trip-price"
              type="number"
              min="1"
              value={form.price}
              onChange={set("price")}
              placeholder="e.g. 850"
              className="h-10 rounded-l-none rounded-r-xl border-slate-200 bg-slate-50/60 font-semibold focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </div>
        </Field>

        <label
          className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
            form.isActive
              ? "border-emerald-200 bg-emerald-50/60"
              : "border-slate-200 bg-slate-50/60"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                form.isActive ? "bg-[#00875A] text-white" : "bg-slate-200 text-slate-500"
              }`}
            >
              <Eye className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Active in passenger search</p>
              <p className="text-xs text-slate-500">
                Uncheck to hide this schedule without deleting existing bookings.
              </p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="h-4 w-4 rounded accent-[#00875A]"
          />
        </label>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-10 rounded-xl px-4">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving || !optionsLoaded}
            className="h-10 rounded-xl bg-[#00875A] px-5 font-semibold text-white hover:bg-[#006F4A]"
          >
            {saving ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </span>
            ) : editing ? (
              "Save changes"
            ) : (
              "Create trip"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export default function TripFormDialog({ open, onOpenChange, trip, onSaved }) {
  const [options, setOptions] = useState({ routes: [], buses: [], loaded: false });

  // Load the dropdown options each time the dialog opens
  useEffect(() => {
    if (!open) return;
    Promise.all([api("/admin/routes"), api("/admin/buses")])
      .then(([r, b]) => {
        setOptions({ routes: r.data, buses: b.data, loaded: true });
      })
      .catch((err) => toast.error(err.message));
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        {open && (
          <TripFormBody
            key={trip?.id ?? "new"}
            trip={trip}
            routes={options.routes}
            buses={options.buses}
            optionsLoaded={options.loaded}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
