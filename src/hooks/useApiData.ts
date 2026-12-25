"use client";

import { useEffect, useState } from "react";
import { ApiError, apiFetch } from "@/lib/api";

export function useApiData<T>(path: string) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${path}#${reloadKey}`;

  const [result, setResult] = useState<{ key: string; data: T } | null>(null);
  const [failure, setFailure] = useState<{
    key: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    apiFetch<T>(path)
      .then((data) => {
        if (cancelled) return;
        setResult({ key: requestKey, data });
        setFailure(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setFailure({
          key: requestKey,
          message:
            err instanceof ApiError ? err.message : "Something went wrong",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [path, requestKey]);

  return {
    data: result?.data ?? null,
    error: failure?.key === requestKey ? failure.message : "",
    fetching: result?.key !== requestKey && failure?.key !== requestKey,
    reload: () => setReloadKey((value) => value + 1),
  };
}
