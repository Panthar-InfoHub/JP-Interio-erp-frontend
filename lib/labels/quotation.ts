import type { StatusTone } from "@/components/common/StatusBadge";
import type { QuotationEvent, QuotationStatus, QuotationUnit } from "@/types/quotation";

/** A quotation's status: words and colours (F17, DEC-352). */
export const QUOTATION_STATUS: Record<QuotationStatus, { label: string; tone: StatusTone }> = {
  draft: { label: "Draft", tone: "neutral" },
  sent: { label: "Sent", tone: "info" },
  expired: { label: "Expired", tone: "warning" },
  accepted: { label: "Accepted", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

/** For the status filter. */
export const QUOTATION_STATUS_LABELS = Object.fromEntries(
  Object.entries(QUOTATION_STATUS).map(([value, { label }]) => [value, label]),
) as Record<QuotationStatus, string>;

/** Same list as the server (backend config/quotationUnits.ts). */
export const UNIT_LABELS: Record<QuotationUnit, string> = {
  sheet: "Sheet",
  piece: "Piece",
  box: "Box",
  sq_ft: "Sq ft",
  sq_m: "Sq m",
  kg: "Kg",
  metre: "Metre",
  lot: "Lot",
};

export const QUOTATION_EVENT_LABELS: Record<QuotationEvent["type"], string> = {
  created: "Draft made",
  sent: "Marked as sent",
  accepted: "Accepted by the customer",
  rejected: "Rejected by the customer",
  cancelled: "Cancelled",
  revised: "Revision started",
  revision_discarded: "Revision discarded",
};

/** 0 → "Original", 2 → "Rev 2". */
export const revLabel = (revNo: number) => (revNo === 0 ? "Original" : `Rev ${revNo}`);

/** Same names as the server (backend config/indianStates.ts), A → Z. */
export const INDIAN_STATES = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

export const STATE_OPTIONS: Record<string, string> = Object.fromEntries(
  INDIAN_STATES.map((state) => [state, state]),
);
