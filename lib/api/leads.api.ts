import { apiClient } from "@/lib/api/client";
import { getPage, type ListQuery } from "@/lib/api/paged";
import type { ApiSuccess } from "@/types/api-response";
import type {
  AddVisitInput,
  CreateLeadInput,
  Lead,
  LeadImport,
  LeadImportRow,
  LeadRow,
  LeadSheetRow,
  SetStatusInput,
  UpdateLeadInput,
} from "@/types/lead";

const one = (id: string) => `/leads/${encodeURIComponent(id)}`;

/**
 * Sales leads (docs/api/leads.openapi.yaml; Module 19, DEC-343 – DEC-345). Admin and every
 * Sub-Admin; the upload is Admin only. Each change replies with the whole lead.
 */
export const leadsApi = {
  /** Filters: search, status, salesperson, visitedFrom, visitedTo, archived. */
  list: (query: ListQuery) => getPage<LeadRow>("/leads", query),

  salespeople: async () =>
    (await apiClient.get<ApiSuccess<string[]>>("/leads/salespeople")).data.data,

  get: async (id: string) => (await apiClient.get<ApiSuccess<Lead>>(one(id))).data.data,

  /** A lead and its first visit, by hand. 409 LEAD_EXISTS with `details.leadId`. */
  create: async (input: CreateLeadInput) =>
    (await apiClient.post<ApiSuccess<Lead>>("/leads", input)).data,

  update: async (id: string, input: UpdateLeadInput) =>
    (await apiClient.patch<ApiSuccess<Lead>>(one(id), input)).data,

  addVisit: async (id: string, input: AddVisitInput) =>
    (await apiClient.post<ApiSuccess<Lead>>(`${one(id)}/visits`, input)).data,

  setStatus: async (id: string, input: SetStatusInput) =>
    (await apiClient.post<ApiSuccess<Lead>>(`${one(id)}/status`, input)).data,

  archive: async (id: string) =>
    (await apiClient.post<ApiSuccess<Lead>>(`${one(id)}/archive`)).data,

  unarchive: async (id: string) =>
    (await apiClient.post<ApiSuccess<Lead>>(`${one(id)}/unarchive`)).data,

  /** The sheet's rows (Admin). Reply message: "Upload done: …". */
  importRows: async (fileName: string, rows: LeadSheetRow[]) =>
    (await apiClient.post<ApiSuccess<LeadImport>>("/leads/imports", { fileName, rows })).data,

  imports: (query: ListQuery) => getPage<LeadImportRow>("/leads/imports", query),

  getImport: async (id: string) =>
    (await apiClient.get<ApiSuccess<LeadImport>>(`/leads/imports/${encodeURIComponent(id)}`)).data
      .data,
};
