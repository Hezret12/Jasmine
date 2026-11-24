"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

import { LIST_PAGE_SIZE } from "@/lib/constants";
import type { ListPage, ListParams, ListQuery } from "@/lib/types";

interface State<T> {
  /** The query (and reload) these rows belong to. */
  key: string;
  items: T[];
  total: number;
  nextOffset: number | null;
  error?: Error;
}

const toError = (error: unknown) => (error instanceof Error ? error : new Error(String(error)));

/**
 * An infinitely scrolling list: loads the first slice for `query`, then the next one
 * each time `loadMore` runs (the table calls it when its end scrolls into view).
 * A new query starts over; rows of the previous one stay visible until it arrives.
 * `reload` refreshes what is already loaded, e.g. after a save or a delete.
 */
export function useInfiniteList<T, TFilters>(
  name: string,
  query: ListQuery<TFilters>,
  fetchPage: (params: ListParams<TFilters>) => Promise<ListPage<T>>,
  limit = LIST_PAGE_SIZE,
) {
  const [reloadToken, setReloadToken] = useState(0);
  const [state, setState] = useState<State<T> | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const queryKey = `${name}:${JSON.stringify(query)}`;
  const requestKey = `${queryKey}::${reloadToken}`;
  const loaded = useRef(0);
  const fetchEvent = useEffectEvent((params: ListParams<TFilters>) => fetchPage(params));
  const queryEvent = useEffectEvent(() => query);

  useEffect(() => {
    let active = true;
    // On a reload keep as many rows as were loaded; a new query starts from one slice.
    const reloading = state?.key.startsWith(`${queryKey}::`) ?? false;
    const size = reloading ? Math.min(Math.max(loaded.current, limit), 100) : limit;
    fetchEvent({ ...queryEvent(), offset: 0, limit: size }).then(
      (page) => {
        if (!active) return;
        loaded.current = page.items.length;
        setState({ key: requestKey, items: page.items, total: page.total, nextOffset: page.nextOffset });
      },
      (error: unknown) => active && setState((current) => ({ key: requestKey, items: current?.items ?? [], total: current?.total ?? 0, nextOffset: null, error: toError(error) })),
    );
    return () => {
      active = false;
    };
    // `state` is read only to tell a reload from a new query.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey, limit]);

  const isLoading = state?.key !== requestKey;
  const hasMore = !isLoading && !state?.error && state?.nextOffset != null;

  const loadMore = useCallback(async () => {
    if (!state || state.key !== requestKey || state.nextOffset == null || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchPage({ ...query, offset: state.nextOffset, limit });
      setState((current) => {
        if (!current || current.key !== requestKey) return current;
        // Rows can shift between requests; never show one twice.
        const items = [...current.items, ...page.items];
        loaded.current = items.length;
        return { ...current, items, total: page.total, nextOffset: page.nextOffset };
      });
    } catch (error) {
      setState((current) => (current && current.key === requestKey ? { ...current, error: toError(error) } : current));
    } finally {
      setLoadingMore(false);
    }
  }, [state, requestKey, loadingMore, fetchPage, query, limit]);

  const reload = useCallback(() => setReloadToken((token) => token + 1), []);

  return {
    items: state?.items,
    total: state?.total ?? 0,
    error: isLoading ? undefined : state?.error,
    isLoading,
    isLoadingMore: loadingMore,
    hasMore,
    loadMore,
    reload,
  };
}

export type InfiniteList<T> = ReturnType<typeof useInfiniteList<T, unknown>>;
