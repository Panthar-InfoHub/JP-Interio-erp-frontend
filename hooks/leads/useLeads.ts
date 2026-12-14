"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { leadsApi } from "@/lib/api/leads.api";
import { queryKeys } from "@/lib/query/queryKeys";
import type {
  AddVisitInput,
  CreateLeadInput,
  Lead,
  LeadSheetRow,
  SetStatusInput,
  UpdateLeadInput,
} from "@/types/lead";

/** Sales leads (F15, DEC-343 – DEC-345). */

export function useLeadList(query: Record<string, string | number>) {
  return useQuery({
    queryKey: queryKeys.leads.list(query),
    queryFn: () => leadsApi.list(query),
    placeholderData: keepPreviousData,
  });
}

export function useLead(id: string) {
  return useQuery({ queryKey: queryKeys.leads.detail(id), queryFn: () => leadsApi.get(id) });
}

/** The salesperson names for the filter and the suggestions. */
export function useLeadSalespeople() {
  return useQuery({
    queryKey: queryKeys.leads.salespeople,
    queryFn: leadsApi.salespeople,
    staleTime: 60_000,
  });
}

export function useLeadImports(query: Record<string, string | number>, enabled = true) {
  return useQuery({
    queryKey: queryKeys.leads.imports(query),
    queryFn: () => leadsApi.imports(query),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useLeadImport(id: string | null) {
  return useQuery({
    queryKey: queryKeys.leads.importDetail(id ?? ""),
    queryFn: () => leadsApi.getImport(id as string),
    enabled: Boolean(id),
  });
}

/** Refreshes the lead lists, salespeople and uploads (not the open lead, which is replaced). */
function useRefreshLists() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [...queryKeys.leads.all, "list"] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.salespeople }),
    ]);
}

/** Add a lead and its first visit by hand. */
export function useCreateLead() {
  const queryClient = useQueryClient();
  const refreshLists = useRefreshLists();
  return useMutation({
    mutationFn: (input: CreateLeadInput) => leadsApi.create(input),
    onSuccess: async (reply) => {
      queryClient.setQueryData(queryKeys.leads.detail(reply.data.id), reply.data);
      await refreshLists();
    },
  });
}

/** Upload the sheet's rows (Admin): refreshes everything about leads. */
export function useImportLeads() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ fileName, rows }: { fileName: string; rows: LeadSheetRow[] }) =>
      leadsApi.importRows(fileName, rows),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.leads.all }),
  });
}

/** Every change to one lead: the reply replaces the open lead; the lists are refreshed. */
export function useLeadActions(id: string) {
  const queryClient = useQueryClient();
  const refreshLists = useRefreshLists();
  const saved = async (reply: { data: Lead }) => {
    queryClient.setQueryData(queryKeys.leads.detail(id), reply.data);
    await refreshLists();
  };

  return {
    update: useMutation({
      mutationFn: (input: UpdateLeadInput) => leadsApi.update(id, input),
      onSuccess: saved,
    }),
    addVisit: useMutation({
      mutationFn: (input: AddVisitInput) => leadsApi.addVisit(id, input),
      onSuccess: saved,
    }),
    setStatus: useMutation({
      mutationFn: (input: SetStatusInput) => leadsApi.setStatus(id, input),
      onSuccess: saved,
    }),
    archive: useMutation({ mutationFn: () => leadsApi.archive(id), onSuccess: saved }),
    unarchive: useMutation({ mutationFn: () => leadsApi.unarchive(id), onSuccess: saved }),
  };
}
