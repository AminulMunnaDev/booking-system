import { Check, CreditCard, Smartphone, Sparkles } from "lucide-react";
import { PAYMENT_METHODS } from "@/lib/payment";

function MethodOption({ item, selected, onSelect, wide = false }) {
  const Icon = item.category === "CARD" ? CreditCard : Smartphone;

  return (
    <button
      type="button"
      onClick={() => onSelect(item.value)}
      aria-pressed={selected}
      className={`group relative flex w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        wide ? "sm:col-span-2" : ""
      } ${
        selected
          ? `${item.brandBorder} ${item.brandSoftBg} ring-2 ${item.brandRing} shadow-sm`
          : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold tracking-tight text-white shadow-sm transition-transform group-hover:scale-[1.03] ${item.brandBg}`}
        >
          {item.category === "CARD" ? <Icon className="h-5 w-5" /> : item.shortCode}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">{item.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                selected ? "bg-white/90 text-slate-800 shadow-xs" : "bg-slate-100 text-slate-600"
              }`}
            >
              {item.feeLabel}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500">{item.description}</p>
        </div>
      </div>

      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
          selected
            ? `${item.brandBg} border-transparent text-white`
            : "border-slate-300 bg-white group-hover:border-slate-400"
        }`}
      >
        {selected && <Check className="h-3 w-3 stroke-[3]" />}
      </span>
    </button>
  );
}

/**
 * Segment 1: Branded payment method selector grouped by Mobile Wallets & Cards.
 */
export default function PaymentMethodSelector({ method, onSelect }) {
  const wallets = PAYMENT_METHODS.filter((m) => m.category === "WALLET");
  const cards = PAYMENT_METHODS.filter((m) => m.category === "CARD");

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Segment 1 of 2
          </span>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">Choose payment method</h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <Sparkles className="h-3.5 w-3.5" />
          Zero gateway fees
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Mobile Financial Services (MFS)
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {wallets.map((item) => (
              <MethodOption key={item.value} item={item} selected={method === item.value} onSelect={onSelect} />
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Debit / Credit Cards
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {cards.map((item) => (
              <MethodOption
                key={item.value}
                item={item}
                selected={method === item.value}
                onSelect={onSelect}
                wide
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
