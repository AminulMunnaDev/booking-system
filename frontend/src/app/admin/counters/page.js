"use client";

import { useState } from "react";
import { ExternalLink, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import useApi from "@/hooks/useApi";
import PageHeader from "@/components/common/PageHeader";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable from "@/components/admin/DataTable";
import CounterFormDialog from "@/components/admin/CounterFormDialog";
import { selectClass } from "@/components/admin/FormField";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { directionsUrl } from "@/lib/map";

export default function AdminCountersPage() {
  const [cityFilter, setCityFilter] = useState("");
  const query = cityFilter ? `/admin/counters?city=${encodeURIComponent(cityFilter)}` : "/admin/counters";
  const { data, loading, reload } = useApi(query);
  const { data: busesData } = useApi("/admin/buses");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const counters = data?.data ?? [];
  const buses = busesData?.data ?? [];
  const cities = [...new Set(counters.map((c) => c.city))].sort();

  async function confirmDelete() {
    setBusy(true);
    try {
      await api(`/admin/counters/${deleting.id}`, { method: "DELETE" });
      toast.success("Counter deleted");
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(null);
      setBusy(false);
    }
  }

  const columns = [
    {
      header: "Counter",
      cell: (c) => (
        <div>
          <p className="font-semibold text-slate-900">{c.name}</p>
          {c.landmark && <p className="text-xs text-slate-500">Near {c.landmark}</p>}
        </div>
      ),
    },
    {
      header: "Company",
      cell: (c) =>
        c.bus ? (
          <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-[#00875A]">
            {c.bus.name}
          </Badge>
        ) : (
          <Badge variant="secondary">Shared Terminal</Badge>
        ),
    },
    { header: "City", cell: (c) => <span className="font-medium text-slate-700">{c.city}</span> },
    {
      header: "Address",
      cell: (c) => (
        <div className="max-w-[240px]">
          <p className="truncate text-xs text-slate-600" title={c.address}>
            {c.address}
          </p>
          {c.phone && <p className="text-[11px] text-slate-400">{c.phone}</p>}
        </div>
      ),
    },
    {
      header: "Map Pin",
      cell: (c) => (
        <a
          href={directionsUrl(c.latitude, c.longitude, c.name)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 font-mono text-[11px] font-semibold text-[#00875A] ring-1 ring-slate-200 hover:bg-emerald-50"
        >
          <MapPin className="h-3 w-3" />
          {c.latitude.toFixed(3)}, {c.longitude.toFixed(3)}
          <ExternalLink className="h-2.5 w-2.5" />
        </a>
      ),
    },
    {
      header: "Actions",
      className: "text-right",
      cell: (c) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            onClick={() => {
              setEditing(c);
              setFormOpen(true);
            }}
          >
            <Pencil className="mr-1 h-3.5 w-3.5" />
            Edit
          </Button>
          <Button variant="destructive" size="sm" className="rounded-lg" onClick={() => setDeleting(c)}>
            <Trash2 className="mr-1 h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Bus Counters" subtitle="Pin company boarding and dropping points on the map for passengers.">
        <select
          className={`${selectClass} w-40`}
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
        >
          <option value="">All cities</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>

        <Button
          className="h-10 rounded-xl bg-[#00875A] px-4 font-semibold text-white hover:bg-[#006F4A]"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Add counter
        </Button>
      </PageHeader>

      <DataTable
        columns={columns}
        rows={counters}
        loading={loading}
        emptyText="No counters found. Add your first bus company counter."
      />

      <CounterFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        counter={editing}
        buses={buses}
        onSaved={reload}
      />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete bus counter?"
        description={deleting ? `Remove ${deleting.name} (${deleting.city}) from the counter directory?` : ""}
        confirmText="Delete"
        onConfirm={confirmDelete}
        loading={busy}
      />
    </div>
  );
}
