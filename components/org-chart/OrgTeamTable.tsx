"use client";

import { useRouter } from "next/navigation";

import { DataTable } from "@/components/data-table/DataTable";
import { DataTableToolbar } from "@/components/data-table/DataTableToolbar";
import type { DataColumns } from "@/components/data-table/columns";
import { useProfileHref } from "@/components/org-chart/ViewProfileButton";
import {
  asmColumns,
  salesExecutiveColumns,
  zonalHeadColumns,
} from "@/components/org-chart/orgColumns";
import { Button } from "@/components/ui/button";
import { useStaffList } from "@/hooks/staff/useStaff";
import { useListParams } from "@/hooks/useListParams";
import type { OrgStaffRow } from "@/types/staff";

type Level = "zonal_head" | "asm" | "sales_executive";

const LEVELS: Record<
  Level,
  { columns: DataColumns<OrgStaffRow>; plural: string; nextHref?: (id: string) => string }
> = {
  zonal_head: {
    columns: zonalHeadColumns,
    plural: "Zonal Heads",
    nextHref: (id) => `/org-chart/zonal-heads/${id}`,
  },
  asm: { columns: asmColumns, plural: "ASMs", nextHref: (id) => `/org-chart/asms/${id}` },
  // The last level: a row opens the profile (DEC-328).
  sales_executive: { columns: salesExecutiveColumns, plural: "Sales Executives" },
};

/**
 * One level of the Org chart as a table (DEC-328): Zonal Heads, the ASMs of a zone, or one
 * ASM's Sales Executives. Server paging, search and name sort (`GET /users`, only people who
 * are not switched off, with team sizes). A row opens the next level; the Sales Executive
 * level opens the profile. "View profile" sits at the right end of every row.
 * Uses useListParams: the page needs a <Suspense> boundary.
 */
export function OrgTeamTable({
  level,
  zoneId,
  managerId,
  emptyText,
}: {
  level: Level;
  /** ASMs of this zone. */
  zoneId?: string;
  /** People directly under this manager (an ASM's Sales Executives). */
  managerId?: string;
  emptyText: string;
}) {
  const router = useRouter();
  const profileHref = useProfileHref();
  const list = useListParams({ defaultSort: "name" });
  const config = LEVELS[level];
  const staff = useStaffList({
    ...list.query,
    role: level,
    status: "current",
    teamCounts: "true",
    ...(zoneId && { zoneId }),
    ...(managerId && { managerId }),
  });
  const rows = staff.data?.items as OrgStaffRow[] | undefined;

  return (
    <>
      <DataTableToolbar
        search={{
          value: list.search,
          onChange: list.setSearch,
          placeholder: "Search name, mobile or email",
        }}
        isFiltered={list.isFiltered}
        onClear={() => list.clearFilters()}
      />
      <DataTable
        columns={config.columns}
        data={rows}
        getRowId={(row) => row.id}
        meta={staff.data?.meta}
        isPending={staff.isPending}
        isFetching={staff.isFetching}
        error={staff.error}
        onRetry={() => void staff.refetch()}
        sort={list.sort}
        onSortChange={list.setSort}
        onPageChange={list.setPage}
        onLimitChange={list.setLimit}
        onRowClick={(row) =>
          router.push(config.nextHref ? config.nextHref(row.id) : profileHref(row.id))
        }
        emptyTitle={list.isFiltered ? `No ${config.plural} match` : `No ${config.plural} yet`}
        emptyDescription={list.isFiltered ? "Try a different search." : emptyText}
        emptyAction={
          list.isFiltered ? (
            <Button variant="outline" size="sm" onClick={() => list.clearFilters()}>
              Clear search
            </Button>
          ) : undefined
        }
      />
    </>
  );
}
