"use client";

import { Building2, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { DateRangePicker } from "@/components/common/DateRangePicker";
import { FilterSelect } from "@/components/common/FilterSelect";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTableToolbar } from "@/components/data-table/DataTableToolbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { CompanyDetailsNotice } from "@/components/quotations/CompanyDetailsNotice";
import { quotationColumns } from "@/components/quotations/quotationColumns";
import { Button } from "@/components/ui/button";
import { useCompanyDetails, useQuotationList } from "@/hooks/quotations/useQuotations";
import { useListParams } from "@/hooks/useListParams";
import { QUOTATION_STATUS_LABELS } from "@/lib/labels/quotation";

const FILTERS = ["status", "dateFrom", "dateTo"] as const;

/** Every quotation, newest first (F17, DEC-352). The Admin only. */
export function QuotationsScreen() {
  const router = useRouter();
  const list = useListParams({ defaultSort: "-createdAt", filters: FILTERS });
  const quotations = useQuotationList(list.query);
  const company = useCompanyDetails();

  const newButton = (
    <Button nativeButton={false} render={<Link href="/quotations/new" />}>
      <Plus data-icon="inline-start" />
      New quotation
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Quotations"
        description="Price quotations for partners and any other business."
        actions={
          <>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/quotations/company-details" />}
            >
              <Building2 data-icon="inline-start" />
              Company details
            </Button>
            {newButton}
          </>
        }
      />

      {company.data === null ? <CompanyDetailsNotice className="mb-4" /> : null}

      <DataTableToolbar
        search={{
          value: list.search,
          onChange: list.setSearch,
          placeholder: "Search number, name or phone",
        }}
        isFiltered={list.isFiltered}
        onClear={() => list.clearFilters()}
      >
        <FilterSelect
          label="Status"
          value={list.filters.status}
          onChange={(status) => list.setFilters({ status })}
          options={QUOTATION_STATUS_LABELS}
          allLabel="All statuses"
        />
        <DateRangePicker
          value={{ from: list.filters.dateFrom, to: list.filters.dateTo }}
          onChange={({ from, to }) => list.setFilters({ dateFrom: from, dateTo: to })}
          placeholder="Date: any day"
          className="sm:w-56"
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
        onRowClick={(row) => router.push(`/quotations/${row.id}`)}
        emptyTitle={list.isFiltered ? "No quotations match" : "No quotations yet"}
        emptyDescription={
          list.isFiltered
            ? "Try a different search or clear the filters."
            : "Make the first one for a partner or any other business."
        }
        emptyAction={
          list.isFiltered ? (
            <Button variant="outline" size="sm" onClick={() => list.clearFilters()}>
              Clear filters
            </Button>
          ) : (
            newButton
          )
        }
      />
    </>
  );
}
