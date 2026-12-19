"use client";

import { useMemo, useState } from "react";
import { Bus, ExternalLink, MapPin, Navigation, Phone, Route } from "lucide-react";
import RouteMap from "@/components/map/RouteMap";
import { STOP_TYPE_META, directionsUrl } from "@/lib/map";

const TYPE_FILTERS = [
  { key: "ALL", label: "All stops" },
  { key: "BOARDING", label: "Boarding" },
  { key: "REST", label: "Rest stops" },
  { key: "DROPPING", label: "Dropping" },
];

/**
 * Interactive Route & Bus Counter explorer showing route polyline + clickable company stops.
 */
export default function RouteMapExplorer({
  title = "Route & company bus counters",
  subtitle,
  distanceKm,
  stops = [],
  waypoints = [],
  showBusFilter = false,
  heightClass = "h-[360px]",
}) {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [busFilter, setBusFilter] = useState("ALL");
  const [selectedId, setSelectedId] = useState(null);

  const busNames = useMemo(() => {
    const names = new Set();
    stops.forEach((s) => {
      if (s.busName) names.add(s.busName);
    });
    return [...names].sort();
  }, [stops]);

  const visibleStops = useMemo(() => {
    return stops.filter((s) => {
      if (typeFilter !== "ALL" && s.type !== typeFilter) return false;
      if (busFilter !== "ALL" && s.busName !== busFilter) return false;
      return true;
    });
  }, [stops, typeFilter, busFilter]);

  const hasRestStops = stops.some((s) => s.type === "REST");

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-[#00875A]">
              <Route className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">{title}</h2>
            {distanceKm && (
              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#00875A]">
                ~{distanceKm} km
              </span>
            )}
          </div>
          {subtitle && <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00875A]" />
            Boarding
          </span>
          {hasRestStops && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              Rest
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
            Dropping
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {TYPE_FILTERS.filter((f) => f.key !== "REST" || hasRestStops).map((f) => {
            const active = typeFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => {
                  setTypeFilter(f.key);
                  setSelectedId(null);
                }}
                className={`rounded-xl border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-[#00875A] bg-emerald-50 text-[#00875A]"
                    : "border-slate-200 bg-slate-50/70 text-slate-600 hover:border-slate-300 hover:bg-white"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {showBusFilter && busNames.length > 1 && (
          <div className="flex items-center gap-2">
            <Bus className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={busFilter}
              onChange={(e) => {
                setBusFilter(e.target.value);
                setSelectedId(null);
              }}
              aria-label="Filter counters by bus company"
              className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-600"
            >
              <option value="ALL">All bus companies ({busNames.length})</option>
              {busNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Split Panel: Counter List + Interactive Map */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div
          data-lenis-prevent
          className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-5"
        >
          {visibleStops.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
              No counter locations match this filter yet. The route corridor is still shown on the map.
            </div>
          ) : (
            visibleStops.map((stop) => {
              const meta = STOP_TYPE_META[stop.type] || STOP_TYPE_META.BOARDING;
              const selected = String(selectedId) === String(stop.id);
              return (
                <div
                  key={stop.id}
                  onClick={() => setSelectedId(stop.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(stop.id);
                    }
                  }}
                  className={`cursor-pointer rounded-xl border p-3 text-left transition ${
                    selected
                      ? "border-[#00875A] bg-emerald-50/60 ring-2 ring-emerald-600/15"
                      : "border-slate-200/80 bg-slate-50/50 hover:border-emerald-300 hover:bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${meta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">
                      {stop.stopTime ? `${stop.city} · ${stop.stopTime}` : stop.city}
                    </span>
                  </div>

                  <p className="mt-1.5 text-sm font-bold text-slate-900">{stop.name}</p>
                  {stop.busName && (
                    <p className="text-[11px] font-semibold text-[#00875A]">{stop.busName}</p>
                  )}
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>{stop.address}</span>
                  </p>
                  {stop.landmark && (
                    <p className="mt-0.5 pl-5 text-[11px] text-slate-400">Near: {stop.landmark}</p>
                  )}

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pl-5 text-[11px]">
                    {stop.phone ? (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Phone className="h-3 w-3" />
                        {stop.phone}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <Navigation className="h-3 w-3" />
                        Focus pin
                      </span>
                    )}
                    <a
                      href={directionsUrl(stop.latitude, stop.longitude, stop.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-semibold text-[#00875A] hover:underline"
                    >
                      Directions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7">
          <RouteMap
            markers={visibleStops}
            waypoints={waypoints}
            selectedId={selectedId}
            onSelectMarker={(m) => setSelectedId(m.id)}
            heightClass={heightClass}
          />
        </div>
      </div>
    </section>
  );
}
