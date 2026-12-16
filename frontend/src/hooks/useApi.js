"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";

// const { data, loading, reload, silentReload } = useApi("/admin/buses");
// Optional 3rd arg: { pollMs: 15000, refreshOnFocus: true } for live sync across tabs/roles.
export default function useApi(path, auth = true, options = {}) {
  const { pollMs = 0, refreshOnFocus = false } = options;
  const [result, setResult] = useState({ baseKey: null, requestKey: null, data: null });
  const [nonce, setNonce] = useState(0);
  const [silentNonce, setSilentNonce] = useState(0);

  const baseKey = path ? `${path}|${auth}` : null;
  const requestKey = baseKey ? `${baseKey}|${nonce}|${silentNonce}` : null;

  useEffect(() => {
    if (!requestKey || !baseKey) return;
    let cancelled = false;
    const isSilent = silentNonce > 0;

    api(path, { auth })
      .then((data) => {
        if (!cancelled) setResult({ baseKey, requestKey, data });
      })
      .catch((err) => {
        if (!cancelled) {
          if (!isSilent) {
            setResult({ baseKey, requestKey, data: null });
            toast.error(err.message);
          }
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestKey, baseKey, path, auth, silentNonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const silentReload = useCallback(() => setSilentNonce((n) => n + 1), []);

  useEffect(() => {
    if (!baseKey || (!pollMs && !refreshOnFocus)) return;

    const triggerIfVisible = () => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        silentReload();
      }
    };

    const timer = pollMs > 0 ? setInterval(triggerIfVisible, pollMs) : null;
    if (refreshOnFocus && typeof window !== "undefined") {
      window.addEventListener("focus", triggerIfVisible);
      document.addEventListener("visibilitychange", triggerIfVisible);
    }

    return () => {
      if (timer) clearInterval(timer);
      if (refreshOnFocus && typeof window !== "undefined") {
        window.removeEventListener("focus", triggerIfVisible);
        document.removeEventListener("visibilitychange", triggerIfVisible);
      }
    };
  }, [baseKey, pollMs, refreshOnFocus, silentReload]);

  // Silent reloads keep previous data on screen without flashing loading skeletons
  const sameQuery = baseKey && result.baseKey === baseKey;
  const loading = Boolean(requestKey) && !sameQuery;
  const data = sameQuery ? result.data : null;

  return { data, loading, reload, silentReload };
}
