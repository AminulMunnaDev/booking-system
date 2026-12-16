import { useRef } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  KeyRound,
  Lock,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEMO_OTP,
  formatAccountInput,
  getPaymentMethod,
  maskAccountNumber,
} from "@/lib/payment";

function OtpDigitBoxes({ value, onChange, hasError }) {
  const inputsRef = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || "");

  function updateAt(index, nextChar) {
    const clean = nextChar.replace(/\D/g, "");
    if (!clean) {
      const next = digits.map((d, i) => (i === index ? "" : d)).join("");
      onChange(next);
      return;
    }

    // Handle multi-digit paste/autofill across remaining slots
    const chars = clean.slice(0, 6 - index).split("");
    const merged = [...digits];
    chars.forEach((ch, offset) => {
      merged[index + offset] = ch;
    });
    onChange(merged.join(""));

    const focusIdx = Math.min(5, index + chars.length);
    inputsRef.current[focusIdx]?.focus();
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[index]) {
        updateAt(index, "");
      } else if (index > 0) {
        const prev = digits.map((d, i) => (i === index - 1 ? "" : d)).join("");
        onChange(prev);
        inputsRef.current[index - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handlePaste(e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    const focusIdx = Math.min(5, pasted.length);
    inputsRef.current[focusIdx]?.focus();
  }

  return (
    <div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-2.5">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={6}
          aria-label={`OTP digit ${i + 1}`}
          value={digit}
          onFocus={(e) => e.target.select()}
          onChange={(e) => updateAt(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`h-12 w-full max-w-[48px] rounded-xl border bg-white text-center font-mono text-lg font-bold text-slate-900 shadow-xs transition focus:outline-none focus:ring-2 ${
            hasError
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
              : digit
                ? "border-emerald-500 bg-emerald-50/30 focus:border-emerald-600 focus:ring-emerald-600/20"
                : "border-slate-200 focus:border-emerald-600 focus:ring-emerald-600/20"
          }`}
        />
      ))}
    </div>
  );
}

/**
 * Segment 2: Account/card entry and guided 6-digit OTP verification panel.
 */
export default function PaymentOtpSection({
  method,
  accountNumber,
  accountError,
  otpSent,
  otp,
  otpError,
  onAccountChange,
  onSendOtp,
  onChangeAccount,
  onOtpChange,
  onFillDemoOtp,
}) {
  const meta = getPaymentMethod(method);
  const isCard = meta.category === "CARD";
  const Icon = isCard ? CreditCard : Smartphone;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
      {/* Segment header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Segment 2 of 2
          </span>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {isCard ? "Card details & verification" : `${meta.label} wallet & OTP`}
          </h2>
        </div>

        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${meta.brandSoftBg} ${meta.brandBorder} ${meta.brandText}`}
        >
          <span className={`h-2 w-2 rounded-full ${meta.brandBg}`} />
          Paying with {meta.label}
        </span>
      </div>

      {/* Sub-segment A: Account / Card Number */}
      <div className="space-y-2">
        <Label htmlFor="payment-account" className="text-sm font-medium text-slate-700">
          {isCard ? "Card Number" : `${meta.label} Mobile Number`}
        </Label>

        {otpSent ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  {isCard ? "Verified Card" : `${meta.label} Account`}
                </p>
                <p className="font-mono text-sm font-bold text-slate-900">
                  {isCard ? maskAccountNumber(method, accountNumber) : `+88 ${accountNumber}`}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onChangeAccount}
              className="border-emerald-200 bg-white text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
            >
              Change number
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex flex-1">
              {!isCard ? (
                <span className="inline-flex items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3.5 text-sm font-semibold text-slate-600 select-none">
                  +88
                </span>
              ) : (
                <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              )}
              <Input
                id="payment-account"
                inputMode="numeric"
                value={accountNumber}
                onChange={(e) => onAccountChange(formatAccountInput(method, e.target.value))}
                placeholder={isCard ? "4242 4242 4242 4242" : "01XXXXXXXXX"}
                className={`h-11 bg-slate-50/60 font-mono text-sm focus-visible:bg-white focus-visible:ring-emerald-600 ${
                  isCard ? "rounded-xl pl-10" : "rounded-l-none rounded-r-xl"
                } ${accountError ? "border-red-500 focus-visible:ring-red-500" : "border-slate-200"}`}
                required
              />
            </div>
            <Button
              type="button"
              onClick={onSendOtp}
              className="h-11 shrink-0 rounded-xl bg-[#00875A] px-5 font-semibold text-white shadow-xs transition hover:bg-[#006F4A]"
            >
              Send OTP
            </Button>
          </div>
        )}

        {accountError ? (
          <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {accountError}
          </p>
        ) : (
          !otpSent && (
            <p className="text-xs text-slate-500">
              {isCard
                ? "Enter any 12–19 digit card number to receive a one-time demo verification code."
                : `Enter your 11-digit ${meta.label} wallet number starting with 01.`}
            </p>
          )
        )}
      </div>

      {/* Sub-segment B: 6-digit OTP verification */}
      {otpSent && (
        <div className="mt-5 space-y-4 rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">Enter 6-digit verification OTP</p>
                <p className="text-xs text-slate-500">
                  Sent to {isCard ? "your registered phone" : accountNumber}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onSendOtp}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Resend OTP
            </button>
          </div>

          <div className="space-y-2">
            <OtpDigitBoxes value={otp} onChange={onOtpChange} hasError={Boolean(otpError)} />
            {otpError && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                {otpError}
              </p>
            )}
          </div>

          {/* Sandbox helper bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Sandbox demo OTP:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-bold text-slate-900">
                  {DEMO_OTP}
                </code>
              </span>
            </div>
            <button
              type="button"
              onClick={onFillDemoOtp}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <Sparkles className="h-3 w-3" />
              Auto-fill {DEMO_OTP}
            </button>
          </div>
        </div>
      )}

      {/* Subtle security note */}
      {!otpSent && (
        <div className="mt-5 flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs text-slate-500">
          <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>Demo sandbox mode — no real charges are made to your wallet or card.</span>
        </div>
      )}
    </section>
  );
}
