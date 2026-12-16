"use client";

import { useState } from "react";
import { ArrowLeftRight, Loader2, MapPin } from "lucide-react";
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
import Field from "@/components/admin/FormField";

const empty = { fromCity: "", toCity: "", distanceKm: "" };

function initialForm(route) {
  return route ? { fromCity: route.fromCity, toCity: route.toCity, distanceKm: route.distanceKm ?? "" } : empty;
}

function RouteFormBody({ route, onOpenChange, onSaved }) {
  const [form, setForm] = useState(() => initialForm(route));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = !!route;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function swapCities() {
    setForm({ ...form, fromCity: form.toCity, toCity: form.fromCity });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const body = {
        fromCity: form.fromCity,
        toCity: form.toCity,
        distanceKm: form.distanceKm === "" ? null : Number(form.distanceKm),
      };
      if (editing) await api(`/admin/routes/${route.id}`, { method: "PUT", body });
      else await api("/admin/routes", { method: "POST", body });
      toast.success(editing ? "Route updated" : "Route created");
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
            <DialogTitle>{editing ? "Edit route" : "Add new route"}</DialogTitle>
            <DialogDescription className="mt-0.5">
              Define an origin and destination corridor for scheduling trips.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <Field label="From city" htmlFor="route-from" error={errors.fromCity}>
            <Input
              id="route-from"
              value={form.fromCity}
              onChange={set("fromCity")}
              placeholder="e.g. Dhaka"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={swapCities}
            aria-label="Swap origin and destination cities"
            className="mx-auto h-10 w-10 rounded-xl border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>

          <Field label="To city" htmlFor="route-to" error={errors.toCity}>
            <Input
              id="route-to"
              value={form.toCity}
              onChange={set("toCity")}
              placeholder="e.g. Chittagong"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>
        </div>

        <Field label="Distance (optional)" htmlFor="route-km" hint="Shown in route overview" error={errors.distanceKm}>
          <div className="relative flex">
            <Input
              id="route-km"
              type="number"
              min="1"
              value={form.distanceKm}
              onChange={set("distanceKm")}
              placeholder="e.g. 245"
              className="h-10 rounded-r-none rounded-l-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
            />
            <span className="inline-flex select-none items-center rounded-r-xl border border-l-0 border-slate-200 bg-slate-100 px-3.5 text-xs font-semibold text-slate-600">
              km
            </span>
          </div>
        </Field>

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
              "Create route"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export default function RouteFormDialog({ open, onOpenChange, route, onSaved }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && <RouteFormBody key={route?.id ?? "new"} route={route} onOpenChange={onOpenChange} onSaved={onSaved} />}
      </DialogContent>
    </Dialog>
  );
}
