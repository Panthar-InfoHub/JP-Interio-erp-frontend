"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { FilterSelect } from "@/components/common/FilterSelect";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTableToolbar } from "@/components/data-table/DataTableToolbar";
import { quotationColumns } from "@/components/quotations/quotationColumns";
import { useQuotationList } from "@/hooks/quotations/useQuotations";
import { useListParams } from "@/hooks/useListParams";
import { QUOTATION_STATUS_LABELS } from "@/lib/labels/quotation";
import { currentAddress, withFrom } from "@/lib/navigation/returnTo";

/** Own name in the address, so it never clashes with the other tabs' filters. */
const FILTERS = ["qtnStatus"] as const;

/**
 * Partner 360 "Quotations" tab (Admin only, DEC-352): the quotations made for this partner,
 * newest first. A row opens the quotation, whose back link returns here. Needs a <Suspense>
 * above it.
 */
export function PartnerQuotationsTab({ partnerId }: { partnerId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const list = useListParams({ defaultSort: "-createdAt", filters: FILTERS });

  const query = useMemo(() => {
    const result: Record<string, string | number> = { ...list.query, partnerId };
    delete result.qtnStatus;
    if (list.filters.qtnStatus) result.status = list.filters.qtnStatus;
    return result;
  }, [list.query, list.filters.qtnStatus, partnerId]);
  const quotations = useQuotationList(query);

  return (
    <>
      <DataTableToolbar isFiltered={list.isFiltered} onClear={() => list.clearFilters()}>
        <FilterSelect
          label="Status"
          value={list.filters.qtnStatus}
          onChange={(qtnStatus) => list.setFilters({ qtnStatus })}
          options={QUOTATION_STATUS_LABELS}
          allLabel="All statuses"
        />
      </DataTableToolbar>
      <DataTable
        columns={quotationColumns}
        data={quotations.data?.items}
        getRowId={(row) => row.id}
        meta={quotations.data?.meta}
        isPending={quotations.isPending}
        isFetching={quotations.isFetching}
        error={quotations.error}
        onRetry={() => void quotations.refetch()}
        sort={list.sort}
        onSortChange={list.setSort}
        onPageChange={list.setPage}
        onLimitChange={list.setLimit}
        onRowClick={(row) =>
          router.push(
            withFrom(`/quotations/${row.id}`, currentAddress(pathname, searchParams.toString())),
          )
        }
        emptyTitle={list.isFiltered ? "No quotations match" : "No quotations yet"}
        emptyDescription={
          list.isFiltered
            ? "Try another status or clear the filter."
            : "Quotations made for this partner appear here."
        }
      />
    </>
  );
}
