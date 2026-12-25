import { StatusBadge } from "@/components/common/StatusBadge";
import { QUOTATION_STATUS } from "@/lib/labels/quotation";
import type { QuotationStatus } from "@/types/quotation";

/** A quotation's status (F17, DEC-352). */
export function QuotationStatusBadge({ status }: { status: QuotationStatus }) {
  const { label, tone } = QUOTATION_STATUS[status] ?? { label: status, tone: "neutral" as const };
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}
