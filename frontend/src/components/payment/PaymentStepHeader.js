import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import PaymentHoldTimer from "@/components/payment/PaymentHoldTimer";

const CHECKOUT_STAGES = [
  { id: 1, title: "Method", hint: "Select wallet or card" },
  { id: 2, title: "Account", hint: "Enter number" },
  { id: 3, title: "Verify & Pay", hint: "Confirm via OTP" },
];

/**
 * Top checkout header with booking metadata, hold timer, and 3-stage progress track.
 */
export default function PaymentStepHeader({ booking, secondsLeft, activeStage }) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/my-bookings"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              My Bookings
            </Link>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
              Booking #{booking.id}
            </span>
            <StatusBadge status={booking.status} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Complete your payment
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              Encrypted demo checkout — seats are reserved until the timer runs out.
            </p>
          </div>
        </div>

        <PaymentHoldTimer secondsLeft={secondsLeft} />
      </div>

      {/* 3-segment micro checkout progress */}
      <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 sm:gap-3">
        {CHECKOUT_STAGES.map((stage) => {
          const completed = activeStage > stage.id;
          const current = activeStage === stage.id;

          return (
            <div
              key={stage.id}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 transition-colors ${
                current
                  ? "border-emerald-200 bg-emerald-50/70"
                  : completed
                    ? "border-emerald-100 bg-emerald-50/30"
                    : "border-slate-100 bg-slate-50/60"
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  completed
                    ? "bg-emerald-600 text-white"
                    : current
                      ? "bg-[#00875A] text-white ring-4 ring-emerald-500/15"
                      : "bg-slate-200 text-slate-600"
                }`}
              >
                {completed ? <Check className="h-3.5 w-3.5" /> : stage.id}
              </span>
              <div className="min-w-0">
                <p
                  className={`truncate text-xs font-semibold sm:text-sm ${
                    current || completed ? "text-slate-900" : "text-slate-500"
                  }`}
                >
                  {stage.title}
                </p>
                <p className="hidden truncate text-[11px] text-slate-500 sm:block">{stage.hint}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
