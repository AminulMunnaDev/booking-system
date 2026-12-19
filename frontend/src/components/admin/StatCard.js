import { Card, CardContent } from "@/components/ui/card";

const ACCENTS = {
  emerald: {
    iconBg: "bg-emerald-50 text-[#00875A] ring-1 ring-emerald-200/70",
    bar: "bg-[#00875A]",
  },
  amber: {
    iconBg: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70",
    bar: "bg-amber-500",
  },
  rose: {
    iconBg: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    bar: "bg-rose-500",
  },
  slate: {
    iconBg: "bg-slate-100 text-slate-700 ring-1 ring-slate-200/80",
    bar: "bg-slate-600",
  },
};

export default function StatCard({ title, value, hint, icon: Icon, accent = "emerald" }) {
  const theme = ACCENTS[accent] || ACCENTS.emerald;

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-slate-200/80 bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200/90 hover:shadow-md">
      <span className={`absolute inset-x-0 top-0 h-1 opacity-85 ${theme.bar}`} />
      <CardContent className="p-4 pt-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="truncate text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {title}
            </p>
            <p className="font-heading text-2xl font-extrabold tabular-nums tracking-tight text-slate-900 sm:text-3xl">
              {value}
            </p>
            {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
          </div>
          {Icon && (
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}>
              <Icon className="h-5 w-5" />
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
