"use client";

import { useState } from "react";
import { Bus, Loader2, Snowflake, Wind } from "lucide-react";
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

const empty = { name: "", plateNo: "", type: "AC", totalSeats: 40 };
const SEAT_PRESETS = [32, 36, 40, 44];
const BUS_TYPES = [
  { value: "AC", label: "AC Coach", hint: "Climate controlled", Icon: Snowflake },
  { value: "NON_AC", label: "Non-AC", hint: "Standard ventilation", Icon: Wind },
];

function initialForm(bus) {
  return bus ? { name: bus.name, plateNo: bus.plateNo, type: bus.type, totalSeats: bus.totalSeats } : empty;
}

function BusFormBody({ bus, onOpenChange, onSaved }) {
  const [form, setForm] = useState(() => initialForm(bus));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = !!bus;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const body = { ...form, totalSeats: Number(form.totalSeats) };
      if (editing) await api(`/admin/buses/${bus.id}`, { method: "PUT", body });
      else await api("/admin/buses", { method: "POST", body });
      toast.success(editing ? "Bus updated" : "Bus created");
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
            <Bus className="h-5 w-5" />
          </div>
          <div>
            <DialogTitle>{editing ? "Edit bus" : "Add new bus"}</DialogTitle>
            <DialogDescription className="mt-0.5">
              Configure coach identity, AC class, and seating capacity for trip scheduling.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Bus / Operator name" htmlFor="bus-name" error={errors.name}>
            <Input
              id="bus-name"
              value={form.name}
              onChange={set("name")}
              placeholder="e.g. Green Line Express"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>

          <Field label="Plate number" htmlFor="bus-plate" error={errors.plateNo}>
            <Input
              id="bus-plate"
              value={form.plateNo}
              onChange={set("plateNo")}
              placeholder="e.g. DHK-METRO-BA-11-4521"
              className="h-10 rounded-xl border-slate-200 bg-slate-50/60 font-mono text-sm focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
          </Field>
        </div>

        <Field label="Coach class" error={errors.type}>
          <div className="grid grid-cols-2 gap-2.5">
            {BUS_TYPES.map(({ value, label, hint, Icon }) => {
              const selected = form.type === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm({ ...form, type: value })}
                  aria-pressed={selected}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                    selected
                      ? "border-[#00875A] bg-emerald-50/70 ring-2 ring-emerald-600/15"
                      : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-white"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      selected ? "bg-[#00875A] text-white" : "bg-white text-slate-500 border border-slate-200"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{label}</p>
                    <p className="text-[11px] text-slate-500">{hint}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Total seats" htmlFor="bus-seats" hint="1 to 60 seats" error={errors.totalSeats}>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="bus-seats"
              type="number"
              min="1"
              max="60"
              value={form.totalSeats}
              onChange={set("totalSeats")}
              className="h-10 w-28 rounded-xl border-slate-200 bg-slate-50/60 font-semibold focus-visible:bg-white focus-visible:ring-emerald-600"
              required
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {SEAT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setForm({ ...form, totalSeats: preset })}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    Number(form.totalSeats) === preset
                      ? "border-[#00875A] bg-emerald-50 text-[#00875A]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  {preset} seats
                </button>
              ))}
            </div>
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
              "Create bus"
            )}
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

// bus = null means "add new", bus = {...} means "edit"
export default function BusFormDialog({ open, onOpenChange, bus, onSaved }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && <BusFormBody key={bus?.id ?? "new"} bus={bus} onOpenChange={onOpenChange} onSaved={onSaved} />}
      </DialogContent>
    </Dialog>
  );
}
