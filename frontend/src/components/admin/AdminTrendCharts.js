"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/format";

function RevenueTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-slate-900">{label}</p>
      <p className="mt-1 font-semibold text-[#00875A]">Revenue: {formatPrice(item?.revenue || 0)}</p>
      <p className="text-slate-600">Confirmed: {item?.confirmed || 0}</p>
    </div>
  );
}

function BookingsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="font-bold text-slate-900">{label}</p>
      <p className="mt-1 font-semibold text-[#00875A]">Active bookings: {item?.bookings || 0}</p>
      <p className="font-semibold text-rose-600">Cancelled: {item?.cancelled || 0}</p>
    </div>
  );
}

/**
 * Interactive 7-day Recharts visualizations for the Admin Dashboard.
 */
export default function AdminTrendCharts({ dailyTrend = [] }) {
  if (!dailyTrend || dailyTrend.length === 0) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="min-w-0 rounded-2xl border-slate-200/80 shadow-xs">
        <CardHeader className="border-b border-slate-100 pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
            <TrendingUp className="h-4 w-4 text-[#00875A]" />
            7-Day Confirmed Revenue
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={230}>
              <AreaChart data={dailyTrend} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="busgoRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00875A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#00875A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip content={<RevenueTooltip />} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#00875A"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#busgoRevGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card className="min-w-0 rounded-2xl border-slate-200/80 shadow-xs">
        <CardHeader className="border-b border-slate-100 pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-900">
            <BarChart3 className="h-4 w-4 text-[#00875A]" />
            7-Day Bookings vs Cancellations
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-[230px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={dailyTrend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip content={<BookingsTooltip />} />
                <Bar dataKey="bookings" name="Active" fill="#00875A" radius={[6, 6, 0, 0]} maxBarSize={26} />
                <Bar dataKey="cancelled" name="Cancelled" fill="#F43F5E" radius={[6, 6, 0, 0]} maxBarSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
