import { StatusBadge } from "@/components/common/StatusBadge";
import type { LeadRow } from "@/types/lead";

/**
 * The small marks next to a lead's name (F15, DEC-344, DEC-345): already a partner / staff,
 * being converted, archived. Converted shows as the status itself.
 */
export function LeadBadges({ lead }: { lead: LeadRow }) {
  const converting = lead.conversion?.state === "converting";
  return (
    <>
      {lead.knownAs && lead.conversion === null ? (
        <StatusBadge tone="info">
          {lead.knownAs.kind === "partner" ? "Already a partner" : "Staff number"}
        </StatusBadge>
      ) : null}
      {converting ? <StatusBadge tone="warning">Converting</StatusBadge> : null}
      {lead.archived ? <StatusBadge tone="neutral">Archived</StatusBadge> : null}
    </>
  );
}
