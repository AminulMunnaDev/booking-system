import { Clock } from "lucide-react";
import { PAYMENT_WINDOW_MINUTES, formatCountdown } from "@/lib/payment";

/**
 * Live countdown badge and progress track showing remaining seat-hold time.
 */
export default function PaymentHoldTimer({ secondsLeft }) {
  const totalSeconds = PAYMENT_WINDOW_MINUTES * 60;
  const pct = Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100));
  const urgent = secondsLeft <= 120;

  return (
    <div
      className={`min-w-[210px] rounded-xl border px-3.5 py-2.5 transition-colors ${
        urgent
          ? "border-rose-200 bg-rose-50/90 text-rose-800"
          : "border-amber-200/80 bg-amber-50/80 text-amber-900"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
          <span
            className={`h-2 w-2 rounded-full ${
              urgent ? "animate-ping bg-rose-500" : "animate-pulse bg-amber-500"
            }`}
          />
          <Clock className="h-3.5 w-3.5" />
          Seat hold timer
        </span>
        <span className="font-mono text-sm font-bold tabular-nums tracking-tight">
          {formatCountdown(secondsLeft)}
        </span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/80">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            urgent ? "bg-rose-500" : "bg-amber-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
