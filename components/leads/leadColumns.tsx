import { createColumns } from "@/components/data-table/columns";
import { LeadBadges } from "@/components/leads/LeadBadges";
import { LeadStatusBadge } from "@/components/leads/LeadStatusBadge";
import { formatDay } from "@/lib/format/istDay";
import { formatCount } from "@/lib/format/number";
import { formatPhone } from "@/lib/format/phone";
import type { LeadRow } from "@/types/lead";

const col = createColumns<LeadRow>();

/** The leads list (F15, DEC-345). Name and last visit sort; a row opens /leads/{id}. */
export const leadColumns = col.columns([
  col.accessor("name", {
    header: "Name",
    cell: (info) => (
      <div className="max-w-md min-w-0">
        <p className="wrap-break-word">{info.getValue()}</p>
        <div className="mt-1 flex flex-wrap gap-1 empty:hidden">
          <LeadBadges lead={info.row.original} />
        </div>
      </div>
    ),
    meta: { sortField: "name", firstSort: "asc", primary: true },
  }),
  col.accessor("phone", {
    header: "Mobile",
    cell: (info) => <span className="whitespace-nowrap">{formatPhone(info.getValue())}</span>,
  }),
  col.accessor("status", {
    header: "Status",
    cell: (info) => <LeadStatusBadge status={info.getValue()} />,
  }),
  col.accessor("visitCount", {
    header: "Visits",
    cell: (info) => <span className="tabular-nums">{formatCount(info.getValue())}</span>,
    meta: { align: "end", hideOnMobile: true },
  }),
  col.accessor("lastVisitOn", {
    header: "Last visit",
    cell: (info) => {
      const day = info.getValue();
      return <span className="whitespace-nowrap">{day ? formatDay(day) : "—"}</span>;
    },
    meta: { sortField: "lastVisitOn", firstSort: "desc" },
  }),
  col.accessor("lastSalesperson", {
    header: "Salesperson",
    cell: (info) => info.getValue() ?? <span className="text-muted-foreground">—</span>,
    meta: { hideOnMobile: true },
  }),
]);
