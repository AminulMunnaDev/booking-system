"use client";

import { eachDate, formatDayShort } from "@/lib/trips";
import { formatPrice } from "@/lib/format";

// Row of day buttons for a date range search, with the cheapest fare for each day.
export default function DateStrip({ start, end, trips, selected, onSelect }) {
  const days = eachDate(start, end);
  if (days.length < 2) return null;

  const chip = (active) =>
    `shrink-0 rounded-xl border px-3.5 py-2.5 text-left text-sm transition-all ${
      active
        ? "border-[#00875A] bg-emerald-50/90 ring-2 ring-emerald-600/15 shadow-xs"
        : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50/70"
    }`;

  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <button type="button" className={chip(selected === "")} onClick={() => onSelect("")}>
        <p className={`font-bold ${selected === "" ? "text-[#00875A]" : "text-slate-900"}`}>All dates</p>
        <p className="text-xs text-slate-500">{trips.length} trips</p>
      </button>

      {days.map((d) => {
        const list = trips.filter((t) => t.travelDate === d);
        const cheapest = list.length ? Math.min(...list.map((t) => t.price)) : null;
        const active = selected === d;
        return (
          <button
            key={d}
            type="button"
            disabled={list.length === 0}
            className={chip(active) + (list.length === 0 ? " cursor-not-allowed opacity-50" : "")}
            onClick={() => onSelect(d)}
          >
            <p className={`font-bold ${active ? "text-[#00875A]" : "text-slate-900"}`}>{formatDayShort(d)}</p>
            <p className="text-xs text-slate-500">{cheapest ? `from ${formatPrice(cheapest)}` : "No trips"}</p>
          </button>
        );
      })}
    </div>
  );
}
