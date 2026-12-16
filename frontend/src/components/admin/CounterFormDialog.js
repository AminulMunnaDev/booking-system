"use client";

import { useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import { toast } from "sonner";
import { api, fieldErrors } from "@/lib/api";
import RouteMap from "@/components/map/RouteMap";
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
  busId: "",
  city: "",
  name: "",
  address: "",
  landmark: "",
  phone: "",
  latitude: "23.7746",
  longitude: "90.3611",
};

function initialForm(counter) {
  return counter
    ? {
        busId: counter.busId ? String(counter.busId) : "",
        city: counter.city,
        name: counter.name,
        address: counter.address,
        landmark: counter.landmark ?? "",
        phone: counter.phone ?? "",
        latitude: String(counter.latitude),
        longitude: String(counter.longitude),
      }
    : empty;
}

function CounterFormBody({ counter, buses, onOpenChange, onSaved }) {
  const [form, setForm] = useState(() => initialForm(counter));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = !!counter;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const latNum = Number(form.latitude);
  const lngNum = Number(form.longitude);
  const pickedLocation =
    Number.isFinite(latNum) && Number.isFinite(lngNum) && form.latitude !== "" && form.longitude !== ""
      ? { lat: latNum, lng: lngNum }
      : null;

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const body = {
        busId: form.busId ? Number(form.busId) : null,
        city: form.city,
        name: form.name,
        address: form.address,
        landmark: form.landmark || null,
        phone: form.phone || null,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      };
      if (editing) await api(`/admin/counters/${counter.id}`, { method: "PUT", body });
      else await api("/admin/counters", { method: "POST", body });
      toast.success(editing ? "Counter updated" : "Counter created");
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
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle>{editing ? "Edit bus counter" : "Add bus company counter"}</DialogTitle>
            <DialogDescription className="mt-0.5">
              Set the company, counter address, and click anywhere on the map to pin its location.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bus company (optional)" htmlFor="counter-bus" error={errors.busId}>
            <select id="counter-bus" className={selectClass} value={form.busId} onChange={set("busId")}>
              <option value="">Shared / Any bus company</option>
              {buses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.type === "AC" ? "AC" : "Non-AC"})
                </option>
              ))}
            </select>
          </Field>

          <Field label="City" htmlFor="counter-city" error={errors.city}>
            <Input
              id="counter-city"
              value={form.city}
              onChange={set("city")}
              placeholder="e.g. Dhaka"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Counter name" htmlFor="counter-name" error={errors.name}>
            <Input
              id="counter-name"
              value={form.name}
              onChange={set("name")}
              placeholder="e.g. Green Line — Kallyanpur"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>

          <Field label="Counter phone (optional)" htmlFor="counter-phone" error={errors.phone}>
            <Input
              id="counter-phone"
              value={form.phone}
              onChange={set("phone")}
              placeholder="017XXXXXXXX"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Street address" htmlFor="counter-address" error={errors.address}>
            <Input
              id="counter-address"
              value={form.address}
              onChange={set("address")}
              placeholder="e.g. Mirpur Rd, Kallyanpur"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>

          <Field label="Landmark (optional)" htmlFor="counter-landmark" error={errors.landmark}>
            <Input
              id="counter-landmark"
              value={form.landmark}
              onChange={set("landmark")}
              placeholder="e.g. Opposite Bus Stand"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
            />
          </Field>
        </div>

        {/* Click-on-map Coordinate Picker */}
        <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700">
              Click on the map to drop pin
            </span>
            <div className="flex items-center gap-2">
              <Input
                aria-label="Latitude"
                type="number"
                step="any"
                value={form.latitude}
                onChange={set("latitude")}
                className="h-8 w-28 rounded-lg bg-white font-mono text-xs"
                required
              />
              <Input
                aria-label="Longitude"
                type="number"
                step="any"
                value={form.longitude}
                onChange={set("longitude")}
                className="h-8 w-28 rounded-lg bg-white font-mono text-xs"
                required
              />
            </div>
          </div>

          <RouteMap
            pickedLocation={pickedLocation}
            onPickLocation={(lat, lng) =>
              setForm((prev) => ({
                ...prev,
                latitude: String(lat),
                longitude: String(lng),
              }))
            }
            heightClass="h-[230px]"
          />
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="h-10 rounded-xl px-4">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving}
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
              "Create counter"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export default function CounterFormDialog({ open, onOpenChange, counter, buses = [], onSaved }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        {open && (
          <CounterFormBody
            key={counter?.id ?? "new"}
            counter={counter}
            buses={buses}
            onOpenChange={onOpenChange}
            onSaved={onSaved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
