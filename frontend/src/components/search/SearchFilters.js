"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TIME_BUCKETS } from "@/lib/trips";

function CheckGroup({ title, options, selected, onChange }) {
  const toggle = (value) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  return (
    <div className="space-y-2.5 border-t border-slate-100 pt-4 first:border-t-0 first:pt-0">
      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{title}</p>
      <div className="space-y-1.5">
        {options.map((o) => {
          const checked = selected.includes(o.value);
          return (
            <label
              key={o.value}
              className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm transition ${
                checked
                  ? "border-emerald-200 bg-emerald-50/70 font-medium text-emerald-900"
                  : "border-transparent bg-slate-50/70 text-slate-700 hover:bg-slate-100/80"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(o.value)}
                  className="h-4 w-4 rounded border-slate-300 accent-[#00875A]"
                />
                <span>{o.label}</span>
              </span>
              {o.hint && <span className="text-[11px] text-slate-400">{o.hint}</span>}
            </label>
          );
        })}
      </div>
    </div>
  );
}

// filters = { types, dep, arr, buses }
export default function SearchFilters({ filters, setFilters, busNames, onReset }) {
  const set = (key) => (value) => setFilters({ ...filters, [key]: value });
  const timeOptions = TIME_BUCKETS.map((b) => ({ value: b.key, label: b.label, hint: b.hint }));
  const activeCount = filters.types.length + filters.dep.length + filters.arr.length + filters.buses.length;

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#00875A]" />
          <p className="font-bold text-slate-900">Filters</p>
          {activeCount > 0 && (
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
              {activeCount}
            </span>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          disabled={activeCount === 0}
          className="h-7 px-2 text-xs text-slate-500 hover:text-emerald-700"
        >
          <RotateCcw className="mr-1 h-3 w-3" />
          Reset
        </Button>
      </div>

      <CheckGroup
        title="Bus type"
        options={[
          { value: "AC", label: "AC" },
          { value: "NON_AC", label: "Non-AC" },
        ]}
        selected={filters.types}
        onChange={set("types")}
      />

      <CheckGroup title="Departure time" options={timeOptions} selected={filters.dep} onChange={set("dep")} />
      <CheckGroup title="Arrival time" options={timeOptions} selected={filters.arr} onChange={set("arr")} />

      {busNames.length > 0 && (
        <CheckGroup
          title="Bus / operator"
          options={busNames.map((n) => ({ value: n, label: n }))}
          selected={filters.buses}
          onChange={set("buses")}
        />
      )}
    </div>
  );
}
