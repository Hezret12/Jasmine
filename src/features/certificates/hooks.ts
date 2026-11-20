"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { certificatesApi } from "@/features/certificates/api";
import type { CertificateFilters } from "@/features/certificates/types";

export function useCertificates(params: ListParams<CertificateFilters>) {
  return useAsyncData(`certificates:${JSON.stringify(params)}`, () => certificatesApi.list(params));
}

export function useCertificateAlerts(refreshKey = 0) {
  return useAsyncData(`certificates:alerts:${refreshKey}`, () => certificatesApi.alerts());
}

export function useCertificate(id: string) {
  return useAsyncData(`certificate:${id}`, () => certificatesApi.get(id));
}
