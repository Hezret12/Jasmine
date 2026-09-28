"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";

interface Result<T> {
  key: string;
  data?: T;
  error?: Error;
}

/**
 * Minimal data-fetching hook used by feature hooks (`features/x/hooks.ts`).
 * `key` identifies the request — when it changes, the fetcher runs again.
 * Previous data is kept while refetching so tables don't flash.
 *
 * Can be swapped for TanStack Query later without touching page components,
 * because pages only consume the feature hooks.
 */
export function useAsyncData<T>(key: string, fetcher: () => Promise<T>) {
  const [reloadToken, setReloadToken] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const requestKey = `${key}::${reloadToken}`;
  const runFetcher = useEffectEvent(() => fetcher());

  useEffect(() => {
    let active = true;
    runFetcher().then(
      (data) => active && setResult({ key: requestKey, data }),
      (error: unknown) =>
        active && setResult({ key: requestKey, error: error instanceof Error ? error : new Error(String(error)) }),
    );
    return () => {
      active = false;
    };
  }, [requestKey]);

  const isLoading = result?.key !== requestKey;
  const refetch = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    data: result?.data,
    error: isLoading ? undefined : result?.error,
    isLoading,
    refetch,
  };
}
