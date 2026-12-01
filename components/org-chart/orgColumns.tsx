import { StatusBadge } from "@/components/common/StatusBadge";
import { createColumns } from "@/components/data-table/columns";
import { ViewProfileButton } from "@/components/org-chart/ViewProfileButton";
import { formatCount } from "@/lib/format/number";
import { formatPhone } from "@/lib/format/phone";
import { STAFF_STATUS } from "@/lib/labels/staff";
import type { OrgStaffRow } from "@/types/staff";

const col = createColumns<OrgStaffRow>();

/**
 * Org chart table columns (DEC-328), one set per level, defined once. Same look as the Staff
 * list, plus the team sizes from `teamCounts=true` and "View profile" at the right end.
 * Only `name` sorts (the server sorts by name / added date, not by team size).
 */

const name = col.accessor((row) => row.name, {
  id: "name",
  header: "Name",
  cell: (info) => {
    const row = info.row.original;
    return (
      <div className="min-w-0">
        <p className="truncate font-semibold">{row.name ?? "Unnamed"}</p>
        {row.email ? <p className="truncate text-xs text-muted-foreground">{row.email}</p> : null}
      </div>
    );
  },
  meta: { sortField: "name", primary: true },
});

const mobile = col.accessor("phone", {
  header: "Mobile",
  cell: (info) => <span className="whitespace-nowrap">{formatPhone(info.getValue())}</span>,
});

const zone = col.accessor((row) => row.zone?.name ?? null, {
  id: "zone",
  header: "Zone",
  cell: (info) => info.getValue() ?? <StatusBadge tone="warning">No zone</StatusBadge>,
});

const count = (key: "asms" | "salesExecutives" | "partners", header: string) =>
  col.accessor((row) => row.team?.[key] ?? 0, {
    id: key,
    header,
    cell: (info) => <span className="tabular-nums">{formatCount(info.getValue())}</span>,
    meta: { align: "end" },
  });

const status = col.accessor("status", {
  header: "Status",
  cell: (info) => {
    const value = STAFF_STATUS[info.getValue()];
    return <StatusBadge tone={value.tone}>{value.label}</StatusBadge>;
  },
});

const profile = col.display({
  id: "actions",
  header: () => <span className="sr-only">Profile</span>,
  cell: (info) => (
    <ViewProfileButton id={info.row.original.id} name={info.row.original.name ?? "this person"} />
  ),
  meta: { label: "Profile" },
});

export const zonalHeadColumns = col.columns([
  name,
  mobile,
  zone,
  count("asms", "ASMs"),
  count("salesExecutives", "Sales Execs"),
  count("partners", "Partners"),
  status,
  profile,
]);

export const asmColumns = col.columns([
  name,
  mobile,
  count("salesExecutives", "Sales Execs"),
  count("partners", "Partners"),
  status,
  profile,
]);

export const salesExecutiveColumns = col.columns([
  name,
  mobile,
  count("partners", "Partners"),
  status,
  profile,
]);
