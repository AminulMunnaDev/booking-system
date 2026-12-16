"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bus,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { fieldErrors } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function onSubmit(e) {
    e.preventDefault();
    setErrors({});

    if (form.password !== form.confirm) {
      setErrors({ confirm: "Passwords do not match" });
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      toast.success("Account created. Please log in.");
      router.push("/login");
    } catch (err) {
      setErrors(fieldErrors(err));
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex w-full flex-col px-4 py-4">
      <div className="animate-scale-in mx-auto my-auto grid w-full max-w-5xl overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-xl shadow-emerald-950/5 lg:grid-cols-12">
        {/* Left Branding Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#00875A] via-[#059669] to-[#047857] p-8 text-white lg:col-span-5 lg:flex">
          <div className="animate-float-slow pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-emerald-950/25 blur-2xl" />

          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white transition hover:opacity-90">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/25 bg-white/15 backdrop-blur-xs">
                <Bus className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight">BusGo</span>
            </Link>

            <div className="mt-8 space-y-3">
              <span className="inline-block rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Free Passenger Account
              </span>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight">
                Book bus tickets in under 60 seconds.
              </h2>
              <p className="text-sm leading-relaxed text-emerald-100">
                Create your account once to save passenger details, view trip history, and get instant booking confirmations.
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-3 border-t border-white/15 pt-6 text-sm text-emerald-50">
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" />
              <span>Choose your exact bus seats on an interactive map</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" />
              <span>Easy cancellations & booking history in one place</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-xs">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-200" />
              <span>Zero hidden counter fees</span>
            </div>
          </div>
        </div>

        {/* Right Registration Form Panel */}
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-emerald-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Home
            </Link>

            <div className="flex items-center gap-1.5 font-extrabold text-[#00875A] lg:hidden">
              <Bus className="h-5 w-5" />
              <span>BusGo</span>
            </div>
          </div>

          <div className="mb-5">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Register to book bus tickets and manage your upcoming trips.
            </p>
          </div>

          <form onSubmit={onSubmit} className="space-y-3.5">
            {/* Full Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="font-medium text-slate-700">
                Full Name
              </Label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={set("name")}
                  placeholder="e.g. Tanvir Ahmed"
                  className={`h-11 rounded-xl border-slate-200 bg-slate-50/60 pl-10 transition focus-visible:bg-white focus-visible:ring-emerald-600 ${
                    errors.name ? "border-red-500 focus-visible:ring-red-500" : ""
                  }`}
                  required
                />
              </div>
              {errors.name && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  {errors.name}
                </p>
              )}
            </div>

            {/* Email & Phone Row on Desktop */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="font-medium text-slate-700">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={set("email")}
                    placeholder="you@example.com"
                    className={`h-11 rounded-xl border-slate-200 bg-slate-50/60 pl-10 transition focus-visible:bg-white focus-visible:ring-emerald-600 ${
                      errors.email ? "border-red-500 focus-visible:ring-red-500" : ""
                    }`}
                    required
                  />
                </div>
                {errors.email && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="font-medium text-slate-700">
                  Mobile Number
                </Label>
                <div className="relative flex">
                  <span className="inline-flex select-none items-center rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-3 text-sm font-medium text-slate-600">
                    +88
                  </span>
                  <Input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={set("phone")}
                    placeholder="01XXXXXXXXX"
                    className={`h-11 rounded-l-none rounded-r-xl border-slate-200 bg-slate-50/60 transition focus-visible:bg-white focus-visible:ring-emerald-600 ${
                      errors.phone ? "border-red-500 focus-visible:ring-red-500" : ""
                    }`}
                    required
                  />
                </div>
                {errors.phone && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Password & Confirm Password Row on Desktop */}
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="password" className="font-medium text-slate-700">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={set("password")}
                    placeholder="Create password"
                    className={`h-11 rounded-xl border-slate-200 bg-slate-50/60 pl-10 pr-10 transition focus-visible:bg-white focus-visible:ring-emerald-600 ${
                      errors.password ? "border-red-500 focus-visible:ring-red-500" : ""
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirm" className="font-medium text-slate-700">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="confirm"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={set("confirm")}
                    placeholder="Repeat password"
                    className={`h-11 rounded-xl border-slate-200 bg-slate-50/60 pl-10 pr-10 transition focus-visible:bg-white focus-visible:ring-emerald-600 ${
                      errors.confirm ? "border-red-500 focus-visible:ring-red-500" : ""
                    }`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((prev) => !prev)}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirm && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    {errors.confirm}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-1.5">
              <Button
                type="submit"
                disabled={submitting}
                className="group h-11 w-full rounded-xl bg-[#00875A] font-semibold text-white shadow-md shadow-emerald-700/20 transition-all hover:bg-[#006F4A] hover:shadow-lg hover:shadow-emerald-700/25"
              >
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Account...
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Create Account
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                )}
              </Button>
            </div>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-[#00875A] hover:text-[#006F4A] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
