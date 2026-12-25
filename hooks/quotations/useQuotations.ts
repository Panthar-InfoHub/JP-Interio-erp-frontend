"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { productsApi } from "@/lib/api/catalog.api";
import { partnersApi } from "@/lib/api/partners.api";
import { quotationsApi } from "@/lib/api/quotations.api";
import { queryKeys } from "@/lib/query/queryKeys";
import type { CompanyDetailsInput, Quotation, QuotationInput } from "@/types/quotation";

/** Quotations (F17, DEC-352). Admin only. */

/** How many matches the form's partner and product pickers show. */
export const PICKER_LIMIT = 20;

export function useQuotationList(query: Record<string, string | number>) {
  return useQuery({
    queryKey: queryKeys.quotations.list(query),
    queryFn: () => quotationsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useQuotation(id: string | null) {
  return useQuery({
    queryKey: queryKeys.quotations.detail(id ?? ""),
    queryFn: () => quotationsApi.get(id as string),
    enabled: Boolean(id),
  });
}

/** null = not filled in yet. */
export function useCompanyDetails() {
  return useQuery({ queryKey: queryKeys.quotations.company, queryFn: quotationsApi.company });
}

/** Active verified partners for the form (the partner list holds verified ones only). */
export function useQuotationPartnerSearch(search: string) {
  const term = search.trim();
  return useQuery({
    queryKey: queryKeys.quotations.partners(term),
    queryFn: () =>
      partnersApi.list({ search: term || undefined, status: "active", limit: PICKER_LIMIT }),
    placeholderData: keepPreviousData,
  });
}

/** Switched-on products for the form, with MRP, HSN and GST %. */
export function useQuotationProductSearch(search: string) {
  const term = search.trim();
  return useQuery({
    queryKey: queryKeys.quotations.products(term),
    queryFn: () =>
      productsApi.list({
        search: term || undefined,
        status: "active",
        sort: "name",
        limit: PICKER_LIMIT,
      }),
    placeholderData: keepPreviousData,
  });
}

/** A picked partner's details, to fill in the form. */
export function usePartnerCustomer() {
  return useMutation({ mutationFn: (partnerId: string) => quotationsApi.customer(partnerId) });
}

export function useSaveCompanyDetails() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CompanyDetailsInput) => quotationsApi.saveCompany(input),
    onSuccess: (reply) => queryClient.setQueryData(queryKeys.quotations.company, reply.data),
  });
}

/** The reply replaces the open quotation; the lists are refreshed. */
function useSaved() {
  const queryClient = useQueryClient();
  return async (reply: { data: Quotation }) => {
    queryClient.setQueryData(queryKeys.quotations.detail(reply.data.id), reply.data);
    await queryClient.invalidateQueries({ queryKey: [...queryKeys.quotations.all, "list"] });
  };
}

/** Save the form: a new draft (no id), or the open draft of a quotation. */
export function useSaveQuotation(id: string | null) {
  const onSuccess = useSaved();
  return useMutation({
    mutationFn: (input: QuotationInput) =>
      id ? quotationsApi.saveDraft(id, input) : quotationsApi.create(input),
    onSuccess,
  });
}

export type QuotationStep =
  | { type: "send" | "revise" | "discard" }
  | { type: "accept" | "reject"; note: string }
  | { type: "cancel"; reason: string };

/** Every step on one quotation. If it was changed elsewhere, the page is loaded again. */
export function useQuotationStep(id: string) {
  const queryClient = useQueryClient();
  const onSuccess = useSaved();
  return useMutation({
    mutationFn: (step: QuotationStep) => {
      switch (step.type) {
        case "send":
          return quotationsApi.send(id);
        case "revise":
          return quotationsApi.revise(id);
        case "discard":
          return quotationsApi.discardRevision(id);
        case "accept":
          return quotationsApi.accept(id, step.note || null);
        case "reject":
          return quotationsApi.reject(id, step.note || null);
        case "cancel":
          return quotationsApi.cancel(id, step.reason);
      }
    },
    onSuccess,
    onError: () => queryClient.invalidateQueries({ queryKey: queryKeys.quotations.detail(id) }),
  });
}
