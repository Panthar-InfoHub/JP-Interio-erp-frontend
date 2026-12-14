import { StatusBadge } from "@/components/common/StatusBadge";
import { LEAD_STATUS } from "@/lib/labels/lead";
import type { LeadStatus } from "@/types/lead";

/** A sales lead's status (F15, DEC-344). */
export function LeadStatusBadge({ status }: { status: LeadStatus }) {
  const { label, tone } = LEAD_STATUS[status] ?? { label: status, tone: "neutral" as const };
  return <StatusBadge tone={tone}>{label}</StatusBadge>;
}
