"use client";

import dynamic from "next/dynamic";

const SeatCabin3DCanvas = dynamic(() => import("@/components/seats/SeatCabin3DCanvas"), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full animate-pulse rounded-2xl border border-slate-200 bg-slate-100 sm:h-[460px]" />
  ),
});

/**
 * SSR-safe wrapper around the interactive Three.js 3D coach seat selector.
 */
export default function SeatCabin3D(props) {
  return <SeatCabin3DCanvas {...props} />;
}
