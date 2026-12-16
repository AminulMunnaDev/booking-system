"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Bus, Calendar, SlidersHorizontal } from "lucide-react";
import useApi from "@/hooks/useApi";
import SearchForm from "@/components/search/SearchForm";
import SearchFilters from "@/components/search/SearchFilters";
import DateStrip from "@/components/search/DateStrip";
import TripCard from "@/components/search/TripCard";
import { Button } from "@/components/ui/button";
import { formatDate, formatPrice } from "@/lib/format";
import { applyFilters, formatDayLong, groupByDate, sortTrips } from "@/lib/trips";

const emptyFilters = { types: [], dep: [], arr: [], buses: [] };

const SORTS = [
  ["time_asc", "Earliest first"],
  ["time_desc", "Latest first"],
  ["price_asc", "Price: Low to High"],
  ["price_desc", "Price: High to Low"],
];

function SearchSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-44 rounded-2xl border border-slate-200 bg-white p-5" />
      ))}
    </div>
  );
}

function SearchResults({ from, to, start, end }) {
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState("time_asc");
  const [day, setDay] = useState(""); // "" means all dates
  const [showFilters, setShowFilters] = useState(false);

  const ready = from && to && start;
  const qs = new URLSearchParams({ from, to, dateFrom: start, dateTo: end });
  const { data, loading } = useApi(ready ? `/trips/search?${qs.toString()}` : null, false);

  const all = data?.data ?? [];
  const busNames = [...new Set(all.map((t) => t.bus.name))].sort();

  const filtered = applyFilters(all, filters);
  const visible = day ? filtered.filter((t) => t.travelDate === day) : filtered;
  const groups = groupByDate(visible).map((g) => ({ ...g, trips: sortTrips(g.trips, sort) }));

  const dateText = start === end ? formatDate(start) : `${formatDate(start)} – ${formatDate(end)}`;

  return (
    <div className="animate-fade-up space-y-6">
      <SearchForm
        key={`${from}|${to}|${start}|${end}`}
        initial={{ from, to, dateFrom: start, dateTo: end !== start ? end : "" }}
      />

      {!ready ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <Bus className="mx-auto h-10 w-10 text-emerald-600/70" />
          <p className="mt-3 font-semibold text-slate-900">Ready to search trips</p>
          <p className="mt-1 text-sm text-slate-500">Choose your departure city, destination, and travel date above.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-4">
          {/* Filters */}
          <aside className={`${showFilters ? "block" : "hidden"} md:col-span-1 md:block`}>
            <div className="md:sticky md:top-24">
              <SearchFilters
                filters={filters}
                setFilters={setFilters}
                busNames={busNames}
                onReset={() => setFilters(emptyFilters)}
              />
            </div>
          </aside>

          {/* Results */}
          <section className="space-y-4 md:col-span-3">
            {/* Route Header Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs sm:px-5">
              <div>
                <h1 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-xl">
                  <span>{from}</span>
                  <ArrowRight className="h-4 w-4 text-[#00875A]" />
                  <span>{to}</span>
                </h1>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-slate-500 sm:text-sm">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>{dateText}</span>
                  {!loading && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-[#00875A]">
                      {visible.length} {visible.length === 1 ? "coach" : "coaches"}
                    </span>
                  )}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl md:hidden"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
                {showFilters ? "Hide filters" : "Filters"}
              </Button>
            </div>

            {!loading && start !== end && (
              <DateStrip start={start} end={end} trips={all} selected={day} onSelect={setDay} />
            )}

            {/* Sort Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sort:</span>
              {SORTS.map(([key, label]) => (
                <Button
                  key={key}
                  size="sm"
                  variant={sort === key ? "default" : "outline"}
                  className={`rounded-xl text-xs transition ${
                    sort === key
                      ? "bg-[#00875A] text-white shadow-xs hover:bg-[#006F4A]"
                      : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                  }`}
                  onClick={() => setSort(key)}
                >
                  {label}
                </Button>
              ))}
            </div>

            {loading ? (
              <SearchSkeleton />
            ) : all.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                <Bus className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 font-bold text-slate-900">No buses scheduled for these dates</p>
                <p className="mt-1 text-sm text-slate-500">Try selecting a wider date range or a nearby date.</p>
              </div>
            ) : visible.length === 0 ? (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
                <p className="font-bold text-slate-900">No trips match your active filters</p>
                <p className="text-sm text-slate-500">Clear one or more filters to view available coaches.</p>
                <Button variant="outline" className="rounded-xl" onClick={() => setFilters(emptyFilters)}>
                  Reset filters
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {groups.map((g) => (
                  <div key={g.date} className="space-y-3">
                    <div className="flex items-baseline justify-between px-1">
                      <h2 className="text-base font-bold text-slate-900">{formatDayLong(g.date)}</h2>
                      <p className="text-xs font-medium text-slate-500">
                        {g.trips.length} trip(s) · from{" "}
                        <span className="font-bold text-[#00875A]">
                          {formatPrice(Math.min(...g.trips.map((t) => t.price)))}
                        </span>
                      </p>
                    </div>
                    {g.trips.map((t) => (
                      <TripCard key={t.id} trip={t} />
                    ))}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

// Reads the URL. The key resets filters and the day selection on every new search.
function SearchRoot() {
  const params = useSearchParams();
  const from = params.get("from") || "";
  const to = params.get("to") || "";
  const start = params.get("dateFrom") || params.get("date") || "";
  const end = params.get("dateTo") || start;

  return <SearchResults key={`${from}|${to}|${start}|${end}`} from={from} to={to} start={start} end={end} />;
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchRoot />
    </Suspense>
  );
}
