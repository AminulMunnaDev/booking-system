import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function StatCard({ title, value }) {
  return (
    <Card className="rounded-2xl border-slate-200/80 shadow-xs transition hover:border-emerald-200 hover:shadow-sm">
      <CardHeader className="pb-1">
        <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-extrabold tabular-nums tracking-tight text-slate-900 sm:text-3xl">{value}</p>
      </CardContent>
    </Card>
  );
}
