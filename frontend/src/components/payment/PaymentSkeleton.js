/**
 * Segmented loading skeleton matching the 12-column payment checkout layout.
 */
export default function PaymentSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-36 rounded-2xl border border-slate-200 bg-white p-6" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="h-72 rounded-2xl border border-slate-200 bg-white p-6" />
          <div className="h-44 rounded-2xl border border-slate-200 bg-white p-6" />
        </div>
        <div className="lg:col-span-5">
          <div className="h-96 rounded-2xl border border-slate-200 bg-white p-6" />
        </div>
      </div>
    </div>
  );
}
