"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { certificatesApi } from "@/features/certificates/api";
import type { CertificateFilters } from "@/features/certificates/types";

export function useCertificates(query: ListQuery<CertificateFilters>) {
  return useInfiniteList("certificates", query, certificatesApi.list);
}


export function useCertificate(id: string) {
  return useAsyncData(`certificate:${id}`, () => certificatesApi.get(id));
}
