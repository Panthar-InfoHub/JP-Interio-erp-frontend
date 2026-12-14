import type { StatusTone } from "@/components/common/StatusBadge";
import type { HandLeadStatus, LeadStatus } from "@/types/lead";

/** A sales lead's status: words and colours (F15, DEC-344). */
export const LEAD_STATUS: Record<LeadStatus, { label: string; tone: StatusTone }> = {
  new: { label: "New", tone: "neutral" },
  contacted: { label: "Contacted", tone: "info" },
  interested: { label: "Interested", tone: "warning" },
  not_interested: { label: "Not interested", tone: "danger" },
  converted: { label: "Converted", tone: "success" },
};

/** For the status filter (every status). */
export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = Object.fromEntries(
  Object.entries(LEAD_STATUS).map(([value, { label }]) => [value, label]),
) as Record<LeadStatus, string>;

/** The statuses staff may pick by hand; Converted only comes from Convert (DEC-344). */
export const HAND_LEAD_STATUSES: HandLeadStatus[] = [
  "new",
  "contacted",
  "interested",
  "not_interested",
];
