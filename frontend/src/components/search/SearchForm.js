"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Calendar, MapPin, Search } from "lucide-react";
import { toast } from "sonner";
import useApi from "@/hooks/useApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Field, { selectClass } from "@/components/admin/FormField";
import { todayDhaka } from "@/lib/format";

const MAX_DAYS = 14;

// initial = { from, to, dateFrom, dateTo }  (used to prefill on the results page)
export default function SearchForm({ initial = {}, className = "" }) {
  const router = useRouter();
  const { data } = useApi("/cities", false);
  const cities = data?.data ?? [];

  const [from, setFrom] = useState(initial.from || "");
  const [to, setTo] = useState(initial.to || "");
  const [dateFrom, setDateFrom] = useState(initial.dateFrom || todayDhaka());
  const [dateTo, setDateTo] = useState(initial.dateTo || "");
  const [swapped, setSwapped] = useState(false);

  function swap() {
    setFrom(to);
    setTo(from);
    setSwapped((prev) => !prev);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!from || !to) return toast.error("Please choose both cities");
    if (from === to) return toast.error("From and To cities must be different");

    if (dateTo) {
      const days = (Date.parse(dateTo) - Date.parse(dateFrom)) / 86400000;
      if (days < 0) return toast.error("The end date cannot be before the start date");
      if (days > MAX_DAYS - 1) return toast.error(`Date range cannot be more than ${MAX_DAYS} days`);
    }

    const qs = new URLSearchParams({ from, to, dateFrom });
    if (dateTo && dateTo !== dateFrom) qs.set("dateTo", dateTo);
    router.push(`/search?${qs.toString()}`);
  }

  const enhancedSelect = `${selectClass} h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-9 font-medium text-slate-800 transition focus:bg-white focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600`;

  return (
    <form
      onSubmit={onSubmit}
      className={`grid gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-lg shadow-slate-900/5 sm:p-5 md:grid-cols-[1fr_auto_1fr_1fr_1fr_auto] md:items-end ${className}`}
    >
      <Field label="From" htmlFor="s-from">
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
          <select id="s-from" className={enhancedSelect} value={from} onChange={(e) => setFrom(e.target.value)}>
            <option value="">Departure city</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </Field>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={swap}
        aria-label="Swap cities"
        className="mx-auto h-11 w-11 rounded-xl border-slate-200 bg-slate-50 text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
      >
        <ArrowLeftRight
          className={`h-4 w-4 transition-transform duration-300 ${swapped ? "rotate-180" : "rotate-0"}`}
        />
      </Button>

      <Field label="To" htmlFor="s-to">
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select id="s-to" className={enhancedSelect} value={to} onChange={(e) => setTo(e.target.value)}>
            <option value="">Destination city</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </Field>

      <Field label="Date from" htmlFor="s-date-from">
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="s-date-from"
            type="date"
            min={todayDhaka()}
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-9 font-medium text-slate-800 focus-visible:bg-white focus-visible:ring-emerald-600"
            required
          />
        </div>
      </Field>

      <Field label="Date to (optional)" htmlFor="s-date-to">
        <div className="relative">
          <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            id="s-date-to"
            type="date"
            min={dateFrom || todayDhaka()}
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-11 rounded-xl border-slate-200 bg-slate-50/70 pl-9 font-medium text-slate-800 focus-visible:bg-white focus-visible:ring-emerald-600"
          />
        </div>
      </Field>

      <Button
        type="submit"
        className="h-11 rounded-xl bg-[#00875A] px-6 font-semibold text-white shadow-md shadow-emerald-700/20 transition-all hover:bg-[#006F4A] hover:shadow-lg hover:shadow-emerald-700/25"
      >
        <Search className="mr-2 h-4 w-4" />
        Search
      </Button>
    </form>
  );
}
