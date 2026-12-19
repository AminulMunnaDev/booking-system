"use client";

import { usePathname } from "next/navigation";
import { Check, ChevronRight } from "lucide-react";

const steps = ["Choose Trip", "Select Seats", "Passenger Details", "Payment", "Ticket"];

function currentStep(pathname) {
  if (pathname.startsWith("/search")) return 0;
  if (pathname.startsWith("/trips/")) return 1;
  if (pathname.startsWith("/booking/")) return 2;
  if (pathname.startsWith("/payment/")) return pathname.endsWith("/success") ? 4 : 3;
  if (pathname.startsWith("/tickets/")) return 4;
  return -1; // not a booking page: show nothing
}

// Emerald booking journey progress bar rendered below the navbar.
export default function Stepper() {
  const current = currentStep(usePathname());
  if (current < 0) return null;

  return (
    <div className="mt-3 px-3 sm:px-6 print:hidden">
      <div className="mx-auto flex max-w-6xl items-center gap-1.5 overflow-x-auto rounded-2xl border border-white/20 bg-gradient-to-r from-[#00875A]/92 via-[#059669]/92 to-[#047857]/92 px-4 py-2.5 text-xs text-white shadow-sm backdrop-blur-md sm:text-sm">
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;

          return (
            <span key={s} className="flex shrink-0 items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 transition ${
                  active
                    ? "bg-white font-bold text-[#00875A] shadow-xs"
                    : done
                      ? "bg-white/15 font-medium text-white"
                      : "text-emerald-100/75"
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    active
                      ? "bg-emerald-100 text-[#00875A]"
                      : done
                        ? "bg-emerald-300/30 text-white"
                        : "border border-white/30 text-emerald-100/80"
                  }`}
                >
                  {done ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : i + 1}
                </span>
                <span>{s}</span>
              </span>
              {i < steps.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-emerald-100/60" />}
            </span>
          );
        })}
      </div>
    </div>
  );
}
