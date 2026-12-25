import { apiClient } from "@/lib/api/client";
import { getPage, type ListQuery } from "@/lib/api/paged";
import type { ApiSuccess } from "@/types/api-response";
import type {
  CompanyDetails,
  CompanyDetailsInput,
  Quotation,
  QuotationCustomer,
  QuotationInput,
  QuotationRow,
} from "@/types/quotation";

const one = (id: string) => `/quotations/${encodeURIComponent(id)}`;
const step = async (id: string, name: string, body?: object) =>
  (await apiClient.post<ApiSuccess<Quotation>>(`${one(id)}/${name}`, body)).data;

/** The PDF's address; `rev` = which version. */
export const quotationPdfPath = (id: string) => `${one(id)}/pdf`;

/**
 * Quotations (docs/api/quotations.openapi.yaml; Module 21, DEC-352). The Admin only
 * (`quotations.manage`). Every change replies with the whole quotation.
 */
export const quotationsApi = {
  /** Filters: search, status, partnerId, dateFrom, dateTo. */
  list: (query: ListQuery) => getPage<QuotationRow>("/quotations", query),

  get: async (id: string) => (await apiClient.get<ApiSuccess<Quotation>>(one(id))).data.data,

  /** 409 COMPANY_DETAILS_MISSING until the company details are filled in. */
  create: async (input: QuotationInput) =>
    (await apiClient.post<ApiSuccess<Quotation>>("/quotations", input)).data,

  /** Saves the open draft: a new quotation, or an unsent revision. */
  saveDraft: async (id: string, input: QuotationInput) =>
    (await apiClient.put<ApiSuccess<Quotation>>(one(id), input)).data,

  send: (id: string) => step(id, "send"),
  accept: (id: string, note: string | null) => step(id, "accept", { note }),
  reject: (id: string, note: string | null) => step(id, "reject", { note }),
  cancel: (id: string, reason: string) => step(id, "cancel", { reason }),
  revise: (id: string) => step(id, "revise"),
  discardRevision: (id: string) => step(id, "discard-revision"),

  /** The PDF as a file in memory, to open in a new tab. */
  pdf: async (id: string, rev: number) =>
    (
      await apiClient.get<Blob>(quotationPdfPath(id), {
        params: { rev },
        responseType: "blob",
        timeout: 60_000,
      })
    ).data,

  /** A verified, active partner's details for the form, with the GST number. */
  customer: async (partnerId: string) =>
    (
      await apiClient.get<ApiSuccess<QuotationCustomer>>(
        `/quotations/customers/${encodeURIComponent(partnerId)}`,
      )
    ).data.data,

  /** null until the Admin fills them in. */
  company: async () =>
    (await apiClient.get<ApiSuccess<CompanyDetails | null>>("/quotations/company-details")).data
      .data,

  saveCompany: async (input: CompanyDetailsInput) =>
    (await apiClient.put<ApiSuccess<CompanyDetails>>("/quotations/company-details", input)).data,
};
