"use client";

import dynamic from "next/dynamic";

const LeafletMapCanvas = dynamic(() => import("@/components/map/LeafletMapCanvas"), {
  ssr: false,
  loading: () => (
    <div className="h-[340px] w-full animate-pulse rounded-2xl border border-slate-200 bg-slate-100" />
  ),
});

/**
 * SSR-safe dynamic wrapper around LeafletMapCanvas.
 */
export default function RouteMap(props) {
  return <LeafletMapCanvas {...props} />;
}
