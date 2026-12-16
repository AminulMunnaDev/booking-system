"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2, Clock, Search, TicketX } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import useApi from "@/hooks/useApi";
import useRequireAuth from "@/hooks/useRequireAuth";
import StatusBadge from "@/components/common/StatusBadge";
import PaymentStepHeader from "@/components/payment/PaymentStepHeader";
import PaymentMethodSelector from "@/components/payment/PaymentMethodSelector";
import PaymentOtpSection from "@/components/payment/PaymentOtpSection";
import PaymentOrderSummary from "@/components/payment/PaymentOrderSummary";
import PaymentSkeleton from "@/components/payment/PaymentSkeleton";
import { buttonVariants } from "@/components/ui/button";
import { DEMO_OTP, PAYMENT_WINDOW_MINUTES, formatDateTime, validateAccountNumber } from "@/lib/payment";
import { getCancellationMeta } from "@/lib/cancellation";

export default function PaymentPage() {
  const { bookingId } = useParams();
  const router = useRouter();
  const { ready } = useRequireAuth();
  const { data, loading, reload } = useApi(ready && bookingId ? `/bookings/${bookingId}` : null, true, {
    pollMs: 15000,
    refreshOnFocus: true,
  });
  const b = data?.data;

  const [method, setMethod] = useState("BKASH");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountError, setAccountError] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [paying, setPaying] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const expiresAtMs = b?.expiresAt
    ? new Date(b.expiresAt).getTime()
    : b?.createdAt
      ? new Date(b.createdAt).getTime() + PAYMENT_WINDOW_MINUTES * 60 * 1000
      : 0;
  const secondsLeft =
    b?.status === "PENDING" && expiresAtMs > 0 ? Math.max(0, Math.floor((expiresAtMs - nowMs) / 1000)) : 0;

  // Already confirmed: send user straight to the success page
  useEffect(() => {
    if (b?.status === "CONFIRMED") {
      router.replace(`/payment/${bookingId}/success`);
    }
  }, [b?.status, bookingId, router]);

  // Tick every second while the payment hold is active
  useEffect(() => {
    if (b?.status !== "PENDING" || secondsLeft <= 0) return;
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [b?.status, secondsLeft]);

  function selectMethod(nextMethod) {
    setMethod(nextMethod);
    setAccountNumber("");
    setAccountError("");
    setOtpSent(false);
    setOtp("");
    setOtpError("");
  }

  function handleSendOtp() {
    const err = validateAccountNumber(method, accountNumber);
    if (err) {
      setAccountError(err);
      return;
    }
    setAccountError("");
    setOtpSent(true);
    setOtp("");
    setOtpError("");
    toast.success(`Demo OTP sent to ${accountNumber.trim()} (Use ${DEMO_OTP})`);
  }

  function handleChangeAccount() {
    setOtpSent(false);
    setOtp("");
    setOtpError("");
  }

  function handleFillDemoOtp() {
    setOtp(DEMO_OTP);
    setOtpError("");
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!b || paying || secondsLeft <= 0) return;

    if (!otpSent) {
      handleSendOtp();
      return;
    }

    if (otp.trim() !== DEMO_OTP) {
      const msg = `Invalid OTP. Please enter demo OTP ${DEMO_OTP}.`;
      setOtpError(msg);
      toast.error(msg);
      return;
    }

    setOtpError("");
    setPaying(true);
    try {
      await api(`/bookings/${bookingId}/pay`, {
        method: "POST",
        body: { method },
      });
      toast.success("Payment successful! Ticket confirmed.");
      router.replace(`/payment/${bookingId}/success`);
    } catch (err) {
      toast.error(err.message);
      reload();
    } finally {
      setPaying(false);
    }
  }

  if (!ready || loading) return <PaymentSkeleton />;

  if (!b) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
          <TicketX className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900">Booking not found</h1>
        <p className="mt-1 text-sm text-slate-500">
          This booking does not exist or you do not have permission to view it.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/my-bookings" className={buttonVariants() + " bg-[#00875A] hover:bg-[#006F4A]"}>
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            My Bookings
          </Link>
        </div>
      </div>
    );
  }

  if (b.status === "CONFIRMED") {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900">Already confirmed</h1>
        <p className="mt-1 text-sm text-slate-500">Redirecting to your payment confirmation receipt...</p>
      </div>
    );
  }

  const expired = b.status === "CANCELLED" || secondsLeft <= 0 || !b.canPay;

  if (expired) {
    const cancelledExplicitly = b.status === "CANCELLED" && b.cancelledBy && b.cancelledBy !== "SYSTEM";
    const cancelMeta = cancelledExplicitly ? getCancellationMeta(b) : null;

    return (
      <div className="mx-auto max-w-lg">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-rose-100 bg-rose-50/70 px-6 py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  {b.status === "CANCELLED" ? <AlertCircle className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                </div>
                <div>
                  <h1 className="text-lg font-bold text-slate-900">
                    {cancelledExplicitly ? cancelMeta.userTitle : "Payment window expired"}
                  </h1>
                  <p className="font-mono text-xs text-slate-500">Booking #{b.id}</p>
                </div>
              </div>
              <StatusBadge status={b.status === "CANCELLED" ? "CANCELLED" : "PENDING"} />
            </div>
          </div>

          <div className="space-y-4 p-6 text-sm text-slate-600">
            <p className="leading-relaxed">
              {cancelledExplicitly
                ? `${cancelMeta.sourceLabel}${b.cancelledAt ? ` on ${formatDateTime(b.cancelledAt)}` : ""}. Your reserved seats have been released.`
                : `This booking was cancelled or its ${PAYMENT_WINDOW_MINUTES}-minute seat hold expired. Your reserved seats have been released back to the trip inventory.`}
            </p>
            {b.cancelReason && (
              <p className="rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                Reason: {b.cancelReason}
              </p>
            )}
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/"
                className={buttonVariants() + " flex-1 bg-[#00875A] hover:bg-[#006F4A]"}
              >
                <Search className="mr-1.5 h-4 w-4" />
                Search trips again
              </Link>
              <Link href="/my-bookings" className={buttonVariants({ variant: "outline" }) + " flex-1"}>
                My bookings
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeStage = otpSent ? 3 : accountNumber.trim() ? 2 : 1;

  return (
    <div className="animate-fade-up space-y-6">
      <PaymentStepHeader booking={b} secondsLeft={secondsLeft} activeStage={activeStage} />

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <form id="payment-form" onSubmit={onSubmit} className="space-y-5 lg:col-span-7">
          <PaymentMethodSelector method={method} onSelect={selectMethod} />

          <PaymentOtpSection
            method={method}
            accountNumber={accountNumber}
            accountError={accountError}
            otpSent={otpSent}
            otp={otp}
            otpError={otpError}
            onAccountChange={(val) => {
              setAccountNumber(val);
              if (accountError) setAccountError("");
            }}
            onSendOtp={handleSendOtp}
            onChangeAccount={handleChangeAccount}
            onOtpChange={(val) => {
              setOtp(val);
              if (otpError) setOtpError("");
            }}
            onFillDemoOtp={handleFillDemoOtp}
          />
        </form>

        <PaymentOrderSummary
          booking={b}
          method={method}
          otpSent={otpSent}
          paying={paying}
          secondsLeft={secondsLeft}
        />
      </div>
    </div>
  );
}
