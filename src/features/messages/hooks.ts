"use client";

import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { messagesApi } from "@/features/messages/api";
import type { MessageFilters } from "@/features/messages/types";

export function useMessageList(query: ListQuery<MessageFilters>) {
  return useInfiniteList("messages", query, messagesApi.list);
}
