/**
 * Quotations (docs/api/quotations.openapi.yaml; backend Module 21, DEC-352). Names for the
 * generated `types/api/quotations.ts`.
 */
import type { components } from "@/types/api/quotations";

type Schemas = components["schemas"];

export type QuotationStatus = Schemas["QuotationStatus"];
export type QuotationUnit = Schemas["Unit"];
export type QuotationRow = Schemas["QuotationRow"];
export type Quotation = Schemas["Quotation"];
export type QuotationVersion = Schemas["QuotationVersion"];
export type QuotationItem = Schemas["QuotationItem"];
export type QuotationEvent = Schemas["QuotationEvent"];
export type QuotationInput = Schemas["QuotationInput"];
export type QuotationCustomer = Schemas["QuotationCustomer"];
export type CompanyDetails = NonNullable<Schemas["CompanyDetails"]>;
export type CompanyDetailsInput = Schemas["CompanyDetailsInput"];
